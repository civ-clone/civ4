import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** What adds to what a city makes of something, and by how many percent. */
export type Modifier = [source: string, percent: number];
/** What adds to `city`'s production, of `item` if it's building one. */
export declare const productionModifiers: (
  city: City,
  item: typeof Buildable | null,
  game: Game
) => Modifier[];
/** The same of what its commerce goes to, as the tables name it. */
export declare const commerceModifiers: (
  city: City,
  kind: 'culture' | 'espionage' | 'gold' | 'research',
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
) => Modifier[];
/** What adds to all `city`'s commerce, before it's shared out. */
export declare const tradeModifiers: (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'extension'>
) => Modifier[];
/** All of `modifiers` together, as what 100 becomes. */
export declare const percentOf: (modifiers: Modifier[]) => number;
/**
 * What each of `modifiers` adds to `base`. They're added up before it's multiplied, so what they come to is rounded down
 *  once, and each is given what it takes the total to beyond those before it.
 */
export declare const sharesOf: (
  base: number,
  modifiers: Modifier[]
) => [source: string, amount: number][];
