"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choicesFor = exports.mayChoose = exports.featureCalled = exports.improvementCalled = exports.unconverted = exports.goldOf = exports.priceOf = exports.advanceFor = exports.citiesOf = exports.cityOf = void 0;
const canHave_1 = require("../../improvements/lib/canHave");
const eventTable_1 = require("../eventTable");
const terrainTable_1 = require("../../world/terrainTable");
const improvementTable_1 = require("../../improvements/improvementTable");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const progress_1 = require("../../science/lib/progress");
const religions_1 = require("../../religion/lib/religions");
const Yields_1 = require("../../city/Yields");
const advanceTable_1 = require("../../science/advanceTable");
const buildings_1 = require("../../buildings/lib/buildings");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const means_1 = require("../../computer-player/lib/means");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const costs_1 = require("../../treasury/lib/costs");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const scene_1 = require("./scene");
const points_1 = require("../../espionage/lib/points");
const cost_1 = require("../../science/lib/cost");
const resourceTable_1 = require("../../resources/resourceTable");
const training_1 = require("../../unit/lib/training");
const attitude_1 = require("../../diplomacy/lib/attitude");
const isTheirs = (city, player) => city !== null && !city.destroyed() && city.player() === player;
/** The one city that `choice` is felt in, or nothing where it's felt by all its player has: `undefined` if that city's gone. */
const cityOf = ({ pickCity, pickOtherPlayerCity }, happening) => {
    const [city, player] = pickCity
        ? [happening.city(), happening.player()]
        : [happening.otherCity(), happening.other()];
    return !pickCity && !pickOtherPlayerCity
        ? null
        : isTheirs(city, player)
            ? city
            : undefined;
};
exports.cityOf = cityOf;
/** The cities `choice` is felt in. */
const citiesOf = (choice, happening, game) => {
    const city = (0, exports.cityOf)(choice, happening);
    return city === undefined
        ? []
        : city === null
            ? game.cities.getByPlayer(happening.player())
            : [city];
};
exports.citiesOf = citiesOf;
/** Whether `player` could find out, or lose, what `choice` says of `advance`. */
const mayFind = (advance, choice, happening, game) => {
    var _a, _b;
    const player = happening.player(), other = happening.other(), research = game.playerResearch.getByPlayer(player);
    return (research.available().includes(advance) &&
        (((_a = choice.techPercent) !== null && _a !== void 0 ? _a : 0) >= 0 ||
            (research.researching() === advance &&
                research.progress().value() > 0)) &&
        // Not what they'd know in a turn or two, were all their commerce to go to it.
        (0, progress_1.leftOf)(player, advance, game) / Math.max(1, (0, means_1.commerceOf)(player, game)) >=
            ((_b = choice.techMinTurnsLeft) !== null && _b !== void 0 ? _b : 0) &&
        (other === null ||
            game.playerResearch.getByPlayer(other).completed(advance)));
};
/** What `choice` has its player find out something of: what it names, or else what they're at, or the most in its line. */
const advanceFor = (choice, happening, game) => {
    const { tech, techCostPercent, techFlavors, techPercent } = choice;
    if (techPercent === undefined && techCostPercent === undefined) {
        return null;
    }
    if (tech !== undefined || techFlavors === undefined) {
        const advance = tech !== undefined
            ? (0, advanceTable_1.advanceOf)(tech)
            : game.playerResearch.getByPlayer(happening.player()).researching();
        return advance !== null && mayFind(advance, choice, happening, game)
            ? advance
            : null;
    }
    return advanceTable_1.advanceTable
        .filter(({ advance }) => mayFind(advance, choice, happening, game))
        .map(({ advance, entry }) => [
        advance,
        Object.entries(techFlavors).reduce((total, [flavor, weight]) => { var _a; return total + weight * ((_a = entry.flavors[flavor]) !== null && _a !== void 0 ? _a : 0); }, 0),
    ])
        .reduce((best, each) => (each[1] > best[1] ? each : best), [null, 0])[0];
};
exports.advanceFor = advanceFor;
/** What an advance costs `player`. */
const priceOf = (advance, player, game) => (0, advanceTable_1.knownAdvance)(advance) === undefined
    ? 0
    : (0, cost_1.researchCost)(advance, game.playerResearch.getByPlayer(player), game);
