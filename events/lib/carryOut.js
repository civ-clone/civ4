"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choose = void 0;
const FeatureCleared_1 = require("../../improvements/Rules/FeatureCleared");
const Fortune_1 = require("../Fortune");
const Happening_1 = require("../Happening");
const choices_1 = require("./choices");
const eventTable_1 = require("../eventTable");
const terrainTable_1 = require("../../world/terrainTable");
const scene_1 = require("./scene");
const improvementTable_1 = require("../../improvements/improvementTable");
const Yields_1 = require("../../world/Yields");
const Yields_2 = require("../../city/Yields");
const Buildings_1 = require("../../buildings/Buildings");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const buildings_1 = require("../../buildings/lib/buildings");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const CityTemper_1 = require("../../culture/CityTemper");
const currentWorld_1 = require("../../world/lib/currentWorld");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
const Dossier_1 = require("../../espionage/Dossier");
const progress_1 = require("../../science/lib/progress");
const forgetYields_1 = require("../../world/lib/forgetYields");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const spread_1 = require("../../religion/lib/spread");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const greatPeopleTable_1 = require("../../great-people/greatPeopleTable");
const hurry_1 = require("../../civics/lib/hurry");
const promotionTable_1 = require("../../promotions/promotionTable");
const religionTable_1 = require("../../religion/religionTable");
const memory_1 = require("@civ-clone/base-attitude/memory");
const settle_1 = require("../../happiness/lib/settle");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
const unitTable_1 = require("../../unit/unitTable");
const training_1 = require("../../unit/lib/training");
const attitude_1 = require("../../diplomacy/lib/attitude");
/** What's called among what research was found out. */
const EVENT = 'event';
const pay = (choice, happening, game) => {
    const [least, most] = (0, choices_1.goldOf)(choice, happening, game), gold = least + Math.floor(game.rng() * (most - least + 1)), give = (player, amount) => {
        const treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_2.Gold);
        // Less, where it has turned out dearer than they've gold for.
        treasury.set(Math.max(0, treasury.value() + amount));
    }, other = happening.other();
    if (gold !== 0) {
        give(happening.player(), gold);
        if (choice.goldToPlayer && other !== null) {
            give(other, -gold);
        }
    }
    return gold;
};
const learn = (choice, happening, game) => {
    const advance = (0, choices_1.advanceFor)(choice, happening, game), player = happening.player(), { techPercent = 0 } = choice;
    if (advance === null || techPercent === 0) {
        return;
    }
    const amount = Math.floor(((0, choices_1.priceOf)(advance, player, game) * Math.abs(techPercent)) / 100);
    if (techPercent > 0) {
        (0, progress_1.findOut)(player, advance, amount, game, EVENT);
        return;
    }
    // Only what they're at is ever lost, and no more of it than they have.
    const progress = game.playerResearch.getByPlayer(player).progress();
    progress.set(Math.max(0, progress.value() - amount));
};
/** What's told of how much of each thing a class of building does besides, by the name it's kept under. */
const buildingMarks = (choice) => {
    var _a, _b;
    return [
        ...((_a = choice.buildingExtraYields) !== null && _a !== void 0 ? _a : []).map(({ buildingClass, extraYield, yieldType }) => [
            `${Fortune_1.BUILDING}${buildingClass}:${yieldType.toLowerCase()}`,
            extraYield,
        ]),
        ...((_b = choice.buildingExtraCommerces) !== null && _b !== void 0 ? _b : []).map(({ buildingClass, commerceType, extraCommerce }) => [
            `${Fortune_1.BUILDING}${buildingClass}:${commerceType.toLowerCase()}`,
            extraCommerce,
        ]),
    ];
};
const moodMarks = (choice) => {
    var _a, _b, _c, _d;
    return [
        [Fortune_1.HAPPY, (_a = choice.happy) !== null && _a !== void 0 ? _a : 0],
        [Fortune_1.HEALTH, (_b = choice.health) !== null && _b !== void 0 ? _b : 0],
        ...Object.entries((_c = choice.buildingExtraHappies) !== null && _c !== void 0 ? _c : {}).map(([kind, amount]) => [
            `${Fortune_1.BUILDING}${kind}:${Fortune_1.HAPPY}`,
            amount,
        ]),
        ...Object.entries((_d = choice.buildingExtraHealths) !== null && _d !== void 0 ? _d : {}).map(([kind, amount]) => [
            `${Fortune_1.BUILDING}${kind}:${Fortune_1.HEALTH}`,
            amount,
        ]),
    ];
};
/** What `choice` does in one of the cities it's felt in, if they aren't all its player's. */
const changeCity = (choice, city, game) => {
    const growth = game.cityGrowth.getByCity(city), { culture = 0, food = 0, foodPercent = 0, hurryAnger = 0, happyTurns = 0, populationChange = 0, revoltTurns = 0, } = choice, had = growth.progress().value(), eaten = food + Math.trunc((had * foodPercent) / 100), marks = game.extension(Fortune_1.fortunes);
    if (hurryAnger > 0) {
        game
            .extension(CityStrain_1.cityStrains)
            .forCity(city)
            .hurry(hurryAnger * (0, hurry_1.hurryAngerTurns)(city, game));
    }
    marks.add(city, Fortune_1.HAPPY_TURNS, happyTurns);
    buildingMarks(choice).forEach(([name, amount]) => marks.add(city, name, amount));
    if (eaten !== 0) {
        growth.add(new Yields_1.Food(Math.max(-had, eaten), EVENT));
    }
    if (growth.size() + populationChange > 0) {
        for (let left = Math.abs(populationChange); left > 0; left--) {
            populationChange > 0 ? growth.grow(EVENT) : growth.shrink(EVENT);
        }
    }
    if (revoltTurns > 0) {
        const temper = game.extension(CityTemper_1.cityTempers).forCity(city);
        temper.setUnrest(temper.unrest() + revoltTurns);
    }
    if (culture > 0) {
        game.extension(CultureStore_1.cultureStores).forCity(city).add(culture);
    }
};
/** And what it does only where it's one city that it's felt in. */
const changeOne = (choice, city, game) => {
    var _a, _b, _c, _d;
    const marks = game.extension(Fortune_1.fortunes);
    [
        ...moodMarks(choice),
        [Fortune_1.SPACE, (_a = choice.spaceProductionMod) !== null && _a !== void 0 ? _a : 0],
    ].forEach(([name, amount]) => marks.add(city, name, amount));
    Object.entries((_b = choice.freeSpecialistCounts) !== null && _b !== void 0 ? _b : {}).forEach(([kind, count]) => {
        const great = greatPeopleTable_1.greatPeopleTable.find(({ settled }) => settled.key === kind);
        if (great === undefined) {
            marks.add(city, `${Fortune_1.SPECIALIST}${kind}`, count);
            return;
        }
        // As those are who have settled there.
        for (let left = count; left > 0; left--) {
            (0, greatPeople_1.addJoined)(city, great.kind, game);
        }
    });
    if (((_c = choice.buildingChange) !== null && _c !== void 0 ? _c : 0) < 0) {
        const lost = (0, buildings_1.buildingsIn)(city, game).find(({ kind }) => kind.key === choice.buildingClass);
        (_d = game.cityImprovements
            .getByCity(city)
            .find((building) => building instanceof lost.building)) === null || _d === void 0 ? void 0 : _d.destroy();
    }
};
const changeEverywhere = (choice, player, game) => {
    var _a;
    return [
        ...moodMarks(choice),
        [Fortune_1.SPACE, (_a = choice.spaceProductionMod) !== null && _a !== void 0 ? _a : 0],
    ].forEach(([name, amount]) => game.extension(Fortune_1.fortunes).add(player, name, amount));
};
const changeTile = (choice, happening, game) => {
    const tile = happening.tile();
    if (tile === null || !(0, scene_1.isSomewhere)((0, eventTable_1.eventCalled)(happening.event()))) {
        return;
    }
    const { featureChange = 0, featureType, improvementChange = 0, improvementType, plotExtraYields = {}, routeChange = 0, routeType, } = choice, take = (isOne) => game.tileImprovements
        .getByTile(tile)
        .filter((each) => isOne(each) !== null)
        .forEach((each) => game.rules.process(Removed_1.default, tile, each));
    if (featureChange > 0) {
        const { feature } = (0, choices_1.featureCalled)(featureType);
        game.terrainFeatures.register(new feature(tile.terrain()));
    }
    else if (featureChange < 0) {
        // Lost to nobody's gain, along with whatever's made of it.
        game.terrainFeatures
            .getByTerrain(tile.terrain())
            .forEach((feature) => {
            var _a;
            const key = (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.key;
            if (key !== undefined) {
                game.rules.process(FeatureCleared_1.default, tile, key, null);
            }
        });
    }
    if (improvementChange > 0) {
        new ((0, choices_1.improvementCalled)(improvementType).improvement)(tile, game.rules);
    }
    else if (improvementChange < 0) {
        take(improvementTable_1.knownImprovement);
    }
    if (routeChange > 0) {
        const { improvement } = improvementTable_1.routeTable.find(({ entry }) => entry.key === routeType);
        if (!game.tileImprovements
            .getByTile(tile)
            .some((each) => each instanceof improvement)) {
            new improvement(tile, game.rules);
        }
    }
    else if (routeChange < 0) {
        take(improvementTable_1.knownRoute);
    }
    Object.entries(plotExtraYields).forEach(([kind, amount]) => game.extension(Fortune_1.fortunes).add(tile, `${Fortune_1.YIELD}${kind.toLowerCase()}`, amount));
    (0, forgetYields_1.forgetYields)(game, tile);
};
const changeUnits = (choice, happening, game) => {
    var _a, _b, _c;
    const player = happening.player(), unit = happening.unit(), { disbandUnit, numFreeUnits = 0, unitClass, unitExperience = 0, unitImmobileTurns = 0, } = choice, given = [
        ...Object.entries((_a = choice.unitCombatPromotions) !== null && _a !== void 0 ? _a : {}).map(([kind, key]) => ({ isIt: 'combatType', key, kind })),
        ...Object.entries((_b = choice.unitClassPromotions) !== null && _b !== void 0 ? _b : {}).map(([kind, key]) => ({ isIt: 'class', key, kind })),
    ];
    if (unitClass !== undefined) {
        const where = (_c = (0, choices_1.cityOf)(choice, happening)) !== null && _c !== void 0 ? _c : (0, capitalChanged_1.capitalOf)(player, Buildings_1.Palace, game.cityImprovements);
        if (where !== null) {
            (0, spawnUnits_1.spawnUnits)(player, where.tile(), Array.from({ length: numFreeUnits }, () => (0, training_1.unitFor)(player, unitClass).unit), game.rules);
        }
    }
    // Those they have, and those they come to.
    given.forEach(({ isIt, key, kind }) => {
        game.extension(Fortune_1.fortunes).add(player, `${Fortune_1.PROMOTION}${kind}:${key}`, 1);
        game.units
            .getByPlayer(player)
            .filter((each) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(each)) === null || _a === void 0 ? void 0 : _a[isIt]) === kind; })
            .forEach((each) => (0, promotions_1.grantPromotion)(each, (0, promotionTable_1.promotionOf)(key), 'event', {
            ruleRegistry: game.rules,
            unitImprovementRegistry: game.unitImprovements,
        }));
    });
    if (unit === null || unit.destroyed()) {
        return;
    }
    if (unitExperience > 0) {
        unit.setDamage(0);
        (0, experience_1.gainExperience)(unit, unitExperience, 'event', (0, experience_1.experienceDependencies)(game), { modified: false });
    }
    if (unitImmobileTurns > 0) {
        // Held twice, it's until the later of the two.
        game
            .extension(Fortune_1.fortunes)
            .add(unit, Fortune_1.HELD_UNTIL, Math.max(0, game.turn.value() +
            unitImmobileTurns -
            (0, Fortune_1.fortuneOf)(unit, Fortune_1.HELD_UNTIL, game)));
        unit.moves().set(0);
    }
    if (disbandUnit) {
        unit.destroy();
    }
};
/** What players come to think of each other. */
const changeMinds = (choice, happening, game) => {
    const player = happening.player(), other = happening.other(), { attitudeModifier, ourAttitudeModifier, theirEnemyAttitudeModifier } = choice, think = (holder, toward, amount) => {
        if (amount) {
            (0, memory_1.remember)(game, holder, toward, amount > 0 ? 'EventGoodToUs' : 'EventBadToUs', Math.abs(amount));
        }
    };
    if (other === null) {
        return;
    }
    think(player, other, ourAttitudeModifier);
    think(other, player, attitudeModifier);
    const enemy = theirEnemyAttitudeModifier === undefined ? null : (0, attitude_1.worstEnemyOf)(other, game);
    if (enemy !== null && enemy !== player) {
        think(enemy, player, theirEnemyAttitudeModifier);
        think(player, enemy, theirEnemyAttitudeModifier);
    }
};
const convert = (choice, happening, game) => {
    const { convertOtherCities = 0, convertOwnCities = 0 } = choice;
    [
        [happening.player(), convertOwnCities],
        [happening.other(), convertOtherCities],
    ].forEach(([player, count]) => {
        if (count === 0) {
            return;
        }
        const cities = (0, choices_1.unconverted)(player, choice, happening, game);
        for (let left = count; left > 0 && cities.length > 0; left--) {
            const city = (0, scene_1.oneOf)(cities, game);
            cities.splice(cities.indexOf(city), 1);
            (0, spread_1.giveReligion)(city, (0, religionTable_1.religionCalled)(happening.religion()), game);
        }
    });
};
/**
 * Does all that the choice the tables call `key` does about `happening`, and then whatever may come of it. The engine
 *  emits `event:chosen` with the happening, the choice, the gold it came to, whether it only came of another, and
 *  whether a person was asked and chose it.
 */
