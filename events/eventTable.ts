import { EventEntry, events } from '../tables/events';
import { EventTriggerEntry, eventTriggers } from '../tables/eventTriggers';

// What the tables call a trigger is something that happens, and its events are what may be done about it: here those are an
//  event, and its choices.

const choicesByKey = new Map(events.map((entry) => [entry.key, entry])),
  eventsByKey = new Map(eventTriggers.map((entry) => [entry.key, entry]));

export const choiceCalled = (key: string): EventEntry => choicesByKey.get(key)!;

export const eventCalled = (key: string): EventTriggerEntry =>
  eventsByKey.get(key)!;

/** What may be done about `event`, and all that may come of it. */
const allOf = ({ events: keys }: EventTriggerEntry): EventEntry[] => {
  const all = new Set(keys);

  for (const key of all) {
    Object.keys(choiceCalled(key).additionalEvents ?? {}).forEach((next) =>
      all.add(next)
    );
  }

  return [...all].map(choiceCalled);
};

const asksItsOwn = (entry: EventTriggerEntry | EventEntry): boolean =>
  Object.keys(entry).some((field) => /^own[CE]/.test(field));

/**
 * The events that there are here, in the tables' order: those the tables say all about, which come up by themselves or of
 *  what was done about one that did. The rest, quests among them, each have something of their own that the original has
 *  in code, and aren't here yet.
 */
export const eventTable: EventTriggerEntry[] = eventTriggers.filter(
  (event) =>
    !asksItsOwn(event) &&
    ((event.weight ?? 0) > 0 || event.prereqEvents !== undefined) &&
    allOf(event).every((choice) => !asksItsOwn(choice) && !choice.quest)
);

export default eventTable;
