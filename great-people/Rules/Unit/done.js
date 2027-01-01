"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPersonBorn_1 = require("@civ-clone/core-great-person/Rules/GreatPersonBorn");
const GreatPersonHurried_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurried");
const GreatPersonJoined_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoined");
const GreatPersonTraded_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonTraded");
const GreatWorkCreated_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatWorkCreated");
const CityTemper_1 = require("../../../culture/CityTemper");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
const defines_1 = require("../../../tables/defines");
const hurry_1 = require("../../../civics/lib/hurry");
const redraw_1 = require("../../../culture/lib/redraw");
const sendHome_1 = require("../../../culture/lib/sendHome");
const settle_1 = require("../../../happiness/lib/settle");
const borders_1 = require("../../../culture/lib/borders");
const unitTable_1 = require("../../../unit/unitTable");
/** What comes of what a great person did, and word of it. */
const getRules = (game) => [
    new GreatPersonBorn_1.default('civ4-great-people:great-person/born', new Effect_1.default((unit, city) => {
        game.engine.emit('great-people:born', unit, city);
    })),
    new GreatPersonHurried_1.default('civ4-great-people:great-person/hurried', new Effect_1.default((unit, city, shields) => {
        (0, hurry_1.noteProgress)(game.cityBuilds.getByCity(city), game);
        game.engine.emit('great-people:hurried', unit.player(), city, shields);
    })),
    new GreatPersonJoined_1.default('civ4-great-people:great-person/joined', new Effect_1.default((unit, city) => {
        (0, settle_1.settle)(city, game);
        game.engine.emit('great-people:joined', unit, city);
    })),
    new GreatPersonTraded_1.default('civ4-great-people:great-person/traded', new Effect_1.default((unit, city, gold) => {
        game.engine.emit('great-people:traded', unit.player(), city, gold);
    })),
    // All at once what many turns of it would be, in the city and about it.
    new GreatWorkCreated_1.default('civ4-great-people:great-work/created', new Effect_1.default((unit, city) => {
        var _a, _b;
        const turns = defines_1.defines.GREAT_WORKS_CULTURE_TURNS, rate = ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.greatWorkCulture) !== null && _b !== void 0 ? _b : 0) / turns, store = game.extension(CultureStore_1.cultureStores).forCity(city);
        game.extension(CityTemper_1.cityTempers).forCity(city).setUnrest(0);
        for (let turn = 0; turn < turns; turn++) {
            store.add(rate);
            // The land has only what it has of every turn, and none of what the city makes.
            (0, borders_1.spreadCulture)(city, 0, game);
        }
        (0, redraw_1.redraw)(game);
        (0, sendHome_1.sendHome)(game);
        (0, settle_1.settle)(city, game);
        game.engine.emit('great-people:great-work-created', unit.player(), city);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=done.js.map