const carryOut = (key, happening, game, isFurther, isAsked) => {
    var _a, _b, _c, _d, _e;
    const choice = (0, eventTable_1.choiceCalled)(key), player = happening.player(), other = happening.other(), { espionagePoints = 0, freeUnitSupport = 0, inflationMod = 0 } = choice, cities = (0, choices_1.citiesOf)(choice, happening, game), city = (0, choices_1.cityOf)(choice, happening), learnt = (0, choices_1.advanceFor)(choice, happening, game), gold = pay(choice, happening, game);
    if (espionagePoints !== 0 && other !== null) {
        const dossier = game.extension(Dossier_1.dossiers).open(player, other);
        espionagePoints > 0
            ? dossier.gain(espionagePoints)
            : dossier.spend(-espionagePoints);
    }
    learn(choice, happening, game);
    game.extension(Fortune_1.fortunes).add(player, Fortune_1.INFLATION, inflationMod);
    game.extension(Fortune_1.fortunes).add(player, Fortune_1.FREE_UNITS, freeUnitSupport);
    if (choice.bonusRevealed !== undefined) {
        game
            .extension(Fortune_1.fortunes)
            .add(player, `${Fortune_1.REVEALED}${choice.bonusRevealed}`, 1);
        (0, forgetYields_1.forgetYields)(game, ...((_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []));
    }
    cities.forEach((each) => changeCity(choice, each, game));
    if (city) {
        changeOne(choice, city, game);
    }
    else {
        changeEverywhere(choice, player, game);
    }
    changeTile(choice, happening, game);
    changeUnits(choice, happening, game);
    convert(choice, happening, game);
    changeMinds(choice, happening, game);
    game.cities.getByPlayer(player).forEach((each) => (0, settle_1.settle)(each, game));
    if (choice.pickOtherPlayerCity && city) {
        (0, settle_1.settle)(city, game);
    }
    game.engine.emit('event:chosen', happening, key, {
        gold,
        isAsked,
        isFurther,
        learnt,
    });
    Object.entries((_c = choice.additionalEvents) !== null && _c !== void 0 ? _c : {}).forEach(([further, percent]) => {
        if ((0, choices_1.mayChoose)(further, happening, game) &&
            Math.floor(game.rng() * 100) < percent) {
            carryOut(further, happening, game, true, false);
        }
    });
    // What goes on happening where it did, unless that was the end of it.
    if (Math.floor(game.rng() * 100) >= ((_e = (_d = choice.clearEvents) === null || _d === void 0 ? void 0 : _d[key]) !== null && _e !== void 0 ? _e : 0)) {
        eventTable_1.eventTable
            .filter(({ prereqEvents }) => prereqEvents === null || prereqEvents === void 0 ? void 0 : prereqEvents.includes(key))
            .forEach((event) => game.extension(Happening_1.happenings).register(new Happening_1.default(event.key, player, game.turn.value() + 1, {
            building: null,
            city: happening.city(),
            other: null,
            otherCity: null,
            religion: null,
            tile: happening.tile(),
            unit: null,
        })));
    }
};
const choose = (key, happening, game, isAsked = false) => carryOut(key, happening, game, false, isAsked);
exports.choose = choose;
exports.default = exports.choose;
//# sourceMappingURL=carryOut.js.map