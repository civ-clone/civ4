"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routesOf = exports.tradeProfit = exports.routesIn = void 0;
const civics_1 = require("../../civics/lib/civics");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const advanceTable_1 = require("../../science/advanceTable");
const apart_1 = require("../../world/lib/apart");
const defines_1 = require("../../tables/defines");
const enemies_1 = require("../../diplomacy/lib/enemies");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const inForce_1 = require("../../councils/lib/inForce");
const borders_1 = require("../../diplomacy/lib/borders");
const isByWater_1 = require("../../world/lib/isByWater");
const network_1 = require("../../network/lib/network");
const warsBetween_1 = require("./warsBetween");
const buildings_1 = require("../../buildings/lib/buildings");
const worldSize_1 = require("../../world/lib/worldSize");
const opensTrade = advanceTable_1.advanceTable.filter(({ entry }) => entry.tradeRoutes !== undefined);
const sizeOf = (city, { cityGrowth }) => cityGrowth.getByCity(city).size();
const modifiersOf = (city, kind, game) => (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry[kind]) !== null && _a !== void 0 ? _a : 0); }, 0);
/** How many cities `city` can trade with at a time. */
const routesIn = (city, game) => {
    const player = city.player(), research = game.playerResearch.getByPlayer(player);
    return Math.min(defines_1.defines.MAX_TRADE_ROUTES, opensTrade
        .filter(({ advance }) => research.completed(advance))
        .reduce((total, { entry }) => total + entry.tradeRoutes, defines_1.defines.INITIAL_TRADE_ROUTES) +
        (0, inForce_1.routesForAll)(game) +
        (0, civics_1.civicTotal)(player, ({ tradeRoutes }) => tradeRoutes, game) +
        (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.tradeRoutes) !== null && _a !== void 0 ? _a : 0); }, 0) +
        ((0, isByWater_1.isByWater)(city.tile())
            ? (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.coastalTradeRoutes) !== null && _a !== void 0 ? _a : 0); }, 0)
            : 0));
};
exports.routesIn = routesIn;
/** What a city's own people, place and buildings do to all its trade, as what 100 becomes. */
const ownModifier = (city, game) => {
    var _a;
    const network = (0, network_1.networkOf)(game), capital = network.capitalOf(city.player());
    return (100 +
        modifiersOf(city, 'tradeRouteModifier', game) +
        Math.max(0, (sizeOf(city, game) + defines_1.defines.OUR_POPULATION_TRADE_MODIFIER_OFFSET) *
            defines_1.defines.OUR_POPULATION_TRADE_MODIFIER) +
        (capital !== null &&
            ((_a = network.groupAt(city.player(), city.tile())) === null || _a === void 0 ? void 0 : _a.cities.has(capital))
            ? defines_1.defines.CAPITAL_TRADE_MODIFIER
            : 0));
};
/** What trade with `other` gains from how long there has been peace with them: all of it, if there has never been a war. */
const peaceModifier = (player, other, game) => {
    if ((0, warsBetween_1.warsBetween)(player, other, game).length === 0) {
        return defines_1.defines.FOREIGN_TRADE_MODIFIER;
    }
    // Fighting that only stopped hasn't made peace yet.
    const since = Math.max(...game.interactions
        .getByPlayers(player, other)
        .filter((interaction) => interaction instanceof Declarations_1.Peace)
        .map((peace) => peace.when()), -Infinity), full = defines_1.defines.FOREIGN_TRADE_FULL_CREDIT_PEACE_TURNS;
    if (since === -Infinity) {
        return 0;
    }
    return Math.floor((defines_1.defines.FOREIGN_TRADE_MODIFIER *
        Math.min(full, game.turn.value() - since)) /
        full);
};
const marketOf = (city, game) => ({
    city,
    land: game.landMasses.getByTile(city.tile()),
    most: sizeOf(city, game) * defines_1.defines.THEIR_POPULATION_TRADE_PERCENT,
});
/** What a turn's trade with `other` brings `market`'s city, whose own modifier is `own`, with as much more as `abroad` if it's somebody else's. */
const profit = ({ city, land }, own, other, abroad, { tradeProfitPercent, }) => {
    const base = Math.max(100, Math.floor((Math.min(other.most, (0, apart_1.apart)(city.tile(), other.city.tile()).distance * tradeProfitPercent) *
        defines_1.defines.TRADE_PROFIT_PERCENT) /
        100));
    return Math.floor((base *
        (own +
            (land !== other.land ? defines_1.defines.OVERSEAS_TRADE_MODIFIER : 0) +
            abroad)) /
        10000);
};
/** What a turn's trade with `other` would bring `city`, whether or not it has any. */
const tradeProfit = (city, other, game) => profit(marketOf(city, game), ownModifier(city, game), marketOf(other, game), city.player() === other.player()
    ? 0
    : modifiersOf(city, 'foreignTradeRouteModifier', game) +
        peaceModifier(city.player(), other.player(), game), (0, worldSize_1.worldSizeOf)(game.landMasses));
