import {
  isFirstToLearn,
  learnFree,
} from '@civ-clone/base-science-free-advance/freeAdvance';
import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GreatPersonBorn from '@civ-clone/core-great-person/Rules/GreatPersonBorn';
import { Low } from '@civ-clone/core-rule/Priorities';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { costOf } from '../../../science/lib/costOf';
import { greatPeopleTable } from '../../greatPeopleTable';
import { knownAdvance } from '../../../science/advanceTable';
import { networkOf } from '../../../network/lib/network';

const entryOf = (advance: Advance) =>
  knownAdvance(advance.sourceClass<typeof Advance>())?.entry;

/** Some advances have something for whoever's first to learn them: a great person, or another advance. */
export const getRules = (game: Game): Complete[] => [
  new Complete(
    'civ4-great-people:research/complete/first',
    new Low(),
    new Criterion((research: PlayerResearch, advance: Advance): boolean => {
      const entry = entryOf(advance);

      return (
        entry?.firstFreeUnitClass !== undefined ||
        entry?.firstFreeTechs !== undefined
      );
    }),
    new Criterion((research: PlayerResearch, advance: Advance): boolean =>
      isFirstToLearn(research, advance.sourceClass<typeof Advance>(), game)
    ),
    new Effect((research: PlayerResearch, advance: Advance): void => {
      const player = research.player(),
        { firstFreeTechs = 0, firstFreeUnitClass } = entryOf(advance)!,
        known = greatPeopleTable.find(
          ({ entry }) => entry.class === firstFreeUnitClass
        ),
        capital = networkOf(game).capitalOf(player);

      game.engine.emit(
        'great-people:first-to-learn',
        player,
        advance.sourceClass<typeof Advance>()
      );

      // Nobody's points go to them, nor are the next any dearer for it.
      if (known !== undefined && capital !== null) {
        game.rules.process(
          GreatPersonBorn,
          new known.kind(null, player, capital.tile(), game.rules),
          capital
        );
      }

      if (firstFreeTechs > 0) {
        learnFree(game, research, costOf, { count: firstFreeTechs });
      }
    })
  ),
];

export default getRules;
