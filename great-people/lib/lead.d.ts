import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
type LeadGame = Pick<
  Game,
  'engine' | 'extension' | 'rules' | 'unitImprovements' | 'units'
>;
/** Those with `general` whom they could lead, the strongest first: each has only one to lead them, ever. */
export declare const ledBy: (general: Unit, game: LeadGame) => Unit[];
/** `general` leads `unit` from now on, and is no longer anybody of their own. Everybody with them learns from them. */
export declare const lead: (
  general: Unit,
  unit: Unit,
  game: LeadGame
) => boolean;
export {};
