import Created from '@civ-clone/core-unit/Rules/Created';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** What `unit` has for nothing: a Woodsman's ways for a Gallic warrior, and what its player's leader teaches its kind. */
export declare const freePromotionsOf: (unit: Unit) => string[];
/** What units have from the start. */
export declare const getRules: ({
  rules,
  unitImprovements,
}: Pick<Game, 'rules' | 'unitImprovements'>) => Created[];
export default getRules;
