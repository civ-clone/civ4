import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import Buildable from '@civ-clone/core-city-build/Buildable';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { areAllowed } from '../../lib/weapons';
import { buildingTable } from '../../../buildings/buildingTable';
import { projectTable } from '../../../projects/projectTable';
import { unitTable } from '../../../unit/unitTable';

const shelters = projectTable
    .filter(({ entry }) => entry.allowsNukes)
    .map(({ entry }) => entry.everyoneSpecialBuilding),
  /** What nobody can make until somebody has carried out the Manhattan Project, and anybody can once they have. */
  waiting = [
    ...unitTable
      .filter(({ entry }) => entry.nukeRange !== undefined)
      .map(({ unit }) => unit),
    ...buildingTable
      .filter(
        ({ entry }) =>
          entry.specialBuildingType !== undefined &&
          shelters.includes(entry.specialBuildingType)
      )
      .map(({ building }) => building),
  ] as unknown as (typeof Buildable)[];

export const getRules = (game: Game): Build[] =>
  waiting.map(
    (item) =>
      new Build(
        `civ4-nuclear:city/build/allowed/${item.name}`,
        item,
        new Criterion(
          (city: unknown, BuildItem: IConstructor): boolean =>
            (BuildItem as unknown) === item
        ),
        new Effect(
          (): IBuildCriterion => new Criterion((): boolean => areAllowed(game))
        )
      )
  );

export default getRules;
