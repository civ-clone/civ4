import Created from '@civ-clone/core-unit/Rules/Created';
import { Game } from '@civ-clone/core-game';
/** What some units have from the start: a Woodsman's ways for a Gallic warrior, and so on. */
export declare const getRules: ({
  rules,
  unitImprovements,
}: Pick<Game, 'rules' | 'unitImprovements'>) => Created[];
export default getRules;
