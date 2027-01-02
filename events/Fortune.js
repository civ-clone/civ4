"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildingFortunes = exports.BUILDING = exports.YIELD = exports.SPECIALIST = exports.PROMOTION = exports.REVEALED = exports.FREE_UNITS = exports.SPACE = exports.HELD_UNTIL = exports.INFLATION = exports.HAPPY_TURNS = exports.HEALTH = exports.HAPPY = exports.fortunesOf = exports.fortuneOf = exports.fortunes = exports.FortuneRegistry = exports.Fortune = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** What events have left somebody, or somewhere, with for good or for a while: how much of each thing, by its name. */
class Fortune extends DataObject_1.DataObject {
    constructor(of) {
        super();
        this._marks = {};
        this._of = of;
        this.addKey('marks', 'of');
    }
    marks() {
        return { ...this._marks };
    }
    /** What they have of those whose names begin with `prefix`, by the rest of each name. */
    marksOf(prefix) {
        return Object.entries(this._marks)
            .filter(([name]) => name.startsWith(prefix))
            .map(([name, amount]) => [name.slice(prefix.length), amount]);
    }
    of() {
        return this._of;
    }
    amount(name) {
        var _a;
        return (_a = this._marks[name]) !== null && _a !== void 0 ? _a : 0;
    }
    /** `amount` of it from now on, and none at all where that's nothing. */
    set(name, amount) {
        const { [name]: _, ...others } = this._marks;
        this._marks = amount === 0 ? others : { ...others, [name]: amount };
    }
    isEmpty() {
        return Object.keys(this._marks).length === 0;
    }
}
exports.Fortune = Fortune;
class FortuneRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Fortune);
        this._bySubject = this.index((fortune) => fortune.of());
    }
    getBySubject(of) {
        var _a;
        return (_a = this._bySubject.get(of)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** As much more of `name` for `of`, kept only while there's something to keep. */
    add(of, name, amount) {
        const existing = this.getBySubject(of), fortune = existing !== null && existing !== void 0 ? existing : new Fortune(of);
        fortune.set(name, fortune.amount(name) + amount);
        if (existing === null && !fortune.isEmpty()) {
            this.register(fortune);
        }
        else if (existing !== null && fortune.isEmpty()) {
            this.unregister(fortune);
        }
    }
    /** What's gone, or somebody else's now, has nothing of it left. */
    forget(of) {
        const fortune = this.getBySubject(of);
        if (fortune !== null) {
            this.unregister(fortune);
        }
    }
}
exports.FortuneRegistry = FortuneRegistry;
/** Saved with the game. */
exports.fortunes = (0, Extension_1.defineExtension)('civ4-events:fortunes', {
    create: () => new FortuneRegistry(),
    disposition: 'state',
});
/** How much of `name` events have left `of` with. */
const fortuneOf = (of, name, game) => { var _a, _b; return (_b = (_a = game.extension(exports.fortunes).getBySubject(of)) === null || _a === void 0 ? void 0 : _a.amount(name)) !== null && _b !== void 0 ? _b : 0; };
exports.fortuneOf = fortuneOf;
/** The same of every name that begins with `prefix`. */
const fortunesOf = (of, prefix, game) => { var _a, _b; return (_b = (_a = game.extension(exports.fortunes).getBySubject(of)) === null || _a === void 0 ? void 0 : _a.marksOf(prefix)) !== null && _b !== void 0 ? _b : []; };
exports.fortunesOf = fortunesOf;
// What each is called.
exports.HAPPY = 'happy', exports.HEALTH = 'health', 
/** For how many turns yet somebody's people are a little happier. */
exports.HAPPY_TURNS = 'happy-turns', 
/** The percentage more or less that everything goes up by. */
exports.INFLATION = 'inflation', 
/** The turn until which a unit can't move. */
exports.HELD_UNTIL = 'held-until', exports.SPACE = 'space', exports.FREE_UNITS = 'free-units', 
/** And what these begin with: a resource they can see, whoever they've made better at fighting and how, and so on. */
exports.REVEALED = 'revealed:', exports.PROMOTION = 'promotion:', exports.SPECIALIST = 'specialist:', exports.YIELD = 'yield:', exports.BUILDING = 'building:';
/** What events have a class of building do besides, as the tables name it: a yield, happiness or health. */
const buildingFortunes = (of, kind, game) => (0, exports.fortunesOf)(of, `${exports.BUILDING}${kind}:`, game);
exports.buildingFortunes = buildingFortunes;
exports.default = Fortune;
//# sourceMappingURL=Fortune.js.map