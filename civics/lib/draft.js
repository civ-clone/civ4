"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.draft = exports.canDraft = exports.mostDrafted = exports.draftAngerTurns = void 0;
const civics_1 = require("./civics");
const unitTable_1 = require("../../unit/unitTable");
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const CultureOnTile_1 = require("../../culture/CultureOnTile");
const defines_1 = require("../../tables/defines");
const inDisorder_1 = require("../../city/lib/inDisorder");
const settle_1 = require("../../happiness/lib/settle");
const trained_1 = require("../../promotions/Rules/trained");
const hurry_1 = require("./hurry");
const worldSize_1 = require("../../world/lib/worldSize");
/** For how many turns a city holds each draft against its player. */
const draftAngerTurns = () => (0, hurry_1.turnsHeld)(defines_1.defines.CONSCRIPT_ANGER_DIVISOR);
exports.draftAngerTurns = draftAngerTurns;
const draftees = (entry) => {
    var _a;
    return Math.max(1, Math.floor(((_a = entry === null || entry === void 0 ? void 0 : entry.cost) !== null && _a !== void 0 ? _a : 0) / defines_1.defines.CONSCRIPT_POPULATION_PER_COST));
};
/** Who `city` would make of its people: whoever of those it can train that's likeliest to be called up, as the tables have it. */
const draftable = (city, game) => game.cityBuilds
    .getByCity(city)
    .available()
    .map((buildItem) => (0, unitTable_1.knownUnit)(buildItem.item()))
    .filter((known) => known !== null)
    .reduce((best, { entry, unit }) => {
    var _a;
    return ((_a = entry.conscription) !== null && _a !== void 0 ? _a : 0) > best.worth
        ? { unit, worth: entry.conscription }
        : best;
}, { unit: null, worth: 0 }).unit;
const draftedThisTurn = (city, game) => {
    const strain = game.extension(CityStrain_1.cityStrains).getByCity(city);
    return (strain === null || strain === void 0 ? void 0 : strain.draftedOn()) === game.turn.value() ? strain.draftedThen() : 0;
};
/** How many `player` may draft in a turn: by their civics, and how big the world is. */
const mostDrafted = (player, game) => {
    var _a;
    return Math.floor(((0, civics_1.civicTotal)(player, ({ maxConscript }) => maxConscript, game) *
        (100 + ((_a = (0, worldSize_1.worldSizeOf)(game.landMasses).maxConscriptModifier) !== null && _a !== void 0 ? _a : 0))) /
        100);
};
exports.mostDrafted = mostDrafted;
/** Who `city` can draft now, or nobody: one a turn, in a city that's big enough, and enough its player's own. */
const canDraft = (city, game) => {
    const player = city.player(), most = (0, exports.mostDrafted)(player, game);
    if (most === 0 ||
        draftedThisTurn(city, game) > 0 ||
        (0, inDisorder_1.inDisorder)(city, [], game) ||
        game.cities
            .getByPlayer(player)
            .reduce((total, each) => total + draftedThisTurn(each, game), 0) >= most) {
        return null;
    }
    const felt = game.extension(CultureOnTile_1.cultureOnTiles), total = felt
        .getByTile(city.tile())
        .reduce((sum, entry) => sum + entry.value(), 0), size = game.cityGrowth.getByCity(city).size();
    if (size <= defines_1.defines.CONSCRIPT_MIN_CITY_POPULATION ||
        total <= 0 ||
        Math.floor((felt.valueOf(city.tile(), player) * 100) / total) <
            defines_1.defines.CONSCRIPT_MIN_CULTURE_PERCENT) {
        return null;
    }
    // Last, as it takes the most finding out.
    const unit = draftable(city, game);
    return unit !== null &&
        size >= defines_1.defines.CONSCRIPT_MIN_CITY_POPULATION + draftees((0, unitTable_1.unitEntry)(unit))
        ? unit
        : null;
};
exports.canDraft = canDraft;
/** Some of `city`'s people become a unit, which knows half what one trained there would, and can't move this turn. */
const draft = (city, game) => {
    const UnitType = (0, exports.canDraft)(city, game);
    if (UnitType === null) {
        return null;
    }
    const unit = new UnitType(city, city.player(), city.tile(), game.rules), growth = game.cityGrowth.getByCity(city);
    (0, trained_1.teach)(unit, city, game, (experience) => Math.floor(experience / 2));
    unit.moves().set(0);
    unit.setActive(false);
    game
        .extension(CityStrain_1.cityStrains)
        .forCity(city)
        .draft(game.turn.value(), (0, exports.draftAngerTurns)());
    for (let taken = 0; taken < draftees((0, unitTable_1.unitEntry)(unit)); taken++) {
        growth.shrink(unit);
    }
    (0, settle_1.settle)(city, game);
    game.engine.emit('city:drafted', city, unit);
    return unit;
};
exports.draft = draft;
exports.default = exports.draft;
//# sourceMappingURL=draft.js.map