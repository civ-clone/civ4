import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Started from '@civ-clone/core-science/Rules/Started';
import { advanceProgress } from '../../AdvanceProgress';

/** What's found out of an advance stays with it, whatever its player turns to. */
export const getRules = (
  game: Pick<Game, 'extension'>
): (Complete | Started)[] => [
  new Started(
    'civ4-science:research/started/progress',
    new High(),
    new Effect((research: PlayerResearch, advance: typeof Advance): void => {
      const own = game.extension(advanceProgress).forPlayer(research.player()),
        at = own.at(),
        progress = research.progress();

      if (at === advance.name) {
        return;
      }

      if (at !== null) {
        own.set(at, progress.value());
        progress.set(0);
      }

      // What was over from the last one they finished goes into this.
      progress.set(progress.value() + own.take(advance.name));
      own.setAt(advance.name);
    })
  ),
  new Complete(
    'civ4-science:research/complete/progress',
    new High(),
    new Effect((research: PlayerResearch, { constructor }: Advance): void => {
      const own = game
        .extension(advanceProgress)
        .getByPlayer(research.player());

      own?.take(constructor.name);

      if (own?.at() !== constructor.name) {
        return;
      }

      own.setAt(null);

      // Had from somebody else, there was nothing over.
      if (research.cleared()?.reason === 'acquired') {
        research.progress().set(0);
      }
    })
  ),
];

export default getRules;
