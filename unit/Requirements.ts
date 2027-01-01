import {
  IRequirementOptions,
  Requirement,
  Target,
  table,
} from '@civ-clone/core-requirement/Requirement';
import { isTrained } from './lib/training';
import { KnownUnit, unitTable } from './unitTable';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../science/advanceTable';
import { resourceTable } from '../resources/resourceTable';
import { unitClasses } from '../tables/unitClasses';

const trained = unitTable.filter(isTrained),
  resourceCalled = (key: string): Target =>
    resourceTable.find(({ entry }) => entry.key === key)!.resource as Target,
  needs = (
    name: string,
    targetsOf: (known: KnownUnit) => Target[],
    options: IRequirementOptions
  ): Requirement[] =>
    trained.flatMap((known) => {
      const targets = targetsOf(known);

      return targets.length === 0
        ? []
        : [
            new Requirement({
              id: `civ4-unit:city/build/${name}/${known.unit.name}`,
              subject: known.unit,
              relation: 'requires',
              targets,
              ...options,
            }),
          ];
    });

/** What a city needs to train each unit. A rule each, made by `base-city-lifecycle`'s `deriveBuildRules`. */
export const trainingRequirements: Requirement[] = [
  ...needs(
    'requires-advances',
    ({ entry: { prereqTech, techTypes = [] } }) =>
      [...(prereqTech === undefined ? [] : [prereqTech]), ...techTypes].map(
        advanceOf
      ),
    { range: 'player' }
  ),
  ...needs(
    'requires-resource',
    ({ entry: { bonusType } }) =>
      bonusType === undefined ? [] : [resourceCalled(bonusType)],
    { range: 'city' }
  ),
  ...needs(
    'requires-any-resource',
    ({ entry: { prereqBonuses = [] } }) => prereqBonuses.map(resourceCalled),
    { mode: 'any', range: 'city' }
  ),
];

/** What each leads to, which only describes: which of them a player has is for `Rules/City/build`. */
export const replacedBy: Requirement[] = table(
  'civ4-unit:unit/replaced-by',
  'replacedBy',
  trained
    .filter(({ entry }) => entry.unitClassUpgrades !== undefined)
    .map(({ unit, entry }): [typeof Unit, ...(typeof Unit)[]] => [
      unit,
      ...Object.keys(entry.unitClassUpgrades!).flatMap((kind) => {
        const usual = unitClasses.find(({ key }) => key === kind)?.defaultUnit,
          known = unitTable.find(({ entry }) => entry.key === usual);

        return known === undefined ? [] : [known.unit];
      }),
    ])
);
