import Captured from '@civ-clone/core-city/Rules/Captured';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { Game } from '@civ-clone/core-game';
export declare const getRules: (game: Game) => (Captured | Transferred)[];
export default getRules;
