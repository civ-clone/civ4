"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventTable = exports.eventCalled = exports.choiceCalled = void 0;
const events_1 = require("../tables/events");
const eventTriggers_1 = require("../tables/eventTriggers");
// What the tables call a trigger is something that happens, and its events are what may be done about it: here those are an
//  event, and its choices.
const choicesByKey = new Map(events_1.events.map((entry) => [entry.key, entry])), eventsByKey = new Map(eventTriggers_1.eventTriggers.map((entry) => [entry.key, entry]));
const choiceCalled = (key) => choicesByKey.get(key);
exports.choiceCalled = choiceCalled;
const eventCalled = (key) => eventsByKey.get(key);
exports.eventCalled = eventCalled;
/** What may be done about `event`, and all that may come of it. */
const allOf = ({ events: keys }) => {
    var _a;
    const all = new Set(keys);
    for (const key of all) {
        Object.keys((_a = (0, exports.choiceCalled)(key).additionalEvents) !== null && _a !== void 0 ? _a : {}).forEach((next) => all.add(next));
    }
    return [...all].map(exports.choiceCalled);
};
const asksItsOwn = (entry) => Object.keys(entry).some((field) => /^own[CE]/.test(field));
/**
 * The events that there are here, in the tables' order: those the tables say all about, which come up by themselves or of
 *  what was done about one that did. The rest, quests among them, each have something of their own that the original has
 *  in code, and aren't here yet.
 */
exports.eventTable = eventTriggers_1.eventTriggers.filter((event) => {
    var _a;
    return !asksItsOwn(event) &&
        (((_a = event.weight) !== null && _a !== void 0 ? _a : 0) > 0 || event.prereqEvents !== undefined) &&
        allOf(event).every((choice) => !asksItsOwn(choice) && !choice.quest);
});
exports.default = exports.eventTable;
//# sourceMappingURL=eventTable.js.map