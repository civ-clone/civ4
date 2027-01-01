import { CostContext, researchCost } from '../../lib/cost';
import Advance from '@civ-clone/core-science/Advance';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';

export const getRules = (context: CostContext): Cost[] => [
  new Cost(
    'civ4-science:research/cost',
    new Effect(
      (advance: typeof Advance, playerResearch: PlayerResearch): number =>
        researchCost(advance, playerResearch, context)
    )
  ),
];

export default getRules;
