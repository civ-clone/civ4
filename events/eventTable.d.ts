import { EventEntry } from '../tables/events';
import { EventTriggerEntry } from '../tables/eventTriggers';
export declare const choiceCalled: (key: string) => EventEntry;
export declare const eventCalled: (key: string) => EventTriggerEntry;
/**
 * The events that there are here, in the tables' order: those the tables say all about, which come up by themselves or of
 *  what was done about one that did. The rest, quests among them, each have something of their own that the original has
 *  in code, and aren't here yet.
 */
export declare const eventTable: EventTriggerEntry[];
export default eventTable;
