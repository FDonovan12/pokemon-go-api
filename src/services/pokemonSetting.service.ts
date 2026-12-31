import { PokemonSetting, RaidMove } from '#generated/data/api/intermediate.type.js';
import { FormSettings, PokemonSettings } from '#generated/data/api/raw.type.js';
import { RawGameMaster } from '#generated/raw.index.js';
import { pokeApiClient } from '../utils/pokeApiClient.js';
import { extractDexNumberFromId, getImage, pokemonTypeToFrench } from '../utils/utils.js';
import { getRaidMove } from './raidMove.service.js';

let cachedResult: Promise<any> | null = null;
type ChargedMove = RaidMove['chargedMove'];
type SameTempEvoOverride = NonNullable<PokemonSetting['base']['tempEvoOverrides']>[number];

export function getPokemonSetting() {
    if (!cachedResult) {
        const service = new PokemonSettingGeneratorService();
        cachedResult = service.getFileContent();
    }
    return cachedResult;
}

const BATCH_SIZE = 20;
class PokemonSettingGeneratorService {
    private async getMegaId(pokemon: PokemonSetting, tempEvo: SameTempEvoOverride) {
        const dexNumber = pokemon.base.dexNumber;
        const name = pokemon.base.pokemonId;
        const data = await pokeApiClient.fetchPokemonSpecies(dexNumber);
        const evotype = tempEvo.tempEvoId?.replace('TEMP_EVOLUTION_', '') ?? 'non-defini';
        if (!data) return dexNumber;
        const variety = data.varieties.filter(
            (variety: any) =>
                variety.pokemon.name.slugifyIncludes(evotype) &&
                variety.pokemon.name.slugifyIncludes(name.kebabCase()),
        );
        return +(variety[0]?.pokemon.url.split('/')?.filter(Boolean)?.last() || dexNumber);
    }

    private async buildMega(
        pokemon: PokemonSetting,
        chargedMove: ChargedMove,
        evoLevel: Awaited<ReturnType<typeof RawGameMaster.getMegaEvoLevelSettings>>,
    ) {
        return (
            await Promise.all(
                pokemon.base.tempEvoOverrides?.map(async (mega) => {
                    if (!mega.tempEvoId) return undefined;
                    const megaAttackKey = Object.keys(chargedMove).find(
                        (move) =>
                            move.slugifyIncludes(pokemon.base.pokemonId) &&
                            move.slugifyIncludes(mega.tempEvoId ?? 'non-defini'),
                    );
                    const megaAttack = megaAttackKey
                        ? (chargedMove as Record<string, any>)[megaAttackKey]
                        : undefined;
                    const megaId = await this.getMegaId(pokemon, mega);
                    const stats = mega.stats;
                    const image = getImage(megaId);
                    const types = [
                        pokemonTypeToFrench(mega.typeOverride1),
                        pokemonTypeToFrench(mega.typeOverride2),
                    ].compact();
                    const megaType =
                        mega.tempEvoId?.replace('TEMP_EVOLUTION_', '').split('_') ?? [];
                    const name =
                        `${megaType[0]} ${pokemon.base.name}${megaType[1] ? ' ' + megaType[1] : ''}`?.titleCase();
                    const slug = name?.slugify();
                    const hasLevel4 =
                        evoLevel?.some(
                            (level) =>
                                level.templateId.includes(pokemon.base.pokemonId) &&
                                level.templateId.includes('MEGA_EVOLUTION_LEVEL_4'),
                        ) ?? false;
                    return { name, slug, megaAttack, stats, image, types, hasLevel4 };
                }) ?? [],
            )
        ).compact();
    }

    async getFileContent(): Promise<any> {
        const raw: PokemonSettings[] = await RawGameMaster.getPokemonSettings();
        const rawForms: FormSettings[] = await RawGameMaster.getFormSettings();

        const forms = await enrichForms(await buildForms(raw), rawForms);

        const familyToFrenchName = new Map<string, string>(
            forms
                .filter(
                    (pokemon) =>
                        pokemon.pokemonId === (pokemon.family ?? '').replace('FAMILY_', '') &&
                        pokemon.isDefault,
                )
                .map((pokemon) => [pokemon.family!, pokemon.name]),
        );

        const finalPokemons = forms
            .map((pokemon) => ({ ...pokemon, family: familyToFrenchName.get(pokemon.family!)! }))
            .groupBy('pokemonId')
            .toList('values')
            .map((speciesForms) => groupSpeciesForms(speciesForms));

        const raidMove = await getRaidMove();
        const evoLevel = await RawGameMaster.getMegaEvoLevelSettings();
        return Promise.all(
            finalPokemons
                .sortAsc((pokemon) => pokemon.base.dexNumber)
                .map(async (pokemon) => ({
                    ...pokemon,
                    base: {
                        ...pokemon.base,
                        mega: await this.buildMega(
                            pokemon as unknown as PokemonSetting,
                            raidMove.chargedMove,
                            evoLevel,
                        ),
                    },
                })),
        );
    }
}