exports.tradeProfit = tradeProfit;
/** Whether the two's cities trade: with their borders open, or whatever anybody's are where the United Nations has it so. */
const tradesWith = (player, other, game) => (0, borders_1.haveOpenBorders)(player, other, game) ||
    ((0, inForce_1.isTradeFree)(game) &&
        (0, hasMet_1.hasMet)(player, other, game) &&
        !(0, enemies_1.areEnemies)(player, other, game));
const workOut = (player, game) => {
    const network = (0, network_1.networkOf)(game), worldSize = (0, worldSize_1.worldSizeOf)(game.landMasses), partners = new Map(game.players
        .filter((other) => other !== player &&
        tradesWith(player, other, game) &&
        ![player, other].some((each) => (0, civics_1.hasCivic)(each, ({ noForeignTrade }) => noForeignTrade, game)))
        .map((other) => [other, peaceModifier(player, other, game)])), 
    // Every city they could trade with, by what it's joined to.
    markets = game.cities
        .filter((city) => !city.destroyed() &&
        (city.player() === player || partners.has(city.player())))
        .map((city) => ({
        ...marketOf(city, game),
        group: network.groupAt(player, city.tile()),
    })), taken = new Set();
    return new Map(markets
        .filter(({ city }) => city.player() === player)
        .map((market) => ({ ...market, own: ownModifier(market.city, game) }))
        // Those who make the most of it have the first choice.
        .sort((a, b) => b.own - a.own)
        .map(({ own, ...market }) => {
        const { city, group } = market, abroad = modifiersOf(city, 'foreignTradeRouteModifier', game), links = group === null
            ? []
            : markets
                .filter((other) => other.city !== city &&
                other.group === group &&
                !taken.has(other.city))
                .map((other) => {
                const peace = partners.get(other.city.player());
                return {
                    city: other.city,
                    commerce: profit(market, own, other, peace === undefined ? 0 : abroad + peace, worldSize),
                };
            })
                .sort((a, b) => b.commerce - a.commerce)
                .slice(0, (0, exports.routesIn)(city, game));
        // A city abroad trades with only one of theirs, but their own with as many as like.
        links
            .filter((link) => link.city.player() !== player)
            .forEach((link) => taken.add(link.city));
        return [city, links];
    }));
};
const known = new WeakMap();
// All that what `player`'s cities trade comes of, which is a good deal quicker to go through than to work out.
const stateOf = (player, game) => [
    game.turn.value(),
    (0, network_1.networkOf)(game).groups(player),
    game.playerResearch.getByPlayer(player).complete().length,
    game.interactions.length,
    ...game.players.entries().flatMap((each) => (0, civics_1.civicsOf)(each, game)),
    ...game.players
        .entries()
        .map((other) => other !== player && tradesWith(player, other, game)),
    (0, inForce_1.routesForAll)(game),
    ...game.cities
        .entries()
        .flatMap((city) => [
        city,
        city.destroyed(),
        city.player(),
        sizeOf(city, game),
        game.cityImprovements.getByCity(city).length,
    ]),
];
/** Who `city` trades with, the best first. Nobody chooses it: each city has the best it can get. */
const routesOf = (city, game) => {
    var _a, _b, _c;
    const player = city.player(), players = (_a = known.get(game)) !== null && _a !== void 0 ? _a : new Map(), state = stateOf(player, game), held = players.get(player);
    known.set(game, players);
    if (held !== undefined &&
        held[0].length === state.length &&
        state.every((part, index) => part === held[0][index])) {
        return (_b = held[1].get(city)) !== null && _b !== void 0 ? _b : [];
    }
    const routes = workOut(player, game);
    players.set(player, [state, routes]);
    return (_c = routes.get(city)) !== null && _c !== void 0 ? _c : [];
};
exports.routesOf = routesOf;
exports.default = exports.routesOf;
//# sourceMappingURL=routes.js.map