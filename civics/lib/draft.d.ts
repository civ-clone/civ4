import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** For how many turns a city holds each draft against its player. */
export declare const draftAngerTurns: () => number;
/** How many `player` may draft in a turn: by their civics, and how big the world is. */
export declare const mostDrafted: (player: Player, game: Game) => number;
/** Who `city` can draft now, or nobody: one a turn, in a city that's big enough, and enough its player's own. */
export declare const canDraft: (city: City, game: Game) => typeof Unit | null;
/** Some of `city`'s people become a unit, which knows half what one trained there would, and can't move this turn. */
export declare const draft: (city: City, game: Game) => Unit | null;
export default draft;
