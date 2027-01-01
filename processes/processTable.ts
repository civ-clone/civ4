import * as Processes from './Processes';
import { ProcessEntry, processes } from '../tables/processes';
import { Capitalization } from '@civ-clone/base-city-improvement-capitalization/Capitalization';
import Advance from '@civ-clone/core-science/Advance';
import { advanceOf } from '../science/advanceTable';

const classes: { [key: string]: typeof Capitalization } = {
  Culture: Processes.CultureProcess,
  Research: Processes.ResearchProcess,
  Wealth: Processes.Wealth,
};

export type KnownProcess = {
  advance: typeof Advance;
  entry: ProcessEntry;
  process: typeof Capitalization;
};

/** Each process, with the advance it needs. */
export const processTable: KnownProcess[] = processes.map((entry) => ({
  advance: advanceOf(entry.techPrereq),
  entry,
  process: classes[entry.key],
}));

/** What `item` is, if it's a process. */
export const knownProcess = (item: unknown): KnownProcess | null =>
  processTable.find(({ process }) => (process as unknown) === item) ?? null;
