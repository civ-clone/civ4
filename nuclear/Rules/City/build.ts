import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import Buildable from '@civ-clone/core-city-build/Buildable';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { areKnown } from '../../lib/weapons';
import { areNuclearWeaponsBanned } from '../../../councils/lib/inForce';
import { buildingTable } from '../../../buildings/buildingTable';
import { projectTable } from '../../../projects/projectTable';
import { unitTable } from '../../../unit/unitTable';

const ways = projectTable.filter(({ entry }) => entry.allowsNukes),
  shelters = ways.map(({ entry }) => entry.everyoneSpecialBuilding),
  weapons = unitTable
    .filter(({ entry }) => entry.nukeRange !== undefined)
    .map(({ unit }) => unit),
  /** What nobody can make until somebody has carried out the Manhattan Project, and anybody can once they have. */
  waiting = [
    ...weapons,
    ...buildingTable
      .filter(
        ({ entry }) =>
          entry.specialBuildingType !== undefined &&
          shelters.includes(entry.specialBuildingType)
      )
      .map(({ building }) => building),
  ] as unknown as (typeof Buildable)[],
  /** What nobody can while the United Nations has it that there are to be no more of them. */
  banned = [
    ...weapons,
    ...ways.map(({ item }) => item),
  ] as unknown as (typeof Buildable)[];

const allowedOnly = (
  name: string,
  item: typeof Buildable,
  isAllowed: () => boolean
): Build =>
  new Build(
    `civ4-nuclear:city/build/${name}/${item.name}`,
    item,
    new Criterion(
      (city: unknown, BuildItem: IConstructor): boolean =>
        (BuildItem as unknown) === item
    ),
    new Effect((): IBuildCriterion => new Criterion(isAllowed))
  );

export const getRules = (game: Game): Build[] => [
  ...waiting.map((item) => allowedOnly('allowed', item, () => areKnown(game))),
  ...banned.map((item) =>
    allowedOnly('not-banned', item, () => !areNuclearWeaponsBanned(game))
  ),
];

export default getRules;
