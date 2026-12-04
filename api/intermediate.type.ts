export interface PokemonSetting {
    base:      BaseElement;
    same:      Same[];
    different: Different[];
}

export interface BaseElement {
    id:                  string;
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    generation:          number;
    slug:                string;
    imageId:             number;
    image:               string;
    imageShiny:          string;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: string[];
    hasMega:             boolean;
    evolutionIds:        PurpleEvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isCostume:           boolean;
    encounter:           Encounter;
    mega?:               Mega[];
    parentPokemonId?:    string;
    tempEvoOverrides?:   SameTempEvoOverride[];
}

export interface Encounter {
    stardustCaptureReward: number;
}

export interface PurpleEvolutionId {
    pokemonId: string;
    form:      FormEnum;
}

export enum FormEnum {
    Base = "base",
    ToxtricityAmped = "TOXTRICITY_AMPED",
    ToxtricityLowKey = "TOXTRICITY_LOW_KEY",
}

export interface Mega {
    name:        string;
    slug:        string;
    stats:       Stats;
    image:       string;
    types:       Type[];
    hasLevel4:   boolean;
    megaAttack?: AcidSpray;
}

export interface AcidSpray {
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

export interface SameTempEvoOverride {
    tempEvoId?:              TempEvoId;
    stats?:                  Stats;
    averageHeightM?:         number;
    averageWeightKg?:        number;
    typeOverride1?:          string;
    typeOverride2?:          string;
    camera?:                 Camera;
    modelScaleV2?:           number;
    modelHeight?:            number;
    buddyOffsetMale?:        number[];
    buddyOffsetFemale?:      number[];
    specialMove?:            string;
    buddyPortraitOffset?:    number[];
    raidBossDistanceOffset?: number;
    buddyPortraitRotation?:  number[];
}

export interface Camera {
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
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    generation:          number;
    slug:                string;
    imageId:             number;
    image:               string;
    imageShiny:          string;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: string[];
    hasMega:             boolean;
    evolutionIds:        FluffyEvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isCostume:           boolean;
    encounter:           Encounter;
    parentPokemonId?:    string;
    tempEvoOverrides?:   PurpleTempEvoOverride[];
}

export interface FluffyEvolutionId {
    pokemonId: string;
    form:      FormUnion;
}

export type FormUnion = number | string;

export interface PurpleTempEvoOverride {
    raidBossDistanceOffset: number;
}

export interface Same {
    id:                  string;
    pokemonId:           string;
    dexNumber:           number;
    name:                string;
    generation:          number;
    slug:                string;
    imageId:             number;
    image:               string;
    imageShiny:          string;
    types:               Type[];
    stats:               Stats;
    quickMoves:          string[];
    cinematicMoves:      string[];
    eliteQuickMove:      string[];
    eliteCinematicMove:  string[];
    nonTmCinematicMoves: any[];
    hasMega:             boolean;
    evolutionIds:        FluffyEvolutionId[];
    family:              string;
    isLegendary:         boolean;
    isMythical:          boolean;
    isUltraBeast:        boolean;
    form:                string;
    isCostume:           boolean;
    encounter:           Encounter;
    parentPokemonId?:    string;
    tempEvoOverrides?:   SameTempEvoOverride[];
}

export interface RaidMove {
    fastMove:    { [key: string]: AcidSpray };
    chargedMove: ChargedMove;
    dynamaxMove: { [key: string]: DynamaxMove };
}

export interface ChargedMove {
    "597":                                        The597;
    "598":                                        The597;
    "599":                                        The597;
    "600":                                        The597;
    "601":                                        The597;
    "602":                                        The597;
    "603":                                        The597;
    "604":                                        The597;
    "605":                                        The597;
    "606":                                        The597;
    "607":                                        The597;
    "608":                                        The597;
    "609":                                        The597;
    "610":                                        The597;
    "611":                                        The597;
    "612":                                        The597;
    "613":                                        The597;
    "614":                                        The597;
    WRAP:                                         AcidSpray;
    HYPER_BEAM:                                   AcidSpray;
    DARK_PULSE:                                   AcidSpray;
    SLUDGE:                                       AcidSpray;
    VICE_GRIP:                                    AcidSpray;
    FLAME_WHEEL:                                  AcidSpray;
    MEGAHORN:                                     AcidSpray;
    FLAMETHROWER:                                 AcidSpray;
    DIG:                                          AcidSpray;
    CROSS_CHOP:                                   AcidSpray;
    PSYBEAM:                                      AcidSpray;
    EARTHQUAKE:                                   AcidSpray;
    STONE_EDGE:                                   AcidSpray;
    ICE_PUNCH:                                    AcidSpray;
    HEART_STAMP:                                  AcidSpray;
    DISCHARGE:                                    AcidSpray;
    FLASH_CANNON:                                 AcidSpray;
    DRILL_PECK:                                   AcidSpray;
    ICE_BEAM:                                     AcidSpray;
    BLIZZARD:                                     AcidSpray;
    HEAT_WAVE:                                    AcidSpray;
    AERIAL_ACE:                                   AcidSpray;
    DRILL_RUN:                                    AcidSpray;
    PETAL_BLIZZARD:                               AcidSpray;
    MEGA_DRAIN:                                   AcidSpray;
    BUG_BUZZ:                                     AcidSpray;
    POISON_FANG:                                  AcidSpray;
    NIGHT_SLASH:                                  AcidSpray;
    BUBBLE_BEAM:                                  AcidSpray;
    SUBMISSION:                                   AcidSpray;
    LOW_SWEEP:                                    AcidSpray;
    AQUA_JET:                                     AcidSpray;
    AQUA_TAIL:                                    AcidSpray;
    SEED_BOMB:                                    AcidSpray;
    PSYSHOCK:                                     AcidSpray;
    ANCIENT_POWER:                                AcidSpray;
    ROCK_TOMB:                                    AcidSpray;
    ROCK_SLIDE:                                   AcidSpray;
    POWER_GEM:                                    AcidSpray;
    SHADOW_SNEAK:                                 AcidSpray;
    SHADOW_PUNCH:                                 AcidSpray;
    OMINOUS_WIND:                                 AcidSpray;
    SHADOW_BALL:                                  AcidSpray;
    MAGNET_BOMB:                                  AcidSpray;
    IRON_HEAD:                                    AcidSpray;
    PARABOLIC_CHARGE:                             AcidSpray;
    THUNDER_PUNCH:                                AcidSpray;
    THUNDER:                                      AcidSpray;
    THUNDERBOLT:                                  AcidSpray;
    TWISTER:                                      AcidSpray;
    DRAGON_PULSE:                                 AcidSpray;
    DRAGON_CLAW:                                  AcidSpray;
    DISARMING_VOICE:                              AcidSpray;
    DRAINING_KISS:                                AcidSpray;
    DAZZLING_GLEAM:                               AcidSpray;
    MOONBLAST:                                    AcidSpray;
    PLAY_ROUGH:                                   AcidSpray;
    CROSS_POISON:                                 AcidSpray;
    SLUDGE_BOMB:                                  AcidSpray;
    SLUDGE_WAVE:                                  AcidSpray;
    GUNK_SHOT:                                    AcidSpray;
    BONE_CLUB:                                    AcidSpray;
    BULLDOZE:                                     AcidSpray;
    MUD_BOMB:                                     AcidSpray;
    SIGNAL_BEAM:                                  AcidSpray;
    X_SCISSOR:                                    AcidSpray;
    FLAME_CHARGE:                                 AcidSpray;
    FLAME_BURST:                                  AcidSpray;
    FIRE_BLAST:                                   AcidSpray;
    BRINE:                                        AcidSpray;
    WATER_PULSE:                                  AcidSpray;
    SCALD:                                        AcidSpray;
    HYDRO_PUMP:                                   AcidSpray;
    PSYCHIC:                                      AcidSpray;
    PSYSTRIKE:                                    AcidSpray;
    ICY_WIND:                                     AcidSpray;
    GIGA_DRAIN:                                   AcidSpray;
    FIRE_PUNCH:                                   AcidSpray;
    SOLAR_BEAM:                                   AcidSpray;
    LEAF_BLADE:                                   AcidSpray;
    POWER_WHIP:                                   AcidSpray;
    AIR_CUTTER:                                   AcidSpray;
    HURRICANE:                                    AcidSpray;
    BRICK_BREAK:                                  AcidSpray;
    SWIFT:                                        AcidSpray;
    HORN_ATTACK:                                  AcidSpray;
    STOMP:                                        AcidSpray;
    HYPER_FANG:                                   AcidSpray;
    BODY_SLAM:                                    AcidSpray;
    REST:                                         AcidSpray;
    STRUGGLE:                                     AcidSpray;
    SCALD_BLASTOISE:                              AcidSpray;
    HYDRO_PUMP_BLASTOISE:                         AcidSpray;
    WRAP_GREEN:                                   AcidSpray;
    WRAP_PINK:                                    AcidSpray;
    CLOSE_COMBAT:                                 AcidSpray;
    DYNAMIC_PUNCH:                                AcidSpray;
    FOCUS_BLAST:                                  AcidSpray;
    AURORA_BEAM:                                  AcidSpray;
    WILD_CHARGE:                                  AcidSpray;
    ZAP_CANNON:                                   AcidSpray;
    AVALANCHE:                                    AcidSpray;
    BRAVE_BIRD:                                   AcidSpray;
    SKY_ATTACK:                                   AcidSpray;
    SAND_TOMB:                                    AcidSpray;
    ROCK_BLAST:                                   AcidSpray;
    SILVER_WIND:                                  AcidSpray;
    NIGHT_SHADE:                                  AcidSpray;
    GYRO_BALL:                                    AcidSpray;
    HEAVY_SLAM:                                   AcidSpray;
    OVERHEAT:                                     AcidSpray;
    GRASS_KNOT:                                   AcidSpray;
    ENERGY_BALL:                                  AcidSpray;
    FUTURESIGHT:                                  AcidSpray;
    MIRROR_COAT:                                  AcidSpray;
    OUTRAGE:                                      AcidSpray;
    CRUNCH:                                       AcidSpray;
    FOUL_PLAY:                                    AcidSpray;
    SURF:                                         AcidSpray;
    DRACO_METEOR:                                 AcidSpray;
    DOOM_DESIRE:                                  AcidSpray;
    PSYCHO_BOOST:                                 AcidSpray;
    ORIGIN_PULSE:                                 AcidSpray;
    PRECIPICE_BLADES:                             AcidSpray;
    WEATHER_BALL_FIRE:                            AcidSpray;
    WEATHER_BALL_ICE:                             AcidSpray;
    WEATHER_BALL_ROCK:                            AcidSpray;
    WEATHER_BALL_WATER:                           AcidSpray;
    FRENZY_PLANT:                                 AcidSpray;
    BLAST_BURN:                                   AcidSpray;
    HYDRO_CANNON:                                 AcidSpray;
    LAST_RESORT:                                  AcidSpray;
    METEOR_MASH:                                  AcidSpray;
    SKULL_BASH:                                   AcidSpray;
    ACID_SPRAY:                                   AcidSpray;
    EARTH_POWER:                                  AcidSpray;
    CRABHAMMER:                                   AcidSpray;
    LUNGE:                                        AcidSpray;
    CRUSH_CLAW:                                   AcidSpray;
    OCTAZOOKA:                                    AcidSpray;
    MIRROR_SHOT:                                  AcidSpray;
    SUPER_POWER:                                  AcidSpray;
    FELL_STINGER:                                 AcidSpray;
    LEAF_TORNADO:                                 AcidSpray;
    LEECH_LIFE:                                   AcidSpray;
    DRAIN_PUNCH:                                  AcidSpray;
    SHADOW_BONE:                                  AcidSpray;
    MUDDY_WATER:                                  AcidSpray;
    BLAZE_KICK:                                   AcidSpray;
    RAZOR_SHELL:                                  AcidSpray;
    POWER_UP_PUNCH:                               AcidSpray;
    GIGA_IMPACT:                                  AcidSpray;
    FRUSTRATION:                                  AcidSpray;
    RETURN:                                       AcidSpray;
    SYNCHRONOISE:                                 AcidSpray;
    HORN_DRILL:                                   AcidSpray;
    FISSURE:                                      AcidSpray;
    SACRED_SWORD:                                 AcidSpray;
    FLYING_PRESS:                                 AcidSpray;
    AURA_SPHERE:                                  AcidSpray;
    PAYBACK:                                      AcidSpray;
    ROCK_WRECKER:                                 AcidSpray;
    AEROBLAST:                                    AcidSpray;
    TECHNO_BLAST_NORMAL:                          AcidSpray;
    TECHNO_BLAST_BURN:                            AcidSpray;
    TECHNO_BLAST_CHILL:                           AcidSpray;
    TECHNO_BLAST_WATER:                           AcidSpray;
    TECHNO_BLAST_SHOCK:                           AcidSpray;
    FLY:                                          AcidSpray;
    V_CREATE:                                     AcidSpray;
    LEAF_STORM:                                   AcidSpray;
    TRI_ATTACK:                                   AcidSpray;
    FEATHER_DANCE:                                AcidSpray;
    WEATHER_BALL_NORMAL:                          AcidSpray;
    PSYCHIC_FANGS:                                AcidSpray;
    SACRED_FIRE:                                  AcidSpray;
    ICICLE_SPEAR:                                 AcidSpray;
    AEROBLAST_PLUS:                               AcidSpray;
    AEROBLAST_PLUS_PLUS:                          AcidSpray;
    SACRED_FIRE_PLUS:                             AcidSpray;
    SACRED_FIRE_PLUS_PLUS:                        AcidSpray;
    ACROBATICS:                                   AcidSpray;
    LUSTER_PURGE:                                 AcidSpray;
    MIST_BALL:                                    AcidSpray;
    BRUTAL_SWING:                                 AcidSpray;
    SEED_FLARE:                                   AcidSpray;
    OBSTRUCT:                                     AcidSpray;
    SHADOW_FORCE:                                 AcidSpray;
    METEOR_BEAM:                                  AcidSpray;
    FUSION_BOLT:                                  AcidSpray;
    FUSION_FLARE:                                 AcidSpray;
    POLTERGEIST:                                  AcidSpray;
    HIGH_HORSEPOWER:                              AcidSpray;
    GLACIATE:                                     AcidSpray;
    BREAKING_SWIPE:                               AcidSpray;
    BOOMBURST:                                    AcidSpray;
    DOUBLE_IRON_BASH:                             AcidSpray;
    MYSTICAL_FIRE:                                AcidSpray;
    LIQUIDATION:                                  AcidSpray;
    DRAGON_ASCENT:                                AcidSpray;
    MAGMA_STORM:                                  AcidSpray;
    SPACIAL_REND:                                 AcidSpray;
    OBLIVION_WING:                                AcidSpray;
    NATURES_MADNESS:                              AcidSpray;
    TRIPLE_AXEL:                                  AcidSpray;
    TRAILBLAZE:                                   AcidSpray;
    SCORCHING_SANDS:                              AcidSpray;
    ROAR_OF_TIME:                                 AcidSpray;
    BLEAKWIND_STORM:                              AcidSpray;
    SANDSEAR_STORM:                               AcidSpray;
    WILDBOLT_STORM:                               AcidSpray;
    SPIRIT_SHACKLE:                               AcidSpray;
    VOLT_TACKLE:                                  AcidSpray;
    DARKEST_LARIAT:                               AcidSpray;
    SUNSTEEL_STRIKE:                              AcidSpray;
    MOONGEIST_BEAM:                               AcidSpray;
    AURA_WHEEL_ELECTRIC:                          AcidSpray;
    AURA_WHEEL_DARK:                              AcidSpray;
    HIGH_JUMP_KICK:                               AcidSpray;
    SPARKLING_ARIA:                               AcidSpray;
    RAGE_FIST:                                    AcidSpray;
    FLOWER_TRICK:                                 AcidSpray;
    FREEZE_SHOCK:                                 AcidSpray;
    ICE_BURN:                                     AcidSpray;
    TORCH_SONG:                                   AcidSpray;
    BEHEMOTH_BLADE:                               AcidSpray;
    BEHEMOTH_BASH:                                AcidSpray;
    UPPER_HAND:                                   AcidSpray;
    THUNDER_CAGE:                                 AcidSpray;
    DYNAMAX_CANNON:                               AcidSpray;
    CLANGING_SCALES:                              AcidSpray;
    CRUSH_GRIP:                                   AcidSpray;
    DRAGON_ENERGY:                                AcidSpray;
    AQUA_STEP:                                    AcidSpray;
    CHILLING_WATER:                               AcidSpray;
    SECRET_SWORD:                                 AcidSpray;
    BEAK_BLAST:                                   AcidSpray;
    MIND_BLOWN:                                   AcidSpray;
    DRUM_BEATING:                                 AcidSpray;
    PYROBALL:                                     AcidSpray;
    GIGATON_HAMMER:                               AcidSpray;
    PLASMA_FISTS:                                 AcidSpray;
    GLAIVE_RUSH:                                  AcidSpray;
    SNIPE_SHOT:                                   AcidSpray;
    DIVE:                                         AcidSpray;
    GULP_MISSILE_GULPING:                         AcidSpray;
    GULP_MISSILE_GORGING:                         AcidSpray;
    KOWTOW_CLEAVE:                                AcidSpray;
    TEMP_EVOLUTION_MEGA_V0015_POKEMON_BEEDRILL:   AcidSpray;
    TEMP_EVOLUTION_MEGA_V0036_POKEMON_CLEFABLE:   AcidSpray;
    TEMP_EVOLUTION_MEGA_V0071_POKEMON_VICTREEBEL: AcidSpray;
    TEMP_EVOLUTION_MEGA_V0080_POKEMON_SLOWBRO:    AcidSpray;
    TEMP_EVOLUTION_MEGA_V0121_POKEMON_STARMIE:    AcidSpray;
    TEMP_EVOLUTION_MEGA_V0149_POKEMON_DRAGONITE:  AcidSpray;
    TEMP_EVOLUTION_MEGA_V0227_POKEMON_SKARMORY:   AcidSpray;
    TEMP_EVOLUTION_MEGA_V0229_POKEMON_HOUNDOOM:   AcidSpray;
    TEMP_EVOLUTION_MEGA_V0302_POKEMON_SABLEYE:    AcidSpray;
    TEMP_EVOLUTION_MEGA_V0310_POKEMON_MANECTRIC:  AcidSpray;
    TEMP_EVOLUTION_MEGA_V0398_POKEMON_STARAPTOR:  AcidSpray;
    TEMP_EVOLUTION_MEGA_V0609_POKEMON_CHANDELURE: AcidSpray;
    TEMP_EVOLUTION_MEGA_V0652_POKEMON_CHESNAUGHT: AcidSpray;
    TEMP_EVOLUTION_MEGA_V0655_POKEMON_DELPHOX:    AcidSpray;
    TEMP_EVOLUTION_MEGA_V0658_POKEMON_GRENINJA:   AcidSpray;
    TEMP_EVOLUTION_MEGA_V0687_POKEMON_MALAMAR:    AcidSpray;
    TEMP_EVOLUTION_MEGA_V0870_POKEMON_FALINKS:    AcidSpray;
    TEMP_EVOLUTION_MEGA_X_V0026_POKEMON_RAICHU:   AcidSpray;
    TEMP_EVOLUTION_MEGA_X_V0150_POKEMON_MEWTWO:   AcidSpray;
    TEMP_EVOLUTION_MEGA_Y_V0026_POKEMON_RAICHU:   AcidSpray;
    TEMP_EVOLUTION_MEGA_Y_V0150_POKEMON_MEWTWO:   AcidSpray;
}

export interface The597 {
    id:          string;
    movementId:  number;
    pokemonType: Type;
    power:       number;
    durationMs:  number;
    energyDelta: number;
    vfxName:     string;
    names:       Names;
}

export interface DynamaxMove {
    id:          string;
    movementId:  string;
    pokemonType: Type;
    powerLevels: number[];
    vfxName:     string;
    names:       Names;
}
