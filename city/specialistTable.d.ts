import { SpecialistEntry } from '../tables/specialists';
import Specialist from '@civ-clone/core-city/Specialist';
/** A kind of specialist, with what the table says of it. */
export interface KnownSpecialist {
  specialist: typeof Specialist;
  entry: SpecialistEntry;
}
/** Everything a citizen can be made, in the order the game lists them. Those who settle, and never were citizens, aren't among them yet. */
export declare const specialistTable: KnownSpecialist[];
export default specialistTable;
