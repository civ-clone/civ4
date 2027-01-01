import { WorkerJob } from './WorkerJob';
import {
  Pillage as SharedPillage,
  Unload as SharedUnload,
} from '@civ-clone/library-unit/Actions';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Action from '@civ-clone/core-unit/Action';
import Unit from '@civ-clone/core-unit/Unit';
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
/** Goes aboard a ship that's in the same port, which is as good as asleep until it's told otherwise. */
export declare class BoardShip extends Action {
  private _transport;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    transport: ITransport,
    ruleRegistry: RuleRegistry
  );
  perform(): void;
}
/**
 * Puts whoever is aboard a ship in port ashore, where they stand guard like anybody else. At sea it only wakes them, to go
 *  ashore with what moves they have left, where in the other games they're rested.
 */
export declare class Unload extends SharedUnload {
  perform(): void;
}
