"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeResources = exports.latitudeOf = void 0;
const resourceTable_1 = require("../resourceTable");
const terrainTable_1 = require("../../world/terrainTable");
const onTile_1 = require("../../world/lib/onTile");
const bonusClasses_1 = require("../../tables/bonusClasses");
const resourceOn_1 = require("./resourceOn");
const worldSize_1 = require("../../world/lib/worldSize");
/** How far `tile` is from the equator, of 90. */
const latitudeOf = (tile, world) => {
    const middle = (world.height() - 1) / 2;
    return middle === 0 ? 0 : (Math.abs(tile.y() - middle) / middle) * 90;
};
exports.latitudeOf = latitudeOf;
// As the game counts a distance: a step across a corner is a step and a half.
const distanceBetween = (a, b, world) => {
    const along = (from, to, size) => Math.min(Math.abs(from - to), size - Math.abs(from - to)), x = along(a.x(), b.x(), world.width()), y = along(a.y(), b.y(), world.height());
    return Math.max(x, y) + Math.floor(Math.min(x, y) / 2);
};
// Every tile with the body of land or water it's part of. Coast and Ocean are the same water.
const bodiesOf = (tiles) => {
    const bodies = new Map();
    tiles.forEach((start) => {
        if (bodies.has(start)) {
            return;
        }
        const body = new Set([start]);
        for (const tile of body) {
            bodies.set(tile, body);
            tile
                .getNeighbours()
                .filter((beside) => beside.isWater() === start.isWater())
                .forEach((beside) => body.add(beside));
        }
    });
    return bodies;
};
/**
 * Lays `world`'s resources as the game does: in the order it gives, as many of each as it says for the players and for
 *  the tiles that suit it, and not beside another. Some are all on one continent, or as few as will hold them, so that
 *  who has them is worth a trade or a war; the widest continent with the fewest such resources is taken first. Some are
 *  in clumps.
 */
