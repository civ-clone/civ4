import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
export type SendHomeGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'goodyHuts'
  | 'interactions'
  | 'landMasses'
  | 'rules'
  | 'transports'
  | 'unitImprovements'
  | 'units'
>;
/** Puts `units` off the land they're on, and returns those there was somewhere for. */
export declare const sendOff: (units: Unit[], game: SendHomeGame) => Unit[];
/** Whoever finds themselves on the land of somebody they're at peace with, who hasn't let them in, goes from it. */
export declare const sendHome: (game: SendHomeGame) => void;
export default sendHome;
