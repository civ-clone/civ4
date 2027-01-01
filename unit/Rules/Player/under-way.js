"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const CityWorks_1 = require("../../../city/CityWorks");
const unitTable_1 = require("../../unitTable");
const training_1 = require("../../lib/training");
/** What a city's people were at when something better, or nothing at all, came of it. */
const getRules = (game) => {
    const betterThan = (cityBuild, Item) => {
        const known = Object.prototype.isPrototypeOf.call(Unit_1.default, Item)
            ? (0, unitTable_1.knownUnit)(Item)
            : null, better = known === null ? null : (0, training_1.outdoneBy)(known, cityBuild.city(), game);
        return better === null ? null : better.unit;
    }, 
    /** Puts what there is now in the place of each kind of unit it has outdone, as far on as that was. */
    bringUpToDate = (cityBuild) => {
        var _a;
        const building = (_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item(), queue = [...cityBuild.queued()], works = game.extension(CityWorks_1.cityWorks).getByCity(cityBuild.city());
        new Set([...(building ? [building] : []), ...queue]).forEach((Item) => {
            var _a;
            const Better = betterThan(cityBuild, Item);
            if (Better === null || !cityBuild.getAvailable(Better)) {
                return;
            }
            const begun = (_a = works === null || works === void 0 ? void 0 : works.begun(Item)) !== null && _a !== void 0 ? _a : 0;
            works === null || works === void 0 ? void 0 : works.forget(Item);
            if (begun > 0) {
                works === null || works === void 0 ? void 0 : works.setBegun(Better, begun);
            }
            queue.forEach((Queued, index) => {
                if (Queued === Item) {
                    cityBuild.dequeue(index);
                    cityBuild.enqueue(Better, index);
                }
            });
            if (Item === building) {
                cityBuild.build(Better);
            }
        });
    };
    return [
        new TurnStart_1.default('civ4-unit:player/turn-start/under-way', new Priority_1.default(960), // Before its cities make anything.
        new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
            const cityBuild = game.cityBuilds.getByCity(city);
            bringUpToDate(cityBuild);
            cityBuild.revalidate();
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=under-way.js.map