"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAbout = exports.toldOf = exports.mayHappen = void 0;
const Chronicle_1 = require("../Chronicle");
const Happening_1 = require("../Happening");
const scene_1 = require("./scene");
const eventTable_1 = require("../eventTable");
const choices_1 = require("./choices");
const voting_1 = require("@civ-clone/base-council/voting");
const worth_1 = require("./worth");
const eventTable_2 = require("../eventTable");
const carryOut_1 = require("./carryOut");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const era_1 = require("../../science/lib/era");
const eras_1 = require("../../tables/eras");
const isComputer_1 = require("../../diplomacy/lib/isComputer");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** How many turns somebody has to say what they'd do before it's done for them. */
const PATIENCE = 2;
/** Which events this game has: each only so often, so that no two games have quite the same. */
const isInGame = (key, game) => {
    const registry = game.extension(Chronicle_1.chronicles);
    let left = registry.getByPlayer(null);
    if (left === null) {
        left = new Chronicle_1.default(null, eventTable_1.eventTable
            .filter(({ percentGamesActive = 100 }) => Math.floor(game.rng() * 100) >= percentGamesActive)
            .map((event) => event.key));
        registry.register(left);
    }
    return !left.has(key);
};
/** `event` has come up for `player`, and for everybody if the world has room for only one. */
const note = (event, player, game) => {
    const registry = game.extension(Chronicle_1.chronicles);
    if (!event.recurring) {
        (event.global
            ? (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
            : [player]).forEach((each) => registry.forPlayer(each).note(event.key));
    }
};
const settleBy = (key, happening, game, isAsked = false) => {
    game.extension(Happening_1.happenings).unregister(happening);
    if (key !== null) {
        (0, carryOut_1.choose)(key, happening, game, isAsked);
    }
};
/** Something has happened: a computer player does what they will at once, as does anybody with only one thing to do. */
const happen = (happening, game) => {
    var _a;
    const choices = (0, choices_1.choicesFor)(happening, game);
    game.engine.emit('event:happened', happening);
    if ((0, isComputer_1.isComputer)(happening.player(), game) || choices.length < 2) {
        settleBy(choices.length < 2
            ? (_a = choices[0]) !== null && _a !== void 0 ? _a : null
            : (0, worth_1.bestOf)(choices, happening, game), happening, game);
        return;
    }
    if (!game.extension(Happening_1.happenings).entries().includes(happening)) {
        game.extension(Happening_1.happenings).register(happening);
    }
};
/** What goes on happening to `player` from before, and what they've left too long. */
const goOn = (player, game) => game
    .extension(Happening_1.happenings)
    .getByPlayer(player)
    .forEach((happening) => {
    const event = (0, eventTable_1.eventCalled)(happening.event()), turns = game.turn.value() - happening.turn();
    if (turns < 0) {
        return;
    }
    if (event.prereqEvents !== undefined && turns === 0) {
        // Whatever came of it before, it only goes on where there's still cause.
        if ((0, scene_1.mayGoOn)(player, event, happening.city(), game)) {
            happen(happening, game);
        }
        else {
            game.extension(Happening_1.happenings).unregister(happening);
        }
    }
    else if ((0, isComputer_1.isComputer)(player, game) || turns > PATIENCE) {
        settleBy((0, worth_1.bestOf)((0, choices_1.choicesFor)(happening, game), happening, game), happening, game);
    }
});
/** Something may happen to `player`, as their turn comes: seldom at first, and then more often. */
const mayHappen = (player, game) => {
    var _a;
    if (!(0, civilizations_1.civilizations)(game.players.entries(), game.rules).includes(player)) {
        return;
    }
    goOn(player, game);
    if (game.cities.getByPlayer(player).length === 0) {
        return;
    }
    const now = (0, era_1.eraOf)(game.playerResearch.getByPlayer(player)), era = eras_1.eras.find(({ key }) => key === now);
    if (game.turn.value() - 1 < defines_1.defines.FIRST_EVENT_DELAY_TURNS ||
        Math.floor(game.rng() * defines_1.defines.EVENT_PROBABILITY_ROLL_SIDES) >=
            ((_a = era === null || era === void 0 ? void 0 : era.eventChancePerTurn) !== null && _a !== void 0 ? _a : 0)) {
        return;
    }
    const fired = game.extension(Chronicle_1.chronicles).getByPlayer(player), possible = eventTable_1.eventTable
        .filter(({ key }) => isInGame(key, game) && !(fired === null || fired === void 0 ? void 0 : fired.has(key)))
        .flatMap((event) => {
        const chance = (0, scene_1.chanceOf)(player, event, game), scene = chance > 0 ? (0, scene_1.sceneFor)(player, event, game) : null, happening = scene === null
            ? null
            : new Happening_1.default(event.key, player, game.turn.value(), scene);
        return happening === null || (0, choices_1.choicesFor)(happening, game).length === 0
            ? []
            : [{ chance, happening }];
    });
    let roll = Math.floor(game.rng() * possible.reduce((total, { chance }) => total + chance, 0));
    const come = possible.find(({ chance }) => (roll -= chance) < 0);
    if (come !== undefined) {
        note((0, eventTable_1.eventCalled)(come.happening.event()), player, game);
        happen(come.happening, game);
    }
};
exports.mayHappen = mayHappen;
/** What `happening` is, in plain words, for whoever's asked about it. */
const toldOf = (happening, game) => {
    var _a, _b, _c, _d;
    const event = (0, eventTable_1.eventCalled)(happening.event()), open = (0, choices_1.choicesFor)(happening, game), other = happening.other(), unit = happening.unit();
    return {
        building: happening.building(),
        city: (_b = (_a = happening.city()) === null || _a === void 0 ? void 0 : _a.name()) !== null && _b !== void 0 ? _b : null,
        // All there is to do, with what can't be done now.
        choices: event.events.map((key) => {
            const gold = (0, choices_1.goldOf)((0, eventTable_2.choiceCalled)(key), happening, game);
            return { gold, isOpen: open.includes(key), key };
        }),
        event: event.key,
        other: other === null ? null : (0, DataObject_1.typeNameOf)(other.civilization().sourceClass()),
        otherCity: (_d = (_c = happening.otherCity()) === null || _c === void 0 ? void 0 : _c.name()) !== null && _d !== void 0 ? _d : null,
        religion: happening.religion(),
        unit: unit === null ? null : (0, DataObject_1.typeNameOf)(unit.sourceClass()),
    };
};
exports.toldOf = toldOf;
/** Asks `player`, a person, what to do about each thing that has happened. Nothing here waits for an answer. */
const askAbout = async (player, game) => {
    var _a;
    for (const happening of game.extension(Happening_1.happenings).getByPlayer(player)) {
        const isWaiting = () => game.extension(Happening_1.happenings).entries().includes(happening);
        // What they choose may have gone by the time they do, so they're asked again, if only once.
        for (let asks = 0; asks < 2 && isWaiting(); asks++) {
            if (happening.turn() > game.turn.value()) {
                break;
            }
            const choices = (0, choices_1.choicesFor)(happening, game), key = choices.length < 2
                ? (_a = choices[0]) !== null && _a !== void 0 ? _a : null
                : await (0, voting_1.ask)(happening, player, 'event.choose', choices, (0, exports.toldOf)(happening, game), game);
            // Being asked already, or it was settled meanwhile.
            if (key === undefined || !isWaiting()) {
                break;
            }
            const open = (0, choices_1.choicesFor)(happening, game);
            if (key === null || open.includes(key)) {
                settleBy(key, happening, game, choices.length > 1);
            }
            else if (asks > 0) {
                settleBy((0, worth_1.bestOf)(open, happening, game), happening, game);
            }
        }
    }
};
exports.askAbout = askAbout;
//# sourceMappingURL=happen.js.map