export type PokemonData = PokemonSettings['data'];

export type FormEntry = {
    templateId: string;
    pokemonId: string;
    dexNumber: number;
    /** Template sans forme dans le game master */
    isBaseTemplate: boolean;
    /** Forme racine de l'espèce (une seule par espèce) */
    isDefault: boolean;
    /** Forme du game master, avant tout renommage */
    rawForm: string;
    /** Forme après renommage */
    form: string;
    /** Copie des données corrigée par les patchs : le game master brut n'est jamais modifié */
    data: PokemonData;
};

const compareTemplateId = (a: FormEntry, b: FormEntry) =>
    a.templateId < b.templateId ? -1 : a.templateId > b.templateId ? 1 : 0;

/** Utilisé pour les formes ET pour les cibles d'évolution, afin qu'elles correspondent. */
export function renameForm(pokemonId: string, rawForm: string): string {
    const renamed = GLOBAL_FORM_RENAMES.reduce(
        (form, [from, to]) => form.replace(from, to),
        rawForm,
    );
    return FORM_OVERRIDES[pokemonId]?.normalizeForm?.(renamed) ?? renamed;
}

function toEntry(raw: PokemonSettings): FormEntry {
    const { pokemonId } = raw.data;
    const rawForm = String(raw.data.form ?? pokemonId); // le champ peut être un nombre

    const entry: FormEntry = {
        templateId: raw.templateId,
        pokemonId,
        dexNumber: extractDexNumberFromId(raw.templateId),
        isBaseTemplate: !raw.data.form,
        isDefault: false,
        rawForm,
        form: renameForm(pokemonId, rawForm),
        data: { ...raw.data },
    };
    FORM_OVERRIDES[pokemonId]?.patch?.(entry);
    return entry;
}

/**
 * PokeAPI numérote à partir de 10001 les formes ajoutées en plus de la forme principale
 * d'une espèce : un id inférieur désigne donc la forme racine.
 */
async function isPokeApiDefault(entry: FormEntry): Promise<boolean> {
    const form = await pokeApiClient.fetchPokemonForm(entry.form.slugify());
    return !!form && form.id < 10000;
}

/** Ordre de priorité : forme _NORMAL, choix manuel (DEFAULT_FORMS), PokeAPI. */
async function findRoot(forms: FormEntry[]): Promise<FormEntry> {
    if (forms.length === 1) return forms[0];
    const forced = forms.find(
        (e) => e.rawForm.endsWith('_NORMAL') || e.rawForm === DEFAULT_FORMS[e.pokemonId],
    );
    if (forced) return forced;
    for (const entry of forms) {
        if (await isPokeApiDefault(entry)) return entry;
    }
    throw new Error(`Pas de forme par défaut : ${forms[0].pokemonId}`);
}

/**
 * Les templates sans forme sont retirés dès qu'une forme nommée existe.
 * Résultat trié par identifiant (ordre stable d'un build à l'autre).
 */
export async function buildForms(raw: PokemonSettings[]): Promise<FormEntry[]> {
    const species = raw
        .map(toEntry)
        .filter((entry) => !EXCLUDED_FORMS.has(entry.form))
        .groupBy('pokemonId')
        .toList('values');

    const result = await Promise.all(
        species.map(async (entries) => {
            const named = entries.filter((e) => !e.isBaseTemplate);
            const forms = named.length ? named : entries;
            const root = await findRoot(forms);
            return forms.map((e) => ({ ...e, isDefault: e === root }));
        }),
    );
    return result.flat().sort(compareTemplateId);
}

// ============================================================================
// Enrichissement (PokeAPI)
// ============================================================================

async function fetchFrenchName(dexNumber: number): Promise<string | null> {
    const data = await pokeApiClient.fetchPokemonSpecies(dexNumber);
    return data?.names.find((n) => n.language.name === 'fr')?.name ?? null;
}

