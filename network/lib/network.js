"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.networkOf = void 0;
const enemies_1 = require("../../diplomacy/lib/enemies");
const advances_1 = require("../../tables/advances");
const buildings_1 = require("../../buildings/lib/buildings");
const fort_1 = require("../../improvements/lib/fort");
const onTile_1 = require("../../world/lib/onTile");
const improvementTable_1 = require("../../improvements/improvementTable");
const resourceTable_1 = require("../../resources/resourceTable");
const TradeNetwork_1 = require("@civ-clone/base-trade-network/TradeNetwork");
const advanceTable_1 = require("../../science/advanceTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const terrainTable_1 = require("../../world/terrainTable");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const riverJoins_1 = require("../../world/lib/riverJoins");
const worldSize_1 = require("../../world/lib/worldSize");
const networks = new WeakMap(), sailing = advances_1.advances.filter(({ terrainTrades }) => terrainTrades !== undefined), rafting = advances_1.advances.filter(({ riverTrade }) => riverTrade);
/** The resources a building brings its city, such as a studio's hits, and how many of each. */
const madeIn = (city, game) => (0, buildings_1.workingIn)(city, game).flatMap(({ entry }) => {
    var _a;
    return entry.freeBonus === undefined
        ? []
        : Array(
        // As many as the world's size says.
        entry.numFreeBonuses === -1
            ? (0, worldSize_1.worldSizeOf)(game.landMasses).numFreeBuildingBonuses
            : (_a = entry.numFreeBonuses) !== null && _a !== void 0 ? _a : 1).fill(resourceTable_1.resourceTable.find((known) => known.entry.key === entry.freeBonus)
            .resource);
});
/** Civilization IV's roads, rivers and seas, for the trade network. */
const makeNetwork = (game) => {
    const knows = (player, key) => game.playerResearch.getByPlayer(player).completed((0, advanceTable_1.advanceOf)(key)), hasRoute = (tile) => game.tileImprovements
        .getByTile(tile)
        .some((improvement) => (0, improvementTable_1.knownRoute)(improvement) !== null), 
    // Nothing gets through ice.
    isIced = (tile) => game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.impassable; }), 
    // What carries `player`'s trade on a tile besides its road: open water they can trade over or that's theirs, and
    //  rivers, once they can trade along them or where they're theirs.
    waysOf = (player) => {
        const terrains = new Set(sailing
            .filter(({ key }) => knows(player, key))
            .flatMap(({ terrainTrades }) => Object.keys(terrainTrades))), onRivers = rafting.some(({ key }) => knows(player, key)), isOurs = (tile) => (0, TileOwner_1.holderOf)(tile) === player;
        return {
            open: (tile) => {
                var _a, _b;
                return terrains.has((_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : '') ||
                    (tile.isWater() && isOurs(tile));
            },
            river: (tile) => (onRivers || isOurs(tile)) && (0, onTile_1.isOnRiver)(tile, game.terrainFeatures),
        };
    };
    return new TradeNetwork_1.TradeNetwork({
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerResearchRegistry: game.playerResearch,
        tileImprovementRegistry: game.tileImprovements,
        turn: game.turn,
    }, {
        capital: (_, cities) => {
            var _a;
            return (_a = cities.find((city) => (0, buildings_1.buildingsIn)(city, game).some(({ entry }) => entry.capital))) !== null && _a !== void 0 ? _a : null;
        },
        // Nobody trades through the land of those they are at war with, or where they've never been.
        carriesTrade: (player) => {
            const { open, river } = waysOf(player), seen = game.playerWorlds.getByPlayer(player);
            return (tile) => {
                const holder = (0, TileOwner_1.holderOf)(tile), onRiver = river(tile);
                return ((holder === null
                    ? seen.includes(tile)
                    : holder === player || !(0, enemies_1.areEnemies)(player, holder, game)) &&
                    !isIced(tile) &&
                    (onRiver || (!(0, onTile_1.isPeak)(tile) && (hasRoute(tile) || open(tile)))));
            };
        },
        // Roads meet only roads, and rivers and the sea only each other, but for a city or a Fort, which is a port too.
        joins: (player) => {
            const { open, river } = waysOf(player);
            return (from, to) => {
                const [fromOpen, toOpen] = [from, to].map(open);
                return ((hasRoute(from) && hasRoute(to)) ||
                    (toOpen && (fromOpen || (0, fort_1.isCityTo)(from, player, game))) ||
                    (fromOpen && (0, fort_1.isCityTo)(to, player, game)) ||
                    ((fromOpen || river(from)) &&
                        (toOpen || river(to)) &&
                        (0, riverJoins_1.riverJoins)(from, to, game.terrainFeatures)));
            };
        },
        ports: () => [],
        sails: () => () => false,
        // What they know of and can trade, on land of theirs where a city or what's built there has the use of it.
        supplies: (player) => (tile) => {
            const city = game.cities.getByTile(tile), made = (city === null || city === void 0 ? void 0 : city.player()) === player ? madeIn(city, game) : [], known = (0, TileOwner_1.holderOf)(tile) === player || (city === null || city === void 0 ? void 0 : city.player()) === player
                ? (0, resourceOn_1.resourceKnownTo)(tile, player, game)
                : null;
            return known !== null &&
                isOfUse(known, player, game) &&
                ((0, fort_1.isCityTo)(tile, player, game) ||
                    game.tileImprovements
                        .getByTile(tile)
                        .some((improvement) => {
                        var _a, _b;
                        return (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.bonusTypeStructs) === null || _b === void 0 ? void 0 : _b.some(({ bonusTrade, bonusType }) => bonusTrade && bonusType === known.entry.key);
                    }))
                ? [...made, known.resource]
                : made;
        },
    });
};
/** Whether `player` has what it takes to trade a resource, and hasn't got past it. */
const isOfUse = ({ obsoleteWith, tradedWith }, player, { playerResearch }) => {
    const research = playerResearch.getByPlayer(player);
    return ((tradedWith === null || research.completed(tradedWith)) &&
        (obsoleteWith === null || !research.completed(obsoleteWith)));
};
/** `game`'s trade network: one for all the rules that ask. */
const networkOf = (game) => {
    var _a;
    const network = (_a = networks.get(game)) !== null && _a !== void 0 ? _a : makeNetwork(game);
    networks.set(game, network);
    return network;
};
exports.networkOf = networkOf;
exports.default = exports.networkOf;
//# sourceMappingURL=network.js.map