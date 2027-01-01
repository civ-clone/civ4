import { PromotionAllowed } from '@civ-clone/core-unit-promotion/Rules/PromotionAllowed';
import { Game } from '@civ-clone/core-game';
import PromotionClass from '@civ-clone/core-unit-promotion/Rules/PromotionClass';
/**
 * Which promotions a unit may choose: those of its kind (Melee, Mounted…) that follow from what it has, once its player
 *  knows the advance for it. The one a Great General brings isn't chosen, and those that follow from it need it.
 */
export declare const getRules: (
  game: Pick<Game, 'playerResearch' | 'unitImprovements'>
) => (PromotionAllowed | PromotionClass)[];
export default getRules;