async function fetchGeneration(dexNumber: number, form: string): Promise<number | null> {
    // Les formes régionales prennent la génération de leur région
    if (form.includes('ALOLA')) return 7;
    if (form.includes('GALAR')) return 8;
    if (form.includes('HISUI')) return 8;
    if (form.includes('PALDEA')) return 9;
    const data = await pokeApiClient.fetchPokemonSpecies(dexNumber);
    if (!data) return null;
    const generation = data.generation.url.split('/').filter(Boolean).last();
    return generation ? +generation : null;
}

async function fetchFormFrenchName(formSlug: string): Promise<string | null> {
    const data = await pokeApiClient.fetchPokemonForm(formSlug);
    return data?.names.find((n) => n.language.name === 'fr')?.name ?? null;
}

async function fetchFormImageId(formSlug: string): Promise<number | string | null> {
    try {
        const data = await pokeApiClient.fetchPokemonForm(formSlug);
        const imageId = data?.sprites.other['official-artwork'].front_default
            .split('/')
            .last()
            ?.replace('.png', '');
        if (!imageId) return null;
        // Nombre quand c'est possible, chaîne pour les identifiants comme '201-b'
        return /^\d+$/.test(imageId) ? Number(imageId) : imageId;
    } catch {
        return null;
    }
}

const customeCostumeFormList = new Set<string>([
    'charmander-goggles-2026',
    'venusaur-copy-2019',
    'charizard-copy-2019',
    'charmeleon-goggles-2026',
    'blastoise-copy-2019',
    'charizard-goggles-2026',
    'pikachu-copy-2019',
    'psyduck-swim-2025',
]);
function indexCostumes(rawForms: FormSettings[]) {
    const costumes = new Set<string>();
    for (const settings of rawForms) {
        for (const form of settings.data.forms ?? []) {
            if (form.isCostume || customeCostumeFormList.has(form.form.slugify()))
                costumes.add(`${settings.data.pokemon}|${form.form}`);
        }
    }
    return (pokemonId: string, form: string) => costumes.has(`${pokemonId}|${form}`);
}

async function enrichForm(
    entry: FormEntry,
    isCostumeForm: (pokemonId: string, form: string) => boolean,
    defaultForms: Map<string, string>,
) {
    const { data, dexNumber, form, pokemonId, isDefault } = entry;

    const speciesName = (await fetchFrenchName(dexNumber)) ?? pokemonId.titleCase();
    const generation = await fetchGeneration(dexNumber, form);
    // _NORMAL ou forme unique : image de l'espèce. Sinon image de la forme, même si elle est
    // par défaut (Météno : l'image de l'espèce est la forme Météore)
    const isSpeciesForm = entry.rawForm.endsWith('_NORMAL') || form === pokemonId;
    const imageId: number | string = isSpeciesForm
        ? dexNumber
        : ((await fetchFormImageId(form.slugify())) ?? dexNumber);
    // imageId peut être une chaîne ('201-b') : comparaison en texte
    const hasOwnImage = isDefault || String(imageId) !== String(dexNumber);

    const slug = isDefault ? speciesName.slugify() : form.replace(pokemonId, speciesName).slugify();
    const isCostume = isCostumeForm(pokemonId, entry.rawForm) || isCostumeForm(pokemonId, form);

    const spindaNumber = pokemonId === 'SPINDA' ? form.split('_')[1] : undefined;

    const formName =
        spindaNumber && !isDefault
            ? `${speciesName} ${+spindaNumber}`
            : !isDefault && hasOwnImage
              ? ((await fetchFormFrenchName(form.slugify())) ?? slug.titleCase())
              : isCostume
                ? slug.titleCase()
                : speciesName;

    const rawDataForm = await pokeApiClient.fetchPokemonForm(form.slugify());
    if (!rawDataForm && !isSpeciesForm && !isCostume) {
        console.log(form.slugify());
    }
    const formData = isSpeciesForm ? null : rawDataForm;
    const variantName = spindaNumber
        ? `${speciesName} ${+spindaNumber}`
        : formData?.names?.find((n) => n.language.name === 'fr')?.name;

    return {
        id: entry.templateId,
        key: `${pokemonId}:${entry.rawForm}`, // identifiant stable, indépendant de la langue
        pokemonId,
        dexNumber,
        name: formName,
        names: { fr: formName },
        speciesNames: { fr: speciesName },
        variantNames: variantName ? { fr: variantName } : undefined,
        formOrder: formData?.form_order ?? 1,
        isBattleOnly: formData?.is_battle_only ?? false,
        generation,
        slug,
        imageId,
        image: getImage(imageId),
        imageShiny: getImage(imageId, true),
        hasOwnImage,
        types: [pokemonTypeToFrench(data.type), pokemonTypeToFrench(data.type2 ?? '')].compact(),
        stats: data.stats,
        quickMoves: data.quickMoves ?? [],
        cinematicMoves: data.cinematicMoves ?? [],
        eliteQuickMove: data.eliteQuickMove ?? [],
        eliteCinematicMove: data.eliteCinematicMove ?? [],
        nonTmCinematicMoves: data.nonTmCinematicMoves ?? [],
        hasMega: (data.evolutionBranch ?? []).some((branch) => !!branch.temporaryEvolution),
        tempEvoOverrides: data.tempEvoOverrides,
        evolutionIds: (data.evolutionBranch ?? [])
            .filter((branch) => branch.evolution && branch.evolution !== 'ZYGARDE')
            .map((branch) => {
                const target = branch.evolution!;
                return {
                    pokemonId: target,
                    form: branch.form
                        ? renameForm(target, String(branch.form))
                        : defaultForms.get(target)!,
                };
            }),
        family: data.familyId,
        isLegendary: data.pokemonClass === 'POKEMON_CLASS_LEGENDARY',
        isMythical: data.pokemonClass === 'POKEMON_CLASS_MYTHIC',
        isUltraBeast: data.pokemonClass === 'POKEMON_CLASS_ULTRA_BEAST',
        form,
        isDefault,
        isCostume,
        parentPokemonId: data.parentPokemonId,
        encounter: {
            stardustCaptureReward: (data.encounter?.bonusStardustCaptureReward ?? 0) + 100,
        },
    };
}

