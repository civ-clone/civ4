import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { foundReligion } from '../../lib/found';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { religionTable } from '../../religionTable';

/** The first in the world to learn what a religion comes of founds it. */
export const getRules = (game: Game): Complete[] =>
  religionTable.map(
    (known) =>
      new Complete(
        `civ4-religion:research/complete/found/${known.entry.key}`,
        new Criterion(
          (research: PlayerResearch, advance: Advance): boolean =>
            advance instanceof known.advance &&
            !isBarbarian(research.player()) &&
            !game.playerResearch.some(
              (other) => other !== research && other.completed(known.advance)
            )
        ),
        new Effect((research: PlayerResearch): void => {
          foundReligion(research.player(), known, game);
        })
      )
  );

export default getRules;
