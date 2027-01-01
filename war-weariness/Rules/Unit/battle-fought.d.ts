import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import { Game } from '@civ-clone/core-game';
/** A battle tires both sides' people, and those of whoever lost the most, above all if they'd begun it. */
export declare const getRules: (game: Game) => BattleFought[];
export default getRules;