exports.priceOf = priceOf;
/** The least and the most gold `choice` brings its player, or costs them where it's below nothing. */
const goldOf = (choice, happening, game) => {
    const player = happening.player(), { gold = 0, randomGold = 0, techCostPercent = 0 } = choice, advance = techCostPercent > 0 ? (0, exports.advanceFor)(choice, happening, game) : null, fee = advance === null
        ? 0
        : Math.trunc((techCostPercent * (0, exports.priceOf)(advance, player, game)) / 100), now = (amount) => Math.trunc((amount * Math.max(0, 100 + (0, costs_1.inflationFor)(player, game))) / 100) - fee, [one, other] = [now(gold), now(gold + randomGold)];
    return [Math.min(one, other), Math.max(one, other)];
};
exports.goldOf = goldOf;
const treasuryOf = (player, game) => game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).value();
const canPay = (choice, happening, game) => {
    const [least] = (0, exports.goldOf)(choice, happening, game), other = happening.other();
    return least < 0
        ? treasuryOf(happening.player(), game) >= -least
        : !choice.goldToPlayer ||
            other === null ||
            treasuryOf(other, game) >= least;
};
/** The cities of `player` that the religion `happening` is about would be new to, where `choice` takes it. */
const unconverted = (player, { maxNumReligions = Infinity }, happening, game) => player === null || happening.religion() === null
    ? []
    : game.cities.getByPlayer(player).filter((city) => {
        const there = (0, religions_1.religionsIn)(city, game);
        return (there.length <= maxNumReligions &&
            there.every(({ entry }) => entry.key !== happening.religion()));
    });
