"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warAnger = exports.wearyOf = void 0;
const enemies_1 = require("../../diplomacy/lib/enemies");
const civics_1 = require("../../civics/lib/civics");
const defines_1 = require("../../tables/defines");
const era_1 = require("../../science/lib/era");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const WarWeariness_1 = require("../WarWeariness");
const buildings_1 = require("../../buildings/lib/buildings");
const worldSize_1 = require("../../world/lib/worldSize");
const changed = (amount, percent) => Math.floor((amount * Math.max(0, 100 + percent)) / 100);
/** How many of `player`'s people, in thousandths of them, their wars make unhappy, before what calms a city. */
const wearyOf = (player, game) => {
    const wars = game
        .extension(WarWeariness_1.warWeariness)
        .getByPlayer(player)
        .filter((war) => war.points() > 0 && (0, enemies_1.areEnemies)(player, war.rival(), game));
    if (wars.length === 0 || (0, isBarbarian_1.default)(player)) {
        return 0;
    }
    const tired = changed(wars.reduce((total, war) => total +
        Math.floor(changed(war.points(), 
        // What a rival has built to make a war with them the harder to bear.
        (0, buildings_1.workingFor)(war.rival(), game).reduce((sum, { entry }) => { var _a; return sum + ((_a = entry.enemyWarWearinessModifier) !== null && _a !== void 0 ? _a : 0); }, 0)) / 100), 0) * defines_1.defines.BASE_WAR_WEARINESS_MULTIPLIER, (0, worldSize_1.worldSizeOf)(game.landMasses).warWearinessModifier);
    if ((0, isHuman_1.isHuman)(player, game.clients)) {
        return tired;
    }
    const { aiPerEraModifier, aiWarWearinessPercent } = (0, level_1.levelNumbers)(game.difficulty);
    return changed(Math.floor((tired * aiWarWearinessPercent) / 100), (aiPerEraModifier !== null && aiPerEraModifier !== void 0 ? aiPerEraModifier : 0) * (0, era_1.eraIndex)(game.playerResearch.getByPlayer(player)));
};
exports.wearyOf = wearyOf;
/** How many of `city`'s people, in thousandths of them, are tired of war. */
const warAnger = (city, game) => {
    const player = city.player(), tired = (0, exports.wearyOf)(player, game);
    return tired === 0
        ? 0
        : changed(tired, (0, civics_1.civicTotal)(player, ({ warWearinessModifier }) => warWearinessModifier, game) +
            (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.warWearinessModifier) !== null && _a !== void 0 ? _a : 0); }, 0) +
            (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.globalWarWearinessModifier) !== null && _a !== void 0 ? _a : 0); }, 0));
};
exports.warAnger = warAnger;
exports.default = exports.warAnger;
//# sourceMappingURL=anger.js.map