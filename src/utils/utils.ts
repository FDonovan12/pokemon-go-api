export function pokemonTypeToFrench(type: string | undefined): string | undefined {
    if (!type) return undefined;
    return POKEMON_TYPE_TO_FRENCH[type];
}

export const POKEMON_TYPE_TO_FRENCH: Record<string, string | undefined> = {
    POKEMON_TYPE_BUG: 'Insecte',
    POKEMON_TYPE_DARK: 'Ténèbres',
    POKEMON_TYPE_DRAGON: 'Dragon',
    POKEMON_TYPE_ELECTRIC: 'Électrik',
    POKEMON_TYPE_FAIRY: 'Fée',
    POKEMON_TYPE_FIGHTING: 'Combat',
    POKEMON_TYPE_FIRE: 'Feu',
    POKEMON_TYPE_FLYING: 'Vol',
    POKEMON_TYPE_GHOST: 'Spectre',
    POKEMON_TYPE_GRASS: 'Plante',
    POKEMON_TYPE_GROUND: 'Sol',
    POKEMON_TYPE_ICE: 'Glace',
    POKEMON_TYPE_NORMAL: 'Normal',
    POKEMON_TYPE_POISON: 'Poison',
    POKEMON_TYPE_PSYCHIC: 'Psy',
    POKEMON_TYPE_ROCK: 'Roche',
    POKEMON_TYPE_STEEL: 'Acier',
    POKEMON_TYPE_WATER: 'Eau',
};

export function getImage(imageId: number | string, isShiny: boolean = false): string {
    if (isShiny)
        return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/shiny/${imageId}.png`;
    return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${imageId}.png`;
}
export function extractDexNumberFromId(id: string): number {
    return +id.split('_')[0].slice(1);
}
