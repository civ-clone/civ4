import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { shareAdvance } from '../../lib/shareAdvances';

/** Whoever has the Internet learns what somebody has just learnt, once enough have. After what it brings them for being first. */
export const getRules = (game: Game): Complete[] => [
  new Complete(
    'civ4-projects:research/complete/share',
    new Low(),
    new Effect((research: PlayerResearch, advance: Advance): void =>
      shareAdvance(advance.sourceClass(), game)
    )
  ),
];

export default getRules;
