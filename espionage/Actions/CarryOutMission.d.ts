import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import { MissionOffer } from '../lib/missions';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** What one mission is called among the rest: what it is, and what it's done to. */
export declare const missionKey: ({
  mission,
  target,
}: Pick<MissionOffer, 'mission' | 'target'>) => string;
/** A spy does one of what they could where they are: whichever is chosen. */
export declare class CarryOutMission extends Action {
  static readonly transient: string[];
  private _game;
  private _offers;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    offers: MissionOffer[],
    game: Game
  );
  /** What there is to choose from: a page asks for it with what else it says of each, so it isn't among the keys. */
  offers(): MissionOffer[];
  forUnit(unit: Unit): Action;
  /** `choice` is one of theirs by its `missionKey`: without one that is, nothing's done. */
  perform(choice?: string): void;
}
export default CarryOutMission;
