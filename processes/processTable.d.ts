import { ProcessEntry } from '../tables/processes';
import { Capitalization } from '@civ-clone/base-city-improvement-capitalization/Capitalization';
import Advance from '@civ-clone/core-science/Advance';
export type KnownProcess = {
  advance: typeof Advance;
  entry: ProcessEntry;
  process: typeof Capitalization;
};
/** Each process, with the advance it needs. */
export declare const processTable: KnownProcess[];
/** What `item` is, if it's a process. */
export declare const knownProcess: (item: unknown) => KnownProcess | null;
