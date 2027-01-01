import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What `civic` costs `player` a turn: by how many people they have, and how many cities. */
export declare const upkeepOf: (
  player: Player,
  civic: CivicEntry,
  game: Game
) => number;
/** What all of `player`'s civics do. */
export declare const civicUpkeep: (player: Player, game: Game) => number;