export type PokemonForm = Awaited<ReturnType<typeof enrichForm>>;

export async function enrichForms(
    entries: FormEntry[],
    rawForms: FormSettings[],
): Promise<PokemonForm[]> {
    const isCostumeForm = indexCostumes(rawForms);
    const defaultForms = new Map(
        entries.filter((e) => e.isDefault).map((e) => [e.pokemonId, e.form]),
    );
    const result: PokemonForm[] = [];
    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
        const batch = entries.slice(i, i + BATCH_SIZE);
        result.push(
            ...(await Promise.all(
                batch.map((entry) => enrichForm(entry, isCostumeForm, defaultForms)),
            )),
        );
    }
    return result; // même ordre que `entries`
}

// ============================================================================
// Regroupement same / different
// ============================================================================

export type FormGroup = { base: PokemonForm; same: PokemonForm[] };
export type SpeciesForms = FormGroup & { different: FormGroup[] };

const compareId = (a: PokemonForm, b: PokemonForm) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const compareOrder = (a: PokemonForm, b: PokemonForm) =>
    a.formOrder < b.formOrder ? -1 : a.formOrder > b.formOrder ? 1 : compareId(a, b);
const sorted = (values: readonly string[]) => [...values].sort();

/** Deux formes avec la même signature ont les mêmes stats, types et attaques. */
function signature(form: PokemonForm): string {
    return JSON.stringify([
        form.stats?.baseAttack,
        form.stats?.baseDefense,
        form.stats?.baseStamina,
        sorted(form.types),
        sorted(form.quickMoves),
        sorted(form.cinematicMoves),
        sorted(form.eliteQuickMove),
        sorted(form.eliteCinematicMove),
        sorted(form.nonTmCinematicMoves),
    ]);
}

/** Représentant d'un groupe : une forme non costume d'abord, puis l'identifiant le plus petit. */
function pickRepresentative(members: PokemonForm[]): PokemonForm {
    return [...members].sort(
        (a, b) => Number(a.isCostume) - Number(b.isCostume) || compareId(a, b),
    )[0];
}

export function groupSpeciesForms(forms: PokemonForm[]): SpeciesForms {
    const ordered = [...forms].sort(compareId);
    const reference = ordered.find((form) => form.isDefault)!;

    const bySignature = new Map<string, PokemonForm[]>();
    for (const form of ordered) {
        const key = signature(form);
        bySignature.set(key, [...(bySignature.get(key) ?? []), form]);
    }

    const mainSignature = signature(reference);
    const different = [...bySignature.entries()]
        .filter(([key]) => key !== mainSignature)
        .map(([, members]): FormGroup => {
            const base = pickRepresentative(members);
            return { base, same: members.filter((member) => member !== base).sort(compareOrder) };
        })
        .sort((a, b) => compareOrder(a.base, b.base));

    return {
        base: reference,
        same: bySignature
            .get(mainSignature)!
            .filter((member) => member !== reference)
            .sort(compareOrder),
        different,
    };
}

