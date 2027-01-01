import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';
/** For how many turns an order of its player's is held against them, where it's `turns` at the usual speed. */
export declare const turnsHeld: (turns: number) => number;
/** For how many turns `city` holds being hurried against its player: each time adds as many. */
export declare const hurryAngerTurns: (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => number;
/** Notes that the city has got as far as it has, or as `progress`, with what it's building, so as not to lose it if it turns to something else. */
export declare const noteProgress: (
  cityBuild: CityBuild,
  game: Pick<Game, 'extension'>,
  progress?: number
) => void;
/** What it costs to finish what `cityBuild` is at with gold, or nothing where that can't be done. */
export declare const goldToHurry: (
  cityBuild: CityBuild,
  game: Game
) => number | null;
/** How many of `city`'s people it takes to finish what it builds, or nothing where they can't: never more than half of them. */
export declare const citizensToHurry: (city: City, game: Game) => number | null;
/** Spends them. It's done at the start of the city's next turn, as it would have been, and what they made too much of is left over. */
export declare const hurryWithCitizens: (city: City, game: Game) => boolean;
