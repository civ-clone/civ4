import * as Civilizations from './Civilizations';
import { CivilizationEntry, civilizations } from '../tables/civilizations';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { KnownLeader, leaderTable } from './leaderTable';
import Player from '@civ-clone/core-player/Player';

/** What the rules need to know of a civilization: all but a name and a key are left out where there's none. */
export type CivilizationTraits = Pick<
  CivilizationEntry,
  'buildings' | 'freeTechs' | 'noBuildings' | 'noUnits' | 'units'
>;

export interface KnownCivilization {
  civilization: typeof Civilization;
  entry: CivilizationEntry;
  leaders: KnownLeader[];
}

// The class of each civilization, where it isn't named as the table's is less its "Empire".
const named: { [key: string]: string } = {
    America: 'American',
    IncanEmpire: 'Inca',
    MalineseEmpire: 'Malian',
    MayaEmpire: 'Mayan',
    MongolianEmpire: 'Mongol',
    NativeAmericanEmpire: 'Sioux',
  },
  // Nobody's: what's left of a civilization that's split from another.
  unplayed = ['BarbarianState', 'MinorNation'];

/** Every civilization somebody can play, in the table's order. */
export const civilizationTable: KnownCivilization[] = civilizations
  .filter(({ key }) => !unplayed.includes(key))
  .map((entry) => ({
    civilization: (
      Civilizations as unknown as { [name: string]: typeof Civilization }
    )[named[entry.key] ?? entry.key.replace(/Empire$/, '')],
    entry,
    leaders: leaderTable.filter(
      (known) => entry.leaders[known.entry!.key] !== undefined
    ),
  }));

const byClass = new Map<Function, CivilizationTraits>([
  ...civilizationTable.map(
    ({ civilization, entry }): [Function, CivilizationTraits] => [
      civilization,
      entry,
    ]
  ),
  [Barbarian, civilizations.find(({ key }) => key === 'BarbarianState')!],
]);

/** What the rules know of `player`'s civilization, or nothing for one they haven't been told of. */
export const civilizationOf = (player: Player): CivilizationTraits | null =>
  byClass.get(player.civilization()?.constructor) ?? null;

/** Tells the rules of civilizations from elsewhere: what each knows from the start, and the units and buildings it has of its own. */
export const addCivilizations = (
  known: [civilization: typeof Civilization, traits: CivilizationTraits][]
): void =>
  known.forEach(([civilization, traits]): void => {
    byClass.set(civilization, traits);
  });

export default civilizationTable;