exports.unconverted = unconverted;
const fitsCity = (choice, happening, game) => {
    var _a, _b, _c, _d, _e, _f;
    const city = (0, exports.cityOf)(choice, happening);
    if (city === null) {
        return true;
    }
    return (city !== undefined &&
        ((_a = choice.food) !== null && _a !== void 0 ? _a : 0) +
            Math.floor(((100 + ((_b = choice.foodPercent) !== null && _b !== void 0 ? _b : 0)) *
                game.cityGrowth.getByCity(city).progress().value()) /
                100) >=
            0 &&
        game.cityGrowth.getByCity(city).size() + ((_c = choice.populationChange) !== null && _c !== void 0 ? _c : 0) >
            0 &&
        (0, cityCulture_1.cultureOf)(city, game) + ((_d = choice.culture) !== null && _d !== void 0 ? _d : 0) >= 0 &&
        (((_e = choice.buildingChange) !== null && _e !== void 0 ? _e : 0) >= 0 ||
            (0, buildings_1.buildingsIn)(city, game).some(({ kind }) => kind.key === choice.buildingClass)) &&
        (0, religions_1.religionsIn)(city, game).length <= ((_f = choice.maxNumReligions) !== null && _f !== void 0 ? _f : Infinity));
};
const improvementCalled = (key) => { var _a; return (_a = improvementTable_1.improvementTable.find(({ entry }) => entry.key === key)) !== null && _a !== void 0 ? _a : null; };
exports.improvementCalled = improvementCalled;
const featureCalled = (key) => { var _a; return (_a = terrainTable_1.featureTable.find(({ entry }) => entry.key === key)) !== null && _a !== void 0 ? _a : null; };
exports.featureCalled = featureCalled;
const fitsTile = (choice, happening, game) => {
    const tile = happening.tile();
    if (!(0, scene_1.isSomewhere)((0, eventTable_1.eventCalled)(happening.event())) || tile === null) {
        return true;
    }
    const there = game.tileImprovements.getByTile(tile), improved = there.some((each) => (0, improvementTable_1.knownImprovement)(each) !== null), growing = (0, canHave_1.growingOn)(game, tile), { featureChange = 0, featureType, improvementChange = 0, improvementType, routeChange = 0, } = choice, feature = (0, exports.featureCalled)(featureType), improvement = (0, exports.improvementCalled)(improvementType);
    return ((featureChange <= 0 ||
        (!improved &&
            growing === null &&
            game.cities.getByTile(tile) === null &&
            feature !== null &&
            (0, terrainTable_1.suits)(feature.feature, tile.terrain()))) &&
        (featureChange >= 0 || growing !== null) &&
        // Nothing that's there already is built over, as they may not have been asked.
        (improvementChange <= 0 ||
            (!improved &&
                improvement !== null &&
                (0, canHave_1.canHave)(game, tile, improvement, happening.player()))) &&
        (improvementChange >= 0 || improved) &&
        (routeChange >= 0 ||
            (game.cities.getByTile(tile) === null &&
                there.some((each) => (0, improvementTable_1.knownRoute)(each) !== null))));
};
const fitsUnit = (choice, happening, game) => {
    const unit = happening.unit();
    return ((choice.unitExperience === undefined &&
        choice.unitImmobileTurns === undefined &&
        !choice.disbandUnit) ||
        (unit !== null &&
            !unit.destroyed() &&
            unit.player() === happening.player() &&
            (choice.unitExperience === undefined ||
                (0, experience_1.canGainExperience)(unit, (0, experience_1.experienceDependencies)(game)))));
};
const fitsOthers = (choice, happening, game) => {
    const player = happening.player(), other = happening.other(), { attitudeModifier = 0, espionagePoints = 0, ourAttitudeModifier = 0, } = choice;
    return ((espionagePoints === 0 ||
        (other !== null &&
            (0, points_1.pointsAgainst)(player, other, game) + espionagePoints >= 0)) &&
        // What a person thinks of somebody is their own affair.
        (attitudeModifier === 0 ||
            (other !== null &&
                (ourAttitudeModifier !== 0 || !(0, isHuman_1.isHuman)(other, game.clients)))) &&
        (choice.theirEnemyAttitudeModifier === undefined ||
            (other !== null &&
                ![null, player].includes((0, attitude_1.worstEnemyOf)(other, game)))) &&
        (choice.convertOwnCities === undefined ||
            (0, exports.unconverted)(player, choice, happening, game).length > 0) &&
        (choice.convertOtherCities === undefined ||
            (0, exports.unconverted)(other, choice, happening, game).length > 0));
};
/** Whether all that the choice the tables call `key` would do can be done, and paid for. */
const mayChoose = (key, happening, game) => {
    const choice = (0, eventTable_1.choiceCalled)(key), player = happening.player(), revealed = resourceTable_1.resourceTable.find(({ entry }) => entry.key === choice.bonusRevealed);
    return (
    // There's nothing to be done with somebody who's gone.
    (happening.other() === null ||
        (0, civilizations_1.civilizations)(game.players.entries(), game.rules).includes(happening.other())) &&
        canPay(choice, happening, game) &&
        ((choice.techPercent === undefined &&
            choice.techCostPercent === undefined) ||
            (0, exports.advanceFor)(choice, happening, game) !== null) &&
        (choice.prereqTech === undefined ||
            game.playerResearch
                .getByPlayer(player)
                .completed((0, advanceTable_1.advanceOf)(choice.prereqTech))) &&
        (choice.unitClass === undefined ||
            (0, training_1.unitFor)(player, choice.unitClass) !== null) &&
        (revealed === undefined || !(0, resourceOn_1.isRevealed)(revealed, player, game)) &&
        fitsCity(choice, happening, game) &&
        fitsTile(choice, happening, game) &&
        fitsUnit(choice, happening, game) &&
        fitsOthers(choice, happening, game));
};
exports.mayChoose = mayChoose;
/** What `happening`'s player may do about it. */
const choicesFor = (happening, game) => (0, eventTable_1.eventCalled)(happening.event()).events.filter((key) => (0, exports.mayChoose)(key, happening, game));
exports.choicesFor = choicesFor;
//# sourceMappingURL=choices.js.map