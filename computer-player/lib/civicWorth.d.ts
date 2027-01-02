import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What a player has for a civic to work on. */
export type Standing = ReturnType<typeof standingOf>;
/** How `player` stands, which takes asking every city what it makes: once, to weigh any number of civics by. */
export declare const standingOf: (
  player: Player,
  game: Game
) => {
  cities: import('@civ-clone/core-city/City').City[];
  production: number[];
  commerce: number[];
  research: number[];
  full: number;
  warring: boolean;
  soldiers: number;
  worked: (string | undefined)[];
  state: boolean;
};
/**
 * What `civic` would do for `player` a turn, in about as much as a point of commerce is worth: what the table says it
 *  gives, by what they have for it to work on, less what it costs. Hurrying is worth nothing, as they don't. Ours, not how the original's decide.
 */
export declare const civicWorth: (
  player: Player,
  civic: CivicEntry,
  game: Game,
  {
    cities,
    commerce,
    full,
    production,
    research,
    soldiers,
    state,
    warring,
    worked,
  }?: Standing
) => number;
export default civicWorth;
