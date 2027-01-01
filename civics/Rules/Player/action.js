"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const PlayerActions_1 = require("../../PlayerActions");
const hurry_1 = require("../../lib/hurry");
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const draft_1 = require("../../lib/draft");
const revolution_1 = require("../../lib/revolution");
/** What a player can do by how they govern: change it, and hurry or draft their people where it lets them. */
const getRules = (game) => [
    new Action_1.default('civ4-civics:player/action/adopt', 
    // After what has to be done.
    new Priorities_1.Low(), new Effect_1.default((player) => {
        const civics = (0, revolution_1.civicsToAdopt)(player, game);
        return civics.length === 0
            ? []
            : [
                new PlayerActions_1.AdoptCivics(player, civics.map(({ key }) => key)),
            ];
    })),
    new Action_1.default('civ4-civics:player/action/cities', new Priorities_1.Low(), new Effect_1.default((player) => game.cities.getByPlayer(player).flatMap((city) => {
        const cityBuild = game.cityBuilds.getByCity(city), gold = (0, hurry_1.goldToHurry)(cityBuild, game), citizens = (0, hurry_1.citizensToHurry)(city, game), unit = (0, draft_1.canDraft)(city, game);
        return [
            ...(gold !== null &&
                game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).value() >= gold
                ? [new PlayerActions_1.CompleteProduction(player, cityBuild)]
                : []),
            ...(citizens === null
                ? []
                : [new PlayerActions_1.HurryWithCitizens(player, city, citizens)]),
            ...(unit === null ? [] : [new PlayerActions_1.DraftCitizen(player, city, unit)]),
        ];
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map