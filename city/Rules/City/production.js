"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.produce = void 0;
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const modifiers_1 = require("../../lib/modifiers");
const BuildOverflow_1 = require("@civ-clone/core-city-build/Rules/BuildOverflow");
const BulidingCancelled_1 = require("@civ-clone/core-city-build/Rules/BulidingCancelled");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const ProductionChanged_1 = require("@civ-clone/core-city-build/Rules/ProductionChanged");
const CityWorks_1 = require("../../CityWorks");
const buildingTable_1 = require("../../../buildings/buildingTable");
const inDisorder_1 = require("../../lib/inDisorder");
const itemOf = (cityBuild) => { var _a, _b; return ((_b = (_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item()) !== null && _b !== void 0 ? _b : null); };
/** What a city makes in a turn of its own, by what it's building: all that can be left over of something cheaper than that. */
const madeThisTurn = new WeakMap();
/** What a turn's production does, in Civilization IV: it goes into what the city is building, or is kept for the next thing. */
const produce = (game) => (production, city, yields) => {
    var _a, _b, _c, _d;
    if ((0, inDisorder_1.inDisorder)(city, yields, game)) {
        return;
    }
    const cityBuild = game.cityBuilds.getByCity(city), item = itemOf(cityBuild), works = game.extension(CityWorks_1.cityWorks), made = production.value(), percent = (0, modifiers_1.percentOf)((0, modifiers_1.productionModifiers)(city, item, game));
    // What nobody's told what to do with is lost, but for what was over before, and the first turn's after the city was
    //  beaten to what it was building, as nobody has had the chance to say.
    if (item === null) {
        if (((_a = cityBuild.cleared()) === null || _a === void 0 ? void 0 : _a.reason) === 'unavailable' &&
            !((_b = works.getByCity(city)) === null || _b === void 0 ? void 0 : _b.idle())) {
            const has = works.forCity(city);
            has.takeSpare();
            has.addSpare(Math.floor((made * 100) / Math.max(1, percent)));
            has.setIdle(true);
        }
        return;
    }
    // It has gone elsewhere already, but something else may be waiting its turn.
    if ((0, capitalizationRules_1.isCapitalization)(item)) {
        cityBuild.check();
        return;
    }
    const spare = (_d = (_c = works.getByCity(city)) === null || _c === void 0 ? void 0 : _c.takeSpare()) !== null && _d !== void 0 ? _d : 0;
    madeThisTurn.set(cityBuild, made - Math.floor((spare * percent) / 100));
    cityBuild.add(production);
    works.forCity(city).setBegun(item, cityBuild.progress().value());
    works.forCity(city).setIdle(false);
    cityBuild.check();
};
exports.produce = produce;
const getRules = (game) => {
    const works = () => game.extension(CityWorks_1.cityWorks), 
    // What a city moves on to by itself, for which nothing asks `ProductionChanged`.
    resume = (cityBuild) => {
        var _a, _b;
        const item = itemOf(cityBuild), begun = item === null
            ? 0
            : (_b = (_a = works().getByCity(cityBuild.city())) === null || _a === void 0 ? void 0 : _a.begun(item)) !== null && _b !== void 0 ? _b : 0;
        if (item !== null && begun !== cityBuild.progress().value()) {
            cityBuild.progress().set(begun);
        }
    }, drop = (city) => {
        const has = works().getByCity(city);
        if (has !== null) {
            works().unregister(has);
        }
    };
    return [
        // What's over goes in with the next turn's, whatever that is, less what the city added to it for this: no more than
        //  this cost, or a whole turn's.
        new BuildOverflow_1.default('civ4-city:city/build-overflow/keep', new Effect_1.default((cityBuild, built, progress, cost) => {
            var _a, _b;
            const city = cityBuild.city(), item = built, over = Math.min(Math.max(cost, (_a = madeThisTurn.get(cityBuild)) !== null && _a !== void 0 ? _a : 0), progress - cost), kept = Math.floor((over * 100) /
                Math.max(1, (0, modifiers_1.percentOf)((0, modifiers_1.productionModifiers)(city, item, game))));
            (_b = works().getByCity(city)) === null || _b === void 0 ? void 0 : _b.forget(item);
            if (kept > 0) {
                works().forCity(city).addSpare(kept);
            }
            return 0;
        })),
        // Each thing is kept as far as the city had got with it.
        new ProductionChanged_1.default('civ4-city:city/production-changed/resume', new Effect_1.default((cityBuild, from, to, progress) => {
            var _a, _b;
            return from === to
                ? progress
                : (_b = (_a = works()
                    .getByCity(cityBuild.city())) === null || _a === void 0 ? void 0 : _a.begun(to)) !== null && _b !== void 0 ? _b : 0;
        })),
        new BulidingComplete_1.default('civ4-city:city/building-complete/resume', new Priorities_1.Low(), new Effect_1.default(resume)),
        // Nobody goes back to what there can be no more of, even should it be lost.
        new BulidingComplete_1.default('civ4-city:city/building-complete/forget-limited', new Effect_1.default((cityBuild, built) => {
            var _a, _b;
            const item = built
                .constructor, limit = (_b = (_a = (0, buildingTable_1.knownBuilding)(item)) === null || _a === void 0 ? void 0 : _a.limit) !== null && _b !== void 0 ? _b : null;
            if (limit !== null) {
                (limit === 'nation'
                    ? game.cities.getByPlayer(cityBuild.city().player())
                    : game.cities.entries()).forEach((city) => { var _a; return (_a = works().getByCity(city)) === null || _a === void 0 ? void 0 : _a.forget(item); });
            }
        })),
        new BulidingCancelled_1.default('civ4-city:city/building-cancelled/resume', new Priorities_1.Low(), new Effect_1.default(resume)),
        new Captured_1.default('civ4-city:city/captured/drop-works', new Effect_1.default((city) => drop(city))),
        new Destroyed_1.default('civ4-city:city/destroyed/drop-works', new Effect_1.default((city) => drop(city))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=production.js.map