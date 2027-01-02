import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry } from '../../tables/votes';
/** What the tables say of `kind` of motion. */
export declare const voteCalled: (kind: string) => VoteEntry;
/** Whether what `vote` does goes on for as long as it isn't voted down, rather than being done once. */
export declare const isLasting: ({
  forceCivics,
  freeTrade,
  noNukes,
  tradeRoutes,
}: VoteEntry) => boolean;
type Extended = Pick<Game, 'extension'>;
export declare const isInForce: (kind: string, game: Extended) => boolean;
/** The civics that everybody has to have. */
export declare const forcedCivics: (game: Extended) => string[];
/** How many more cities each can trade with. */
export declare const routesForAll: (game: Extended) => number;
/** Whether everybody trades with everybody, their borders open or not. */
export declare const isTradeFree: (game: Extended) => boolean;
/** Whether nobody may make nuclear weapons. */
export declare const areNuclearWeaponsBanned: (game: Extended) => boolean;
/** Whether the council called `name` has had `player` win: it's the last thing it decides. */
export declare const isChosenToWin: (
  player: Player,
  name: string,
  game: Extended
) => boolean;
export {};