// ============================================================================
// Cas particuliers
// ============================================================================

export type FormOverride = {
    /** Renomme une forme du game master (après les renommages généraux). */
    normalizeForm?: (form: string) => string;
    /** Corrige les données d'une forme (attaques). Reçoit la forme déjà renommée. */
    patch?: (entry: FormEntry) => void;
};

/** Renommages appliqués à toutes les espèces, avant ceux de la table (première occurrence seulement). */
export const GLOBAL_FORM_RENAMES: [string, string][] = [
    ['GALARIAN', 'GALAR'],
    ['HISUIAN', 'HISUI'],
];

/** Formes absentes de la sortie (noms après renommage). */
export const EXCLUDED_FORMS = new Set([
    'ZYGARDE_10_POWER_CONSTRUCT',
    'ZYGARDE_50_POWER_CONSTRUCT',

    'MINIOR_METEOR_BLUE',
    'MINIOR_METEOR_ORANGE',
    'MINIOR_METEOR_GREEN',
    'MINIOR_METEOR',
    'MINIOR_METEOR_VIOLET',
    'MINIOR_METEOR_INDIGO',
    'MINIOR_METEOR_YELLOW',

    'SCATTERBUG_ICY_SNOW',
    'SCATTERBUG_POKEBALL',
    'SCATTERBUG_POLAR',
    'SCATTERBUG_TUNDRA',
    'SCATTERBUG_CONTINENTAL',
    'SCATTERBUG_GARDEN',
    'SCATTERBUG_ELEGANT',
    'SCATTERBUG_MODERN',
    'SCATTERBUG_MARINE',
    'SCATTERBUG_ARCHIPELAGO',
    'SCATTERBUG_HIGH_PLAINS',
    'SCATTERBUG_SANDSTORM',
    'SCATTERBUG_RIVER',
    'SCATTERBUG_MONSOON',
    'SCATTERBUG_SAVANNA',
    'SCATTERBUG_SUN',
    'SCATTERBUG_OCEAN',
    'SCATTERBUG_JUNGLE',
    'SCATTERBUG_FANCY',
    'SCATTERBUG_FANCY',

    'SPEWPA_ICY_SNOW',
    'SPEWPA_POKEBALL',
    'SPEWPA_POLAR',
    'SPEWPA_TUNDRA',
    'SPEWPA_CONTINENTAL',
    'SPEWPA_GARDEN',
    'SPEWPA_ELEGANT',
    'SPEWPA_MODERN',
    'SPEWPA_MARINE',
    'SPEWPA_ARCHIPELAGO',
    'SPEWPA_HIGH_PLAINS',
    'SPEWPA_SANDSTORM',
    'SPEWPA_RIVER',
    'SPEWPA_MONSOON',
    'SPEWPA_SAVANNA',
    'SPEWPA_SUN',
    'SPEWPA_OCEAN',
    'SPEWPA_JUNGLE',
    'SPEWPA_FANCY',
    'SPEWPA_FANCY',

    'ROCKRUFF_DUSK',
    'LATIAS_S',
    'LATIOS_S',
    'RAIKOU_S',
    'ENTEI_S',
    'SUICUNE_S',
    'LUGIA_S',
    'HO_OH_S',
]);

/** Seulement les espèces que PokeAPI ne résout pas, ou pas comme on le veut. */
export const DEFAULT_FORMS: Record<string, string> = Object.fromEntries(
    [
        // Choix différent de PokeAPI
        // 'SCATTERBUG_MEADOW',
        // 'SPEWPA_MEADOW',
        // 'PUMPKABOO_SMALL',
        // 'GOURGEIST_SMALL',
        // 'MAUSHOLD_FAMILY_OF_THREE',
        // Nom absent de PokeAPI
        'SPINDA_00',
        // 'SHELLOS_EAST_SEA',
        // 'GASTRODON_EAST_SEA',
        'HOOPA_CONFINED',
        // 'MINIOR_BLUE',
        'ZACIAN_HERO',
        'ZAMAZENTA_HERO',
        'SQUAWKABILLY_GREEN',
        'DUDUNSPARCE_TWO',
    ].map((form) => [form.split('_')[0], form]),
);

