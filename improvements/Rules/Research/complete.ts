import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Tile from '@civ-clone/core-world/Tile';
import { advanceOf, advanceTable } from '../../../science/advanceTable';
import { currentWorld } from '../../../world/lib/currentWorld';
import { forgetYields } from '../../../world/lib/forgetYields';
import { improvementTable } from '../../improvementTable';
import { resourceTable } from '../../../resources/resourceTable';

// The advances that change what a tile makes: they show a resource, have a farm or a mill make more, or carry water.
const changing = new Set<typeof Advance>([
  ...resourceTable.flatMap(({ revealedBy }) => revealedBy ?? []),
  ...improvementTable.flatMap(({ entry }) =>
    (entry.techYieldChanges ?? []).map(({ prereqTech }) =>
      advanceOf(prereqTech)
    )
  ),
  ...advanceTable
    .filter(({ entry }) => entry.irrigation)
    .map(({ advance }) => advance),
]);

/** What tiles make is worked out again once somebody learns what changes it: for everybody, as one's farms may water another's. */
export const getRules = (game: Game): Complete[] => [
  new Complete(
    'civ4-improvements:research/complete/yields',
    new Criterion((research: PlayerResearch, advance: Advance): boolean =>
      changing.has(advance.constructor as typeof Advance)
    ),
    new Effect((): void =>
      forgetYields(
        game,
        ...((currentWorld(game.landMasses)?.entries() ?? []) as Tile[])
      )
    )
  ),
];

export default getRules;
