import { improvementTable, routeTable } from './improvementTable';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import { advanceOf } from '../science/advanceTable';

/** The advance that each improvement and road a player can build needs. A rule each, made by `Rules/TileImprovement/available`. */
export const availableRequirements: Requirement[] = [
  ...improvementTable,
  ...routeTable,
].flatMap(({ build, improvement }) =>
  build?.prereqTech === undefined
    ? []
    : [
        new Requirement({
          id: `civ4-improvements:tile-improvement/available/${build.key}`,
          subject: improvement,
          relation: 'requires',
          targets: [advanceOf(build.prereqTech)],
        }),
      ]
);

export default availableRequirements;
