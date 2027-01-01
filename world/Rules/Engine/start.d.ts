import { Game } from '@civ-clone/core-game';
import Start from '@civ-clone/core-engine/Rules/Start';
/** A new game's world: a Standard one, unless its options say otherwise. */
export declare const getRules: ({
  engine,
  landMasses,
  rules,
}: Pick<Game, 'engine' | 'landMasses' | 'rules'>) => Start[];
export default getRules;
