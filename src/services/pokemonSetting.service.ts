import {
    PokemonSetting,
    RaidMove,
    SameTempEvoOverride,
} from '#generated/data/api/intermediate.type.js';
import { FormSettings, PokemonSettings } from '#generated/data/api/raw.type.js';
import { RawGameMaster } from '#generated/raw.index.js';
import { pokeApiClient } from '../utils/pokeApiClient.js';
import { extractDexNumberFromId, getImage, pokemonTypeToFrench } from '../utils/utils.js';
import { getRaidMove } from './raidMove.service.js';

let cachedResult: Promise<any> | null = null;
type ChargedMove = RaidMove['chargedMove'];

export function getPokemonSetting() {
    if (!cachedResult) {
        const service = new PokemonSettingGeneratorService();
        cachedResult = service.getFileContent();
    }
    return cachedResult;
}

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

    private async fetchFrenchName(dexNumber: number): Promise<string | null> {
        const data = await pokeApiClient.fetchPokemonSpecies(dexNumber);
        if (!data) return null;
        const raw = data.names.find((n: any) => n.language.name === 'fr')?.name;
        if (!raw) {
            // console.log('fetchFrenchName : ', dexNumber);
        }
        return raw ?? null;
    }

    private async fetchGeneration(dexNumber: number, form?: string): Promise<number | null> {
        if (form) {
            if (form.includes('ALOLA')) return 7;
            if (form.includes('GALARIAN')) return 8;
            if (form.includes('HISUIAN')) return 8;
            if (form.includes('PALDEA')) return 9;
        }
        const data = await pokeApiClient.fetchPokemonSpecies(dexNumber);
        if (!data) return null;
        const generation = data.generation.url.split('/').filter(Boolean).last();
        return generation ? +generation : null;
    }

    private async fetchFormFrenchName(formSlug: string): Promise<string | null> {
        const data = await pokeApiClient.fetchPokemonForm(formSlug);
        if (!data) return null;
        const raw = data.names.find((n: any) => n.language.name === 'fr')?.name;
        return raw ?? null;
    }
    private async fetchFormId(formSlug: string): Promise<number | null> {
        try {
            const data = await pokeApiClient.fetchPokemon(formSlug);
            if (!data) return null;
            const raw = data.id;
            return raw;
        } catch (error) {
            return null;
        }
    }

    private isSameForm(form: any, otherForm: any) {
        const hasSameStatsStamina = form.stats.baseStamina === otherForm.stats.baseStamina;
        const hasSameStatsAttack = form.stats.baseAttack === otherForm.stats.baseAttack;
        const hasSameStatsDefense = form.stats.baseDefense === otherForm.stats.baseDefense;
        const hasSameStats = hasSameStatsStamina && hasSameStatsAttack && hasSameStatsDefense;

        const hasSameTypes =
            form.types.length === otherForm.types.length &&
            form.types.every((t: any) => otherForm.types.includes(t));

        const isSameMoveList = (a: string[], b: string[]) =>
            a.length === b.length && a.every((m) => b.includes(m));

        const hasSameMoves =
            isSameMoveList(form.quickMoves, otherForm.quickMoves) &&
            isSameMoveList(form.cinematicMoves, otherForm.cinematicMoves) &&
            isSameMoveList(form.eliteQuickMove, otherForm.eliteQuickMove) &&
            isSameMoveList(form.eliteCinematicMove, otherForm.eliteCinematicMove) &&
            isSameMoveList(form.nonTmCinematicMoves, otherForm.nonTmCinematicMoves);

        return hasSameStats && hasSameTypes && hasSameMoves;
    }

    private extractBaseSameDifferentForm(lists: any[], baseFormIndex: number) {
        const baseForm = lists[baseFormIndex];
        const otherFormSameAsBase = lists.filter(
            (form, id) => this.isSameForm(form, baseForm) && id !== baseFormIndex,
        );
        const formDifferentAsBase = lists.filter((form) => !this.isSameForm(form, baseForm));
        return { base: baseForm, same: otherFormSameAsBase, different: formDifferentAsBase };
    }

    private hasMega(pokemon: PokemonSettings): boolean {
        return (pokemon.data.evolutionBranch ?? []).some((branch) => !!branch.temporaryEvolution);
    }

    async getFileContent(): Promise<any> {
        const raw: PokemonSettings[] = await RawGameMaster.getPokemonSettings();
        const rawForm: FormSettings[] = await RawGameMaster.getFormSettings();
        const rawPokemons: any[] = [];
        const filteredRaw = raw.filter(
            (pokemon) => pokemon.templateId !== 'V0849_POKEMON_TOXTRICITY',
        );
        for (let i = 0; i < filteredRaw.length; i += 20) {
            const batch = filteredRaw.slice(i, i + 20);
            await Promise.all(
                batch.map(async (pokemon) => {
                    // if (pokemon.templateId === 'V0849_POKEMON_TOXTRICITY') return;
                    const dexNumber = extractDexNumberFromId(pokemon.templateId);
                    this.alterPokemon(pokemon);
                    let formField = String(pokemon.data.form ?? 'base'); // have to convert number to string even most of the time never number here
                    formField = formField === 'ORICORIO_POMPOM' ? 'ORICORIO_POM_POM' : formField;

                    const generation = await this.fetchGeneration(dexNumber, formField);

                    let imageId: number = dexNumber;
                    if (formField) {
                        const slug = formField.slugify();
                        imageId = (await this.fetchFormId(slug)) ?? dexNumber;
                    }
                    let name = (await this.fetchFrenchName(dexNumber)) ?? formField.slugify();

                    const slug =
                        formField === 'base'
                            ? name.slugify()
                            : formField.replace(pokemon.data.pokemonId, name).slugify();

                    if (imageId !== dexNumber) {
                        name =
                            (await this.fetchFormFrenchName(formField.slugify())) ??
                            slug.titleCase();
                    }

                    const allPokemonForm = rawForm.find(
                        (form) => form.data.pokemon === pokemon.data.pokemonId,
                    );
                    const formFind = allPokemonForm?.data.forms?.find(
                        (form) => form.form === formField,
                    );
                    const isCostume = formFind?.isCostume ?? false;

                    rawPokemons.push({
                        id: pokemon.templateId,
                        pokemonId: pokemon.data.pokemonId,
                        dexNumber,
                        name,
                        generation,
                        slug: slug,
                        imageId,
                        // https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${imageId}.png
                        // image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${imageId}.png`,
                        image: getImage(imageId),
                        imageShiny: getImage(imageId, true),
                        types: [
                            pokemonTypeToFrench(pokemon.data.type),
                            pokemonTypeToFrench(pokemon.data.type2 ?? ''),
                        ].compact(),
                        stats: pokemon.data.stats,
                        quickMoves: pokemon.data.quickMoves ?? [],
                        cinematicMoves: pokemon.data.cinematicMoves ?? [],
                        eliteQuickMove: pokemon.data.eliteQuickMove ?? [],
                        eliteCinematicMove: pokemon.data.eliteCinematicMove ?? [],
                        nonTmCinematicMoves: pokemon.data.nonTmCinematicMoves ?? [],
                        hasMega: this.hasMega(pokemon),
                        tempEvoOverrides: pokemon.data.tempEvoOverrides,
                        evolutionIds: (pokemon.data.evolutionBranch ?? [])
                            .filter((branch) => branch.evolution && branch.evolution !== 'ZYGARDE')
                            .map((branch) => ({
                                pokemonId: branch.evolution,
                                form:
                                    ((String(branch.form).endsWith('_NORMAL') ||
                                        formField === 'base') &&
                                    pokemon.data.pokemonId !== 'TOXEL'
                                        ? 'base'
                                        : branch.form) ?? 'base',
                            }))
                            .compact(),
                        family: pokemon.data.familyId,
                        isLegendary: pokemon.data.pokemonClass === 'POKEMON_CLASS_LEGENDARY',
                        isMythical: pokemon.data.pokemonClass === 'POKEMON_CLASS_MYTHIC',
                        isUltraBeast: pokemon.data.pokemonClass === 'POKEMON_CLASS_ULTRA_BEAST',
                        form: formField ?? 'base',
                        isCostume,
                        parentPokemonId: pokemon.data.parentPokemonId,
                        encounter: {
                            stardustCaptureReward:
                                (pokemon.data.encounter?.bonusStardustCaptureReward ?? 0) + 100,
                        },
                    });
                }),
            );
        }
        const familyToFrenchName = new Map<string, string>(
            rawPokemons
                .filter(
                    (pokemon) =>
                        pokemon.pokemonId === pokemon.family.replace('FAMILY_', '') &&
                        pokemon.form === 'base',
                )
                .map((pokemon) => [pokemon.family, pokemon.name]),
        );
        const pokemons = rawPokemons
            .map((pokemon) => ({
                ...pokemon,
                family: familyToFrenchName.get(pokemon.family)!,
            }))
            .groupBy('pokemonId')
            .toList('values');

        const finalPokemons = pokemons.map((pokemonForms) => {
            const filteredForms = pokemonForms.filter((form) => !form.id.includes('NORMAL'));

            const baseFormIndex = filteredForms.findIndex(
                (form) => form.form === 'base' || form.form === 'TOXTRICITY_AMPED',
            );
            const mainGroup = this.extractBaseSameDifferentForm(filteredForms, baseFormIndex);

            const alternateGroups = [];
            let remainingForms = mainGroup.different;
            while (remainingForms.length > 0) {
                const isCorsolaGalarGroup = remainingForms[0].pokemonId.slugifyIncludes('corsola');
                const indexToCheck = isCorsolaGalarGroup
                    ? (remainingForms.findIndex((form) => form.form.slugifyIncludes('GALAR')) ?? 0)
                    : 0;
                const currentGroup = this.extractBaseSameDifferentForm(
                    remainingForms,
                    indexToCheck,
                );

                alternateGroups.push({
                    base: currentGroup.base,
                    same: currentGroup.same,
                });

                remainingForms = currentGroup.different;
            }

            return {
                base: mainGroup.base,
                same: mainGroup.same,
                different: alternateGroups,
            };
        });

        (lists: any[], baseFormIndex: number) => {
            const baseForm = lists[baseFormIndex];
            const otherFormSameAsBase = lists.filter(
                (form, id) => this.isSameForm(form, baseForm) && id !== baseFormIndex,
            );
            const formDifferentAsBase = lists.filter((form) => !this.isSameForm(form, baseForm));
            return { base: baseForm, same: otherFormSameAsBase, different: formDifferentAsBase };
        };
        const raidMove = await getRaidMove();
        const evoLevel = await RawGameMaster.getMegaEvoLevelSettings();
        return Promise.all(
            finalPokemons
                .sortAsc((pokemon) => pokemon.base.dexNumber)
                .map(async (pokemon) => ({
                    ...pokemon,
                    base: {
                        ...pokemon.base,
                        mega: await this.buildMega(pokemon, raidMove.chargedMove, evoLevel),
                    },
                })),
        );
    }
    private alterPokemon(pokemon: PokemonSettings) {
        /* 
                    ******* meloetta aria is tru base
                    ******* keldeao absolute same as base add secret attack
                    ******* add dialga and palka attack origin
                    find genesect image
                    arceus, silvalié
                    ******* zygard 10%
                    ******* zacian and zamazenta
                    ******* fix meteno with remove same in different array
                    ******* necrosma fusion
                    ******* calirex fusion
                    remove morpeko angry, superdofin?
                    Pikachu

                */
        const templateId = pokemon.templateId;
        let formField = String(pokemon.data.form ?? 'base'); // have to convert number to string even most of the time never number here

        // 1. Nettoyage global initial
        formField = formField.replace('GALARIAN', 'GALAR').replace('HISUIAN', 'HISUI');

        // 2. Traitement des cas spécifiques
        if (formField.includes('TAUROS_PALDEA')) {
            formField += '_BREED';
        }

        if (formField.includes('NECROZMA')) {
            formField = formField.replace('_MANE', '').replace('_WINGS', '');
        }

        if (templateId.includes('V0585_POKEMON_DEERLING')) {
            pokemon.data.evolutionBranch = [
                {
                    evolution: 'SAWSBUCK',
                    form: 'base',
                },
            ];
        }

        if (formField.includes('CALYREX')) {
            formField = formField.replace('_RIDER', '');
        }

        if (templateId.includes('ZACIAN') || templateId.includes('ZAMAZENTA')) {
            if (formField.includes('HERO')) {
                formField = 'base';
            } else if (formField === 'base') {
                pokemon.templateId = `${templateId}_NORMAL`; // Mutation directe du templateId
            } else {
                formField = formField.replace('_SWORD', '').replace('_SHIELD', '');
            }
            if (templateId.includes('ZACIAN_CROWNED'))
                pokemon.data.cinematicMoves = [
                    ...(pokemon.data.cinematicMoves ?? []),
                    'BEHEMOTH_BLADE',
                ];
            if (templateId.includes('ZAMAZENTA_CROWNED'))
                pokemon.data.cinematicMoves = [
                    ...(pokemon.data.cinematicMoves ?? []),
                    'BEHEMOTH_BASH',
                ];
        }

        if (templateId.includes('MELOETTA')) {
            if (formField.includes('ARIA')) {
                formField = 'base';
            } else if (formField === 'base') {
                pokemon.templateId = `${templateId}_NORMAL`;
            }
        }

        if (formField.includes('KELDEO_RESOLUTE')) {
            pokemon.data.nonTmCinematicMoves = ['SECRET_SWORD'];
        }

        if (formField.includes('ORIGIN')) {
            if (templateId.includes('DIALGA')) pokemon.data.nonTmCinematicMoves = ['ROAR_OF_TIME'];
            if (templateId.includes('PALKIA')) pokemon.data.nonTmCinematicMoves = ['SPACIAL_REND'];
        }
        if (formField.includes('KYUREM')) {
            if (templateId.includes('BLACK')) pokemon.data.nonTmCinematicMoves = ['FREEZE_SHOCK'];
            if (templateId.includes('WHITE')) pokemon.data.nonTmCinematicMoves = ['ICE_BURN'];
        }

        if (formField.includes('NECROZMA_DUSK')) {
            pokemon.data.cinematicMoves = [
                ...(pokemon.data.cinematicMoves ?? []),
                'SUNSTEEL_STRIKE',
            ];
        }

        if (formField.includes('NECROZMA_DAWN')) {
            pokemon.data.cinematicMoves = [
                ...(pokemon.data.cinematicMoves ?? []),
                'MOONGEIST_BEAM',
            ];
        }

        if (templateId.includes('ZYGARDE')) {
            const is100Percent = formField.endsWith('COMPLETE');
            const isPowerConstruct = formField.includes('COMPLETE') && !is100Percent;

            if (isPowerConstruct) {
                formField = formField
                    .replace('COMPLETE_TEN_PERCENT', '10_POWER_CONSTRUCT')
                    .replace('COMPLETE_FIFTY_PERCENT', '50_POWER_CONSTRUCT');
            }

            // Correction du bug d'assignation (50_PERCENT -> 50)
            formField = formField.replace('TEN_PERCENT', '10').replace('FIFTY_PERCENT', '50');
        }
        if (templateId.includes('PIKACHU')) {
            formField = formField.replace('DOCTOR', 'PHD');
        }

        // 3. Application de la forme finale nettoyée sur l'objet d'origine
        pokemon.data.form = formField;
    }
}
