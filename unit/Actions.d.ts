import { WorkerJob } from './WorkerJob';
import {
  Pillage as SharedPillage,
  Unload as SharedUnload,
} from '@civ-clone/library-unit/Actions';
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
export declare class BuildCamp extends WorkerJob {}
export declare class BuildCottage extends WorkerJob {}
export declare class BuildFarm extends WorkerJob {}
export declare class BuildFishingBoats extends WorkerJob {}
export declare class BuildForestPreserve extends WorkerJob {}
export declare class BuildFort extends WorkerJob {}
export declare class BuildLumbermill extends WorkerJob {}
export declare class BuildOffshorePlatform extends WorkerJob {}
export declare class BuildPasture extends WorkerJob {}
export declare class BuildPlantation extends WorkerJob {}
export declare class BuildQuarry extends WorkerJob {}
export declare class BuildWatermill extends WorkerJob {}
export declare class BuildWell extends WorkerJob {}
export declare class BuildWhalingBoats extends WorkerJob {}
export declare class BuildWindmill extends WorkerJob {}
export declare class BuildWinery extends WorkerJob {}
export declare class BuildWorkshop extends WorkerJob {}
export declare class RemoveForest extends WorkerJob {}
export declare class RemoveJungle extends WorkerJob {}
export declare class ScrubFallout extends WorkerJob {}
/** Pillages at once, for one move, where the other games take the rest of the turn. */
export declare class Pillage extends SharedPillage {
  perform(...args: unknown[]): void;
}
/** Wakes whoever is aboard, to go ashore with what moves they have left, where in the other games they're rested. */
export declare class Unload extends SharedUnload {
  perform(): void;
}
