import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import { Game } from '@civ-clone/core-game';
/** What a city's buildings, and its player's wonders, add to the tiles it works, and the least that its own tile makes. */
export declare const getRules: (
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'playerResearch' | 'terrainFeatures'
  >
) => CityTileYield[];
export default getRules;