const placeResources = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    const tiles = world.entries(), bodies = bodiesOf(tiles), { defaultPlayers } = (0, worldSize_1.nearestSize)(world.width() * world.height()), random = (below) => Math.floor(randomNumberGenerator() * below), 
    // What's been laid, by this or by whoever drew the world.
    laid = new Map(), shuffled = (sites) => sites
        .map((tile) => [randomNumberGenerator(), tile])
        .sort(([a], [b]) => a - b)
        .map(([, tile]) => tile), within = (tile, range) => range === 0
        ? [tile]
        : tile.getSurroundingArea(range).entries(), growingOn = (tile) => {
        var _a;
        return (_a = terrainFeatureRegistry
            .getByTerrain(tile.terrain())
            .map((feature) => {
            var _a;
            return (_a = terrainTable_1.featureTable.find(({ feature: FeatureType }) => feature instanceof FeatureType)) === null || _a === void 0 ? void 0 : _a.entry.key;
        })
            .find((key) => key !== undefined)) !== null && _a !== void 0 ? _a : null;
    }, 
    // Whether any city could ever work it: water has to be near land that isn't a Peak.
    inReach = (tile) => within(tile, 2).some((other) => other.isLand() &&
        !(0, onTile_1.isPeak)(other) &&
        distanceBetween(tile, other, world) <= 2), 
    // What matters of each tile, which is the same for every resource. There's nothing of a Peak, or of water out of reach.
    sitesToUse = tiles
        .filter((tile) => !(0, onTile_1.isPeak)(tile) && (tile.isLand() || inReach(tile)))
        .map((tile) => {
        var _a, _b;
        return ({
            tile,
            ground: (_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : '',
            growing: growingOn(tile),
            hill: (0, onTile_1.isHill)(tile, terrainFeatureRegistry),
            latitude: (0, exports.latitudeOf)(tile, world),
            river: (0, onTile_1.isRiverSide)(tile, terrainFeatureRegistry),
            size: bodies.get(tile).size,
        });
    }), sitesFor = ({ entry }) => sitesToUse
        .filter(({ tile, ground, growing, hill, latitude, river, size }) => {
        var _a, _b, _c, _d, _e, _f;
        return !laid.has(tile) &&
            (growing === null
                ? ((_a = entry.terrainBooleans) === null || _a === void 0 ? void 0 : _a[ground]) === 1
                : ((_b = entry.featureBooleans) === null || _b === void 0 ? void 0 : _b[growing]) === 1 &&
                    ((_c = entry.featureTerrainBooleans) === null || _c === void 0 ? void 0 : _c[ground]) === 1) &&
            (tile.isWater() || (hill ? entry.hills : entry.flatlands)) &&
            !(entry.noRiverSide && river) &&
            size >= ((_d = entry.minAreaSize) !== null && _d !== void 0 ? _d : 0) &&
            latitude >= ((_e = entry.minLatitude) !== null && _e !== void 0 ? _e : 0) &&
            latitude <= ((_f = entry.maxLatitude) !== null && _f !== void 0 ? _f : 90);
    })
        .map(({ tile }) => tile), countOf = (known) => [...laid.values()].filter((other) => other === known).length, mayLie = (tile, known) => {
        var _a, _b, _c;
        const { entry } = known;
        if (laid.has(tile) ||
            tile.getNeighbours().some((beside) => {
                const other = laid.get(beside);
                return other !== undefined && other !== known;
            })) {
            return false;
        }
        if (tile.isWater() && entry.minLandPercent) {
            const onLand = [...laid].filter(([other, resource]) => resource === known && other.isLand()).length;
            if (Math.floor((onLand * 100) / (countOf(known) + 1)) <
                entry.minLandPercent) {
                return false;
            }
        }
        // Neither another of its kind near, nor another of itself.
        const apart = (range, is) => range === 0 ||
            ![...laid].some(([other, resource]) => is(resource) &&
                bodies.get(other) === bodies.get(tile) &&
                distanceBetween(tile, other, world) <= range);
        return (apart((_b = (_a = bonusClasses_1.bonusClasses.find(({ key }) => key === entry.bonusClassType)) === null || _a === void 0 ? void 0 : _a.unique) !== null && _b !== void 0 ? _b : 0, (other) => other.entry.bonusClassType === entry.bonusClassType) && apart((_c = entry.unique) !== null && _c !== void 0 ? _c : 0, (other) => other === known));
    }, lay = (tile, known) => {
        laid.set(tile, known);
        terrainFeatureRegistry.register(new known.resource(tile.terrain()));
        tile.clearYieldCache(null);
    }, wanted = (known, sites) => {
        var _a, _b;
        const { constAppearance, player, rands, tilesPer } = known.entry, often = (constAppearance !== null && constAppearance !== void 0 ? constAppearance : 0) +
            random((_a = rands === null || rands === void 0 ? void 0 : rands.randApp1) !== null && _a !== void 0 ? _a : 0) +
            random((_b = rands === null || rands === void 0 ? void 0 : rands.randApp2) !== null && _b !== void 0 ? _b : 0), forTiles = tilesPer ? Math.floor(sites.length / tilesPer) : 0, forPlayers = Math.floor((defaultPlayers * (player !== null && player !== void 0 ? player : 0)) / 100);
        return Math.max(1, Math.floor((often * (forTiles + forPlayers)) / 100));
    }, 
    // Lays as many of `left` as there's room for among `sites`, and says how many it couldn't.
    spread = (known, sites, left) => {
        const { groupRand, groupRange } = known.entry, among = new Set(sites);
        for (const site of sites) {
            if (left === 0) {
                break;
            }
            if (!mayLie(site, known)) {
                continue;
            }
            lay(site, known);
            left--;
            for (const beside of groupRange ? within(site, groupRange) : []) {
                if (left > 0 &&
                    among.has(beside) &&
                    mayLie(beside, known) &&
                    random(100) < (groupRand !== null && groupRand !== void 0 ? groupRand : 0)) {
                    lay(beside, known);
                    left--;
                }
            }
        }
        return left;
    };
    tiles.forEach((tile) => {
        const known = (0, resourceOn_1.resourceOn)(tile, terrainFeatureRegistry);
        if (known !== null) {
            laid.set(tile, known);
        }
    });
    const onMap = resourceTable_1.resourceTable.filter(({ entry }) => entry.constAppearance !== undefined), orders = [
        ...new Set(onMap.map(({ entry }) => { var _a; return (_a = entry.placementOrder) !== null && _a !== void 0 ? _a : 0; })),
    ].sort((a, b) => a - b);
    orders
        .flatMap((order) => onMap.filter(({ entry }) => { var _a; return ((_a = entry.placementOrder) !== null && _a !== void 0 ? _a : 0) === order; }))
        .forEach((known) => {
        const sites = sitesFor(known);
        let left = wanted(known, sites) - countOf(known);
        if (left <= 0) {
            return;
        }
        if (!known.entry.area) {
            spread(known, shuffled(sites), left);
            return;
        }
        // How many tiles a continent has for each resource that's only on some of them, this one included.
        const worth = (body) => Math.floor(body.size /
            (new Set([...laid]
                .filter(([tile, { entry }]) => entry.area && bodies.get(tile) === body)
                .map(([, other]) => other)).size +
                1));
        for (const [, body] of [
            ...new Set(sites.map((tile) => bodies.get(tile))),
        ]
            .map((body) => [worth(body), body])
            .sort(([a], [b]) => b - a)) {
            if (left === 0) {
                break;
            }
            left = spread(known, shuffled(sites.filter((tile) => bodies.get(tile) === body)), left);
        }
    });
};
exports.placeResources = placeResources;
exports.default = exports.placeResources;
//# sourceMappingURL=placeResources.js.map