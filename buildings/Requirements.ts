import { Requirement, Target } from '@civ-clone/core-requirement/Requirement';
import { buildingTable, usualOf } from './buildingTable';
import { advanceOf } from '../science/advanceTable';

/**
 * What each building needs of the city that builds it, and what it's built until. A rule each, made by
 *  `base-city-lifecycle`'s `deriveBuildRules`. Another civilization's version of a building needed does as well, as it's
 *  a kind of it.
 */
export const buildRequirements: Requirement[] = buildingTable.flatMap(
  ({ building, entry }) => {
    const requirement = (
        name: string,
        relation: 'requires' | 'obsoletedBy',
        targets: Target[],
        range: Requirement['range']
      ): Requirement[] =>
        targets.length === 0
          ? []
          : [
              new Requirement({
                id: `civ4-buildings:city/build/${name}/${building.name}`,
                subject: building,
                relation,
                targets,
                range,
              }),
            ],
      advances = [entry.prereqTech, ...(entry.techTypes ?? [])].filter(
        (key): key is string => key !== undefined
      );

    return [
      ...requirement(
        'requires-advances',
        'requires',
        advances.map(advanceOf),
        'player'
      ),
      ...requirement(
        'requires-buildings',
        'requires',
        Object.keys(entry.buildingClassNeededs ?? {}).map(
          (key) => usualOf(key).building
        ),
        'city'
      ),
      ...requirement(
        'obsolete',
        'obsoletedBy',
        entry.obsoleteTech === undefined ? [] : [advanceOf(entry.obsoleteTech)],
        'player'
      ),
    ];
  }
);

export default buildRequirements;