const addCinematicMoves = (entry: FormEntry, moves: string[]) => {
    entry.data.cinematicMoves = [...(entry.data.cinematicMoves ?? []), ...moves];
};

const heroOrSwordShield = (crownedMove: string): FormOverride => ({
    normalizeForm: (form) => form.replace('_SWORD', '').replace('_SHIELD', ''),
    patch: (entry) => {
        if (entry.templateId.includes('CROWNED')) addCinematicMoves(entry, [crownedMove]);
    },
});

export const FORM_OVERRIDES: Record<string, FormOverride> = {
    // Nom attendu par PokeAPI pour l'image (le costume est détecté via rawForm)
    PIKACHU: { normalizeForm: (form) => form.replace('DOCTOR', 'PHD') },
    TAUROS: { normalizeForm: (form) => (form.includes('TAUROS_PALDEA') ? `${form}_BREED` : form) },
    SQUAWKABILLY: { normalizeForm: (form) => `${form}_PLUMAGE` },
    DUDUNSPARCE: { normalizeForm: (form) => `${form}_SEGMENT` },
    CHERRIM: { normalizeForm: (form) => (form.includes('SUNNY') ? `CHERRIM_SUNSHINE` : form) },
    SHELLOS: { normalizeForm: (form) => form.replace('_SEA', '') },
    GASTRODON: { normalizeForm: (form) => form.replace('_SEA', '') },
    MINIOR: {
        normalizeForm: (form) => (form.includes('MINIOR_METEOR_RED') ? `MINIOR_RED_METEOR` : form),
    },
    minior: { normalizeForm: (form) => (form.includes('TAUROS_PALDEA') ? `${form}_BREED` : form) },
    UNOWN: { normalizeForm: (form) => form.replace('_MARK', '').replace('_POINT', '') },
    CALYREX: { normalizeForm: (form) => form.replace('_RIDER', '') },
    ORICORIO: { normalizeForm: (form) => (form === 'ORICORIO_POMPOM' ? 'ORICORIO_POM_POM' : form) },
    ZACIAN: heroOrSwordShield('BEHEMOTH_BLADE'),
    ZAMAZENTA: heroOrSwordShield('BEHEMOTH_BASH'),
    NECROZMA: {
        normalizeForm: (form) => form.replace('_MANE', '').replace('_WINGS', ''),
        patch: (entry) => {
            if (entry.form.includes('NECROZMA_DUSK')) addCinematicMoves(entry, ['SUNSTEEL_STRIKE']);
            if (entry.form.includes('NECROZMA_DAWN')) addCinematicMoves(entry, ['MOONGEIST_BEAM']);
        },
    },
    KELDEO: {
        patch: (entry) => {
            if (entry.form.includes('KELDEO_RESOLUTE'))
                entry.data.nonTmCinematicMoves = ['SECRET_SWORD'];
        },
    },
    ROCKRUFF: {
        patch: (entry) => {
            const data = entry.data.evolutionBranch ?? [];
            data.push({
                evolution: 'LYCANROC',
                candyCost: 50,
                form: 'LYCANROC_DUSK',
                priority: 10,
                onlyDuskPeriod: true,
            });
            return data;
        },
    },
    DIALGA: {
        patch: (entry) => {
            if (entry.form.includes('ORIGIN')) entry.data.nonTmCinematicMoves = ['ROAR_OF_TIME'];
        },
    },
    PALKIA: {
        patch: (entry) => {
            if (entry.form.includes('ORIGIN')) entry.data.nonTmCinematicMoves = ['SPACIAL_REND'];
        },
    },
    KYUREM: {
        patch: (entry) => {
            if (!entry.form.includes('KYUREM')) return;
            if (entry.templateId.includes('BLACK'))
                entry.data.nonTmCinematicMoves = ['FREEZE_SHOCK'];
            if (entry.templateId.includes('WHITE')) entry.data.nonTmCinematicMoves = ['ICE_BURN'];
        },
    },
    ZYGARDE: {
        normalizeForm: (form) => {
            const is100Percent = form.endsWith('COMPLETE');
            const isPowerConstruct = form.includes('COMPLETE') && !is100Percent;
            const renamed = isPowerConstruct
                ? form
                      .replace('COMPLETE_TEN_PERCENT', '10_POWER_CONSTRUCT')
                      .replace('COMPLETE_FIFTY_PERCENT', '50_POWER_CONSTRUCT')
                : form;
            return renamed.replace('TEN_PERCENT', '10').replace('FIFTY_PERCENT', '50');
        },
    },
};
