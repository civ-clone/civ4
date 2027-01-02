import { knownAdvance } from '../science/advanceTable';
import { ApolloProgramme } from './Projects';
import Part from '@civ-clone/core-spaceship/Part';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import { advanceOf } from '../science/advanceTable';
import { partTable, projectTable } from './projectTable';

const costOf = (key: string): number =>
  knownAdvance(advanceOf(key))!.entry.cost;

/**
 * The advance each needs, as the entries `deriveBuildRules` makes rules from. The parts that can be had soonest first, as
 *  computer players go for space once they could learn the first's.
 */
export const buildRequirements: Requirement[] = [
  ...projectTable,
  ...[...partTable].sort(
    (a, b) => costOf(a.entry.techPrereq) - costOf(b.entry.techPrereq)
  ),
].map(
  ({ entry, item }) =>
    new Requirement({
      id: `civ4-projects:city/build/requires-advance/${item.name}`,
      subject: item,
      relation: 'requires',
      targets: [advanceOf(entry.techPrereq)],
      range: 'player',
    })
);

/** What `Rules/City/build` says of every part, for the Civilopedia and for computer players. */
export const describedRequirements: Requirement[] = [
  new Requirement({
    id: 'civ4-projects:city/build/programme',
    subject: Part,
    relation: 'requires',
    targets: [ApolloProgramme],
    range: 'player',
  }),
];

export default buildRequirements;
