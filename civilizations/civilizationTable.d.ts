import { CivilizationEntry } from '../tables/civilizations';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { KnownLeader } from './leaderTable';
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
/** Every civilization somebody can play, in the table's order. */
export declare const civilizationTable: KnownCivilization[];
/** What the rules know of `player`'s civilization, or nothing for one they haven't been told of. */
export declare const civilizationOf: (
  player: Player
) => CivilizationTraits | null;
/** Tells the rules of civilizations from elsewhere: what each knows from the start, and the units and buildings it has of its own. */
export declare const addCivilizations: (
  known: [civilization: typeof Civilization, traits: CivilizationTraits][]
) => void;
export default civilizationTable;
