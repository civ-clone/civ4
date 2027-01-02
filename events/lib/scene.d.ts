import City from '@civ-clone/core-city/City';
import { EventTriggerEntry } from '../../tables/eventTriggers';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Scene } from '../Happening';
export declare const oneOf: <T>(all: T[], game: Pick<Game, 'rng'>) => T | null;
/** Whether `event` happens somewhere in particular. */
export declare const isSomewhere: (event: EventTriggerEntry) => boolean;
/** Where `event` could happen to `player` and what it would be about, or nothing where it couldn't. */
export declare const sceneFor: (
  player: Player,
  event: EventTriggerEntry,
  game: Game
) => Scene | null;
/** How likely `event` is to be what happens to `player`, beside the others that could: 0 if it can't. */
export declare const chanceOf: (
  player: Player,
  event: EventTriggerEntry,
  game: Game
) => number;
/** Whether `event` may go on happening to `player` in `city`. */
export declare const mayGoOn: (
  player: Player,
  event: EventTriggerEntry,
  city: City | null,
  game: Game
) => boolean;
