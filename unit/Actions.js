"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Unload = exports.BoardShip = exports.Pillage = exports.ScrubFallout = exports.RemoveJungle = exports.RemoveForest = exports.BuildWorkshop = exports.BuildWinery = exports.BuildWindmill = exports.BuildWhalingBoats = exports.BuildWell = exports.BuildWatermill = exports.BuildQuarry = exports.BuildPlantation = exports.BuildPasture = exports.BuildOffshorePlatform = exports.BuildLumbermill = exports.BuildFort = exports.BuildForestPreserve = exports.BuildFishingBoats = exports.BuildFarm = exports.BuildCottage = exports.BuildCamp = exports.SneakMove = exports.SneakCaptureCity = exports.SneakAttack = exports.Sleep = exports.RoadTo = exports.RailroadTo = exports.NoOrders = exports.Move = exports.GoTo = exports.FoundCity = exports.Fortify = exports.Explore = exports.Embark = exports.Disembark = exports.Disband = exports.CaptureCity = exports.BuildRoad = exports.BuildRailroad = exports.BuildMine = exports.Automate = exports.Attack = exports.Activate = exports.AbortMove = void 0;
const moves_1 = require("./lib/moves");
const Improvements = require("../improvements/TileImprovements");
const Busy_1 = require("./Busy");
const WorkerJob_1 = require("./WorkerJob");
const FeatureCleared_1 = require("../improvements/Rules/FeatureCleared");
const Actions_1 = require("@civ-clone/library-unit/Actions");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const Action_1 = require("@civ-clone/core-unit/Action");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const improvementTable_1 = require("../improvements/improvementTable");
var Actions_2 = require("@civ-clone/library-unit/Actions");
Object.defineProperty(exports, "AbortMove", { enumerable: true, get: function () { return Actions_2.AbortMove; } });
Object.defineProperty(exports, "Activate", { enumerable: true, get: function () { return Actions_2.Activate; } });
Object.defineProperty(exports, "Attack", { enumerable: true, get: function () { return Actions_2.Attack; } });
Object.defineProperty(exports, "Automate", { enumerable: true, get: function () { return Actions_2.Automate; } });
Object.defineProperty(exports, "BuildMine", { enumerable: true, get: function () { return Actions_2.BuildMine; } });
Object.defineProperty(exports, "BuildRailroad", { enumerable: true, get: function () { return Actions_2.BuildRailroad; } });
Object.defineProperty(exports, "BuildRoad", { enumerable: true, get: function () { return Actions_2.BuildRoad; } });
Object.defineProperty(exports, "CaptureCity", { enumerable: true, get: function () { return Actions_2.CaptureCity; } });
Object.defineProperty(exports, "Disband", { enumerable: true, get: function () { return Actions_2.Disband; } });
Object.defineProperty(exports, "Disembark", { enumerable: true, get: function () { return Actions_2.Disembark; } });
Object.defineProperty(exports, "Embark", { enumerable: true, get: function () { return Actions_2.Embark; } });
Object.defineProperty(exports, "Explore", { enumerable: true, get: function () { return Actions_2.Explore; } });
Object.defineProperty(exports, "Fortify", { enumerable: true, get: function () { return Actions_2.Fortify; } });
Object.defineProperty(exports, "FoundCity", { enumerable: true, get: function () { return Actions_2.FoundCity; } });
Object.defineProperty(exports, "GoTo", { enumerable: true, get: function () { return Actions_2.GoTo; } });
Object.defineProperty(exports, "Move", { enumerable: true, get: function () { return Actions_2.Move; } });
Object.defineProperty(exports, "NoOrders", { enumerable: true, get: function () { return Actions_2.NoOrders; } });
Object.defineProperty(exports, "RailroadTo", { enumerable: true, get: function () { return Actions_2.RailroadTo; } });
Object.defineProperty(exports, "RoadTo", { enumerable: true, get: function () { return Actions_2.RoadTo; } });
Object.defineProperty(exports, "Sleep", { enumerable: true, get: function () { return Actions_2.Sleep; } });
Object.defineProperty(exports, "SneakAttack", { enumerable: true, get: function () { return Actions_2.SneakAttack; } });
Object.defineProperty(exports, "SneakCaptureCity", { enumerable: true, get: function () { return Actions_2.SneakCaptureCity; } });
Object.defineProperty(exports, "SneakMove", { enumerable: true, get: function () { return Actions_2.SneakMove; } });
class BuildCamp extends WorkerJob_1.WorkerJob {
}
exports.BuildCamp = BuildCamp;
class BuildCottage extends WorkerJob_1.WorkerJob {
}
exports.BuildCottage = BuildCottage;
class BuildFarm extends WorkerJob_1.WorkerJob {
}
exports.BuildFarm = BuildFarm;
class BuildFishingBoats extends WorkerJob_1.WorkerJob {
}
exports.BuildFishingBoats = BuildFishingBoats;
class BuildForestPreserve extends WorkerJob_1.WorkerJob {
}
exports.BuildForestPreserve = BuildForestPreserve;
class BuildFort extends WorkerJob_1.WorkerJob {
}
exports.BuildFort = BuildFort;
class BuildLumbermill extends WorkerJob_1.WorkerJob {
}
exports.BuildLumbermill = BuildLumbermill;
class BuildOffshorePlatform extends WorkerJob_1.WorkerJob {
}
exports.BuildOffshorePlatform = BuildOffshorePlatform;
class BuildPasture extends WorkerJob_1.WorkerJob {
}
exports.BuildPasture = BuildPasture;
class BuildPlantation extends WorkerJob_1.WorkerJob {
}
exports.BuildPlantation = BuildPlantation;
class BuildQuarry extends WorkerJob_1.WorkerJob {
}
exports.BuildQuarry = BuildQuarry;
class BuildWatermill extends WorkerJob_1.WorkerJob {
}
exports.BuildWatermill = BuildWatermill;
class BuildWell extends WorkerJob_1.WorkerJob {
}
exports.BuildWell = BuildWell;
class BuildWhalingBoats extends WorkerJob_1.WorkerJob {
}
exports.BuildWhalingBoats = BuildWhalingBoats;
class BuildWindmill extends WorkerJob_1.WorkerJob {
}
exports.BuildWindmill = BuildWindmill;
class BuildWinery extends WorkerJob_1.WorkerJob {
}
exports.BuildWinery = BuildWinery;
class BuildWorkshop extends WorkerJob_1.WorkerJob {
}
exports.BuildWorkshop = BuildWorkshop;
class RemoveForest extends WorkerJob_1.WorkerJob {
}
exports.RemoveForest = RemoveForest;
class RemoveJungle extends WorkerJob_1.WorkerJob {
}
exports.RemoveJungle = RemoveJungle;
class ScrubFallout extends WorkerJob_1.WorkerJob {
}
exports.ScrubFallout = ScrubFallout;
[
    [BuildCamp, Busy_1.BuildingCamp, Improvements.Camp],
    [BuildCottage, Busy_1.BuildingCottage, Improvements.Cottage],
    [BuildFarm, Busy_1.BuildingFarm, Improvements.Farm],
    [BuildFishingBoats, Busy_1.BuildingFishingBoats, Improvements.FishingBoats],
    [BuildForestPreserve, Busy_1.BuildingForestPreserve, Improvements.ForestPreserve],
    [BuildFort, Busy_1.BuildingFort, Improvements.Fort],
    [BuildLumbermill, Busy_1.BuildingLumbermill, Improvements.Lumbermill],
    [
        BuildOffshorePlatform,
        Busy_1.BuildingOffshorePlatform,
        Improvements.OffshorePlatform,
    ],
    [BuildPasture, Busy_1.BuildingPasture, Improvements.Pasture],
    [BuildPlantation, Busy_1.BuildingPlantation, Improvements.Plantation],
    [BuildQuarry, Busy_1.BuildingQuarry, Improvements.Quarry],
    [BuildWatermill, Busy_1.BuildingWatermill, Improvements.Watermill],
    [BuildWell, Busy_1.BuildingWell, Improvements.Well],
    [BuildWhalingBoats, Busy_1.BuildingWhalingBoats, Improvements.WhalingBoats],
    [BuildWindmill, Busy_1.BuildingWindmill, Improvements.Windmill],
    [BuildWinery, Busy_1.BuildingWinery, Improvements.Winery],
    [BuildWorkshop, Busy_1.BuildingWorkshop, Improvements.Workshop],
].forEach(([Job, BusyRule, Improvement]) => (0, WorkerJob_1.workerJob)(Job, BusyRule, (unit, action) => {
    var _a, _b;
    // Put where it goes, in place of what was there, by the `Built` rules.
    new Improvement(unit.tile(), action.ruleRegistry());
    if ((_b = (_a = (0, improvementTable_1.knownImprovement)(Improvement)) === null || _a === void 0 ? void 0 : _a.build) === null || _b === void 0 ? void 0 : _b.kill) {
        unit.destroy();
    }
}));
[
    [RemoveForest, Busy_1.RemovingForest, 'Forest'],
    [RemoveJungle, Busy_1.RemovingJungle, 'Jungle'],
    [ScrubFallout, Busy_1.ScrubbingFallout, 'Fallout'],
].forEach(([Job, BusyRule, feature]) => (0, WorkerJob_1.workerJob)(Job, BusyRule, (unit, action) => {
    action
        .ruleRegistry()
        .process(FeatureCleared_1.default, unit.tile(), feature, unit.player());
}));
/** Pillages at once, for one move, where the other games take the rest of the turn. */
class Pillage extends Actions_1.Pillage {
    perform(...args) {
        const unit = this.unit(), left = unit.moves().value() - 1;
        super.perform(...args);
        (0, moves_1.leaveWith)(unit, left);
    }
}
exports.Pillage = Pillage;
/** Goes aboard a ship that's in the same port, which is as good as asleep until it's told otherwise. */
class BoardShip extends Action_1.default {
    constructor(from, to, unit, transport, ruleRegistry) {
        super(from, to, unit, ruleRegistry);
        this._transport = transport;
    }
    perform() {
        if (this._transport.stow(this.unit(), this.from())) {
            (0, sleepAboard_1.restow)(this.unit());
        }
    }
}
exports.BoardShip = BoardShip;
/**
 * Puts whoever is aboard a ship in port ashore, where they stand guard like anybody else. At sea it only wakes them, to go
 *  ashore with what moves they have left, where in the other games they're rested.
 */
class Unload extends Actions_1.Unload {
    perform() {
        const ship = this.unit();
        ship.setWaiting();
        ship.cargo().forEach((unit) => {
            if (ship.tile().isLand()) {
                ship.unload(unit);
            }
            unit.activate();
        });
        this.ruleRegistry().process(Moved_1.default, ship, this);
    }
}
exports.Unload = Unload;
//# sourceMappingURL=Actions.js.map