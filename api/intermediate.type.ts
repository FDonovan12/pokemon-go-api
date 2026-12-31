export interface PokemonSetting {
    base:      BaseElement;
    same:      Same[];
    different: Different[];
}

export interface BaseElement {
    id:                  string;
    key:                 string;
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    names:               Names;
    speciesNames:        Names;
    formOrder:           number;
    isBattleOnly:        boolean;
    generation:          number;
    slug:                string;
    imageId:             number;
    image:               string;
    imageShiny:          string;
    hasOwnImage:         boolean;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: string[];
    hasMega:             boolean;
    evolutionIds:        EvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isDefault:           boolean;
    isCostume:           boolean;
    encounter:           Encounter;
    mega?:               Mega[];
    parentPokemonId?:    string;
    tempEvoOverrides?:   PurpleTempEvoOverride[];
    variantNames?:       Names;
}

export interface Encounter {
    stardustCaptureReward: number;
}

export interface EvolutionId {
    pokemonId: string;
    form:      string;
}

export interface Mega {
    name:        string;
    slug:        string;
    stats:       Stats;
    image:       string;
    types:       Type[];
    hasLevel4:   boolean;
    megaAttack?: ChargedMove;
}

export interface ChargedMove {
    id:          string;
    movementId:  string;
    pokemonType: Type;
    power:       number;
    durationMs:  number;
    energyDelta: number;
    vfxName:     string;
    names:       Names;
}

export interface Names {
    fr: string;
}

export enum Type {
    Acier = "Acier",
    Combat = "Combat",
    Dragon = "Dragon",
    Eau = "Eau",
    Feu = "Feu",
    Fée = "Fée",
    Glace = "Glace",
    Insecte = "Insecte",
    Normal = "Normal",
    Plante = "Plante",
    Poison = "Poison",
    Psy = "Psy",
    Roche = "Roche",
    Sol = "Sol",
    Spectre = "Spectre",
    Ténèbres = "Ténèbres",
    Vol = "Vol",
    Électrik = "Électrik",
}

export interface Stats {
    baseStamina: number;
    baseAttack:  number;
    baseDefense: number;
}

export interface PurpleTempEvoOverride {
    tempEvoId?:              TempEvoId;
    stats?:                  Stats;
    averageHeightM?:         number;
    averageWeightKg?:        number;
    typeOverride1?:          string;
    typeOverride2?:          string;
    camera?:                 PurpleCamera;
    modelScaleV2?:           number;
    modelHeight?:            number;
    buddyOffsetMale?:        number[];
    buddyOffsetFemale?:      number[];
    specialMove?:            string;
    buddyPortraitOffset?:    number[];
    raidBossDistanceOffset?: number;
    buddyPortraitRotation?:  number[];
}

export interface PurpleCamera {
    cylinderRadiusM?: number;
    cylinderHeightM?: number;
    cylinderGroundM?: number;
}

export enum TempEvoId {
    TempEvolutionMega = "TEMP_EVOLUTION_MEGA",
    TempEvolutionMegaX = "TEMP_EVOLUTION_MEGA_X",
    TempEvolutionMegaY = "TEMP_EVOLUTION_MEGA_Y",
    TempEvolutionPrimal = "TEMP_EVOLUTION_PRIMAL",
}

export interface Different {
    base: PurpleBase;
    same: BaseElement[];
}

export interface PurpleBase {
    id:                  string;
    key:                 string;
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    names:               Names;
    speciesNames:        Names;
    variantNames?:       Names;
    formOrder:           number;
    isBattleOnly:        boolean;
    generation:          number;
    slug:                string;
    imageId:             ImageId;
    image:               string;
    imageShiny:          string;
    hasOwnImage:         boolean;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: string[];
    hasMega:             boolean;
    evolutionIds:        EvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isDefault:           boolean;
    isCostume:           boolean;
    encounter:           Encounter;
    parentPokemonId?:    string;
    tempEvoOverrides?:   FluffyTempEvoOverride[];
}

export type ImageId = number | string;

export interface FluffyTempEvoOverride {
    raidBossDistanceOffset: number;
}

export interface Same {
    id:                  string;
    key:                 string;
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    names:               Names;
    speciesNames:        Names;
    formOrder:           number;
    isBattleOnly:        boolean;
    generation:          number;
    slug:                string;
    imageId:             ImageId;
    image:               string;
    imageShiny:          string;
    hasOwnImage:         boolean;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: any[];
    hasMega:             boolean;
    evolutionIds:        EvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isDefault:           boolean;
    isCostume:           boolean;
    encounter:           Encounter;
    parentPokemonId?:    string;
    tempEvoOverrides?:   TentacledTempEvoOverride[];
    variantNames?:       Names;
}

export interface TentacledTempEvoOverride {
    tempEvoId?:              TempEvoId;
    stats?:                  Stats;
    averageHeightM?:         number;
    averageWeightKg?:        number;
    typeOverride1?:          string;
    typeOverride2?:          string;
    camera?:                 FluffyCamera;
    modelScaleV2?:           number;
    modelHeight?:            number;
    specialMove?:            string;
    buddyPortraitOffset?:    number[];
    raidBossDistanceOffset?: number;
    buddyOffsetMale?:        number[];
    buddyOffsetFemale?:      number[];
    buddyPortraitRotation?:  number[];
}

export interface FluffyCamera {
    cylinderRadiusM?: number;
    cylinderHeightM?: number;
}

export interface RaidMove {
    fastMove:    { [key: string]: ChargedMove };
    chargedMove: { [key: string]: ChargedMove };
    dynamaxMove: { [key: string]: DynamaxMove };
}

export interface DynamaxMove {
    id:          string;
    movementId:  string;
    pokemonType: Type;
    powerLevels: number[];
    vfxName:     string;
    names:       Names;
}
