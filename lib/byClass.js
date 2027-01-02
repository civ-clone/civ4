"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.byClass = void 0;
/**
 * Finds the one of `entries` a thing belongs to, by its class or one that extends it, or by the class itself. Nothing
 *  in a table moves, so it's only looked for once for each class: these are asked for thousands of times a turn.
 */
const byClass = (entries, classOf) => {
    const ofClass = new Map(), ofThing = new Map();
    entries.forEach((entry) => {
        if (!ofClass.has(classOf(entry))) {
            ofClass.set(classOf(entry), entry);
        }
    });
    return (thing) => {
        var _a, _b;
        if (typeof thing === 'function') {
            return (_a = ofClass.get(thing)) !== null && _a !== void 0 ? _a : null;
        }
        let found = ofThing.get(thing.constructor);
        if (found === undefined) {
            found = (_b = entries.find((entry) => thing instanceof classOf(entry))) !== null && _b !== void 0 ? _b : null;
            ofThing.set(thing.constructor, found);
        }
        return found;
    };
};
exports.byClass = byClass;
exports.default = exports.byClass;
//# sourceMappingURL=byClass.js.map