"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.artists = exports.getRules = void 0;
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Actions_1 = require("../../Actions");
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const discover_1 = require("../../lib/discover");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const GreatPersonHurry_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurry");
const GreatPersonTradeMission_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission");
const Yields_2 = require("../../../city/Yields");
const construct_1 = require("../../lib/construct");
const goldenAge_1 = require("../../lib/goldenAge");
const goldenAge_2 = require("@civ-clone/base-unit-action-great-person/goldenAge");
const greatPeopleTable_1 = require("../../greatPeopleTable");
const hurry_1 = require("@civ-clone/base-unit-action-great-person/hurry");
const join_1 = require("@civ-clone/base-unit-action-great-person/join");
const lead_1 = require("../../lib/lead");
const buildingTable_1 = require("../../../buildings/buildingTable");
const network_1 = require("../../../network/lib/network");
const trade_1 = require("@civ-clone/base-unit-action-great-person/trade");
const routes_1 = require("../../../trade/lib/routes");
const unitTable_1 = require("../../../unit/unitTable");
const prefix = 'civ4-great-people';
/** What great people are for: each is used up by whatever they do. */
const getRules = (game) => [
    new Action_1.Action(`${prefix}:unit/action/construct`, Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => (0, construct_1.buildingsFor)(unit, game).length > 0), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.ConstructBuilding(from, to, unit, (0, construct_1.buildingsFor)(unit, game), game))),
    // A building or a wonder, but nobody is trained any sooner.
    ...(0, hurry_1.hurryRules)(game, {
        prefix,
        kinds: [Kinds_1.GreatEngineer],
        production: Yields_2.Production,
    }),
    new GreatPersonHurry_1.default(`${prefix}:great-person/hurry`, new Effect_1.default((unit, city) => {
        var _a, _b;
        const build = game.cityBuilds.getByCity(city), item = (_a = build.building()) === null || _a === void 0 ? void 0 : _a.item(), { baseHurry = 0, hurryMultiplier = 0 } = (_b = (0, unitTable_1.unitEntry)(unit)) !== null && _b !== void 0 ? _b : {};
        // Nor is anything that's done by next turn as it is.
        return item === undefined ||
            (0, buildingTable_1.knownBuilding)(item) === null ||
            build.remaining() <= (0, reduceYields_1.reduceYield)(city.yields(), Yields_2.Production)
            ? 0
            : baseHurry + hurryMultiplier * game.cityGrowth.getByCity(city).size();
    })),
    // The more that city would make of trade with where they're from.
    ...(0, trade_1.tradeMissionRules)(game, {
        prefix,
        kinds: [Kinds_1.GreatMerchant],
        gold: Yields_1.Gold,
        within: true,
    }),
    new GreatPersonTradeMission_1.default(`${prefix}:great-person/trade-mission`, new Effect_1.default((unit, city) => {
        var _a;
        const capital = (0, network_1.networkOf)(game).capitalOf(unit.player()), { baseTrade = 0, tradeMultiplier = 0 } = (_a = (0, unitTable_1.unitEntry)(unit)) !== null && _a !== void 0 ? _a : {};
        return (baseTrade +
            (capital === null
                ? 0
                : tradeMultiplier * (0, routes_1.tradeProfit)(city, capital, game)));
    })),
    ...(0, goldenAge_2.goldenAgeRules)(game, {
        prefix,
        excluded: greatPeopleTable_1.greatPeopleTable
            .filter(({ entry }) => !entry.goldenAge)
            .map(({ kind }) => kind),
        choose: (0, goldenAge_1.choose)(game),
    }),
    ...(0, join_1.joinRules)(game, {
        prefix,
        kinds: greatPeopleTable_1.greatPeopleTable.map(({ kind }) => kind),
    }),
    new Action_1.Action(`${prefix}:unit/action/lead`, Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => (0, lead_1.ledBy)(unit, game).length > 0), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.LeadUnit(from, to, unit, (0, lead_1.ledBy)(unit, game), game))),
    new Action_1.Action(`${prefix}:unit/action/discover`, Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.baseDiscover) !== undefined; }), new Criterion_1.default((unit) => {
        const advance = (0, discover_1.advanceFor)(unit, game);
        return advance !== null && (0, discover_1.discovered)(unit, advance, game) > 0;
    }), new Effect_1.default((unit, to, from = unit.tile()) => {
        const advance = (0, discover_1.advanceFor)(unit, game);
        return new Actions_1.DiscoverAdvance(from, to, unit, advance, (0, discover_1.discovered)(unit, advance, game), game);
    })),
];
exports.getRules = getRules;
/** Who makes a great work. */
exports.artists = [Kinds_1.GreatArtist];
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map