import { leaveWith } from './lib/moves';
import * as Improvements from '../improvements/TileImprovements';
import {
  BuildingCamp,
  BuildingCottage,
  BuildingFarm,
  BuildingFishingBoats,
  BuildingForestPreserve,
  BuildingFort,
  BuildingLumbermill,
  BuildingOffshorePlatform,
  BuildingPasture,
  BuildingPlantation,
  BuildingQuarry,
  BuildingWatermill,
  BuildingWell,
  BuildingWhalingBoats,
  BuildingWindmill,
  BuildingWinery,
  BuildingWorkshop,
  RemovingForest,
  RemovingJungle,
  ScrubbingFallout,
} from './Busy';
import { WorkerJob, WorkerJobType, workerJob } from './WorkerJob';
import FeatureCleared from '../improvements/Rules/FeatureCleared';
import {
  Pillage as SharedPillage,
  Unload as SharedUnload,
} from '@civ-clone/library-unit/Actions';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { knownImprovement } from '../improvements/improvementTable';

export {
  AbortMove,
  Activate,
  Attack,
  Automate,
  BuildMine,
  BuildRailroad,
  BuildRoad,
  CaptureCity,
  Disband,
  Disembark,
  Embark,
  Explore,
  Fortify,
  FoundCity,
  GoTo,
  Move,
  NoOrders,
  RailroadTo,
  RoadTo,
  Sleep,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
} from '@civ-clone/library-unit/Actions';

export class BuildCamp extends WorkerJob {}
export class BuildCottage extends WorkerJob {}
export class BuildFarm extends WorkerJob {}
export class BuildFishingBoats extends WorkerJob {}
export class BuildForestPreserve extends WorkerJob {}
export class BuildFort extends WorkerJob {}
export class BuildLumbermill extends WorkerJob {}
export class BuildOffshorePlatform extends WorkerJob {}
export class BuildPasture extends WorkerJob {}
export class BuildPlantation extends WorkerJob {}
export class BuildQuarry extends WorkerJob {}
export class BuildWatermill extends WorkerJob {}
export class BuildWell extends WorkerJob {}
export class BuildWhalingBoats extends WorkerJob {}
export class BuildWindmill extends WorkerJob {}
export class BuildWinery extends WorkerJob {}
export class BuildWorkshop extends WorkerJob {}

export class RemoveForest extends WorkerJob {}
export class RemoveJungle extends WorkerJob {}
export class ScrubFallout extends WorkerJob {}

(
  [
    [BuildCamp, BuildingCamp, Improvements.Camp],
    [BuildCottage, BuildingCottage, Improvements.Cottage],
    [BuildFarm, BuildingFarm, Improvements.Farm],
    [BuildFishingBoats, BuildingFishingBoats, Improvements.FishingBoats],
    [BuildForestPreserve, BuildingForestPreserve, Improvements.ForestPreserve],
    [BuildFort, BuildingFort, Improvements.Fort],
    [BuildLumbermill, BuildingLumbermill, Improvements.Lumbermill],
    [
      BuildOffshorePlatform,
      BuildingOffshorePlatform,
      Improvements.OffshorePlatform,
    ],
    [BuildPasture, BuildingPasture, Improvements.Pasture],
    [BuildPlantation, BuildingPlantation, Improvements.Plantation],
    [BuildQuarry, BuildingQuarry, Improvements.Quarry],
    [BuildWatermill, BuildingWatermill, Improvements.Watermill],
    [BuildWell, BuildingWell, Improvements.Well],
    [BuildWhalingBoats, BuildingWhalingBoats, Improvements.WhalingBoats],
    [BuildWindmill, BuildingWindmill, Improvements.Windmill],
    [BuildWinery, BuildingWinery, Improvements.Winery],
    [BuildWorkshop, BuildingWorkshop, Improvements.Workshop],
  ] as [WorkerJobType, typeof Busy, typeof TileImprovement][]
).forEach(([Job, BusyRule, Improvement]) =>
  workerJob(Job, BusyRule, (unit, action) => {
    // Put where it goes, in place of what was there, by the `Built` rules.
    new Improvement(unit.tile(), action.ruleRegistry());

    if (knownImprovement(Improvement)?.build?.kill) {
      unit.destroy();
    }
  })
);

(
  [
    [RemoveForest, RemovingForest, 'Forest'],
    [RemoveJungle, RemovingJungle, 'Jungle'],
    [ScrubFallout, ScrubbingFallout, 'Fallout'],
  ] as [WorkerJobType, typeof Busy, string][]
).forEach(([Job, BusyRule, feature]) =>
  workerJob(Job, BusyRule, (unit, action) => {
    action
      .ruleRegistry()
      .process(FeatureCleared, unit.tile(), feature, unit.player());
  })
);

/** Pillages at once, for one move, where the other games take the rest of the turn. */
export class Pillage extends SharedPillage {
  perform(...args: unknown[]): void {
    const unit = this.unit(),
      left = unit.moves().value() - 1;

    super.perform(...args);
    leaveWith(unit, left);
  }
}

/** Wakes whoever is aboard, to go ashore with what moves they have left, where in the other games they're rested. */
export class Unload extends SharedUnload {
  perform(): void {
    const ship = this.unit() as Unit & ITransport;

    ship.setWaiting();
    ship.cargo().forEach((unit: Unit): void => unit.activate());
    this.ruleRegistry().process(Moved, ship, this);
  }
}
