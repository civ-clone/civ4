import { EspionageEntry } from '../../tables/espionage';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Where a mission would be carried out, and by whom against whom. */
export interface MissionSite {
  city: City | null;
  game: Game;
  on: Player;
  player: Player;
  tile: Tile;
}
/** A mission `player` could have a spy carry out, and what it costs: with a `target` where there's more than one thing to do it to. */
export interface MissionOffer {
  cost: number;
  mission: string;
  target: string | null;
}
interface Mission {
  entry: EspionageEntry;
  /** What it could be done to there, and what each costs by itself: nothing, where there's only the one thing. */
  offers(site: MissionSite): [target: string | null, base: number][];
  carryOut(site: MissionSite, target: string | null): void;
}
/** What spies can do, but for what their player learns of somebody without any (`lib/known`). */
export declare const missions: Mission[];
export declare const missionCalled: (key: string) => Mission | null;
/** What `spy` could do where it is against `on`, whose land it's on, with what's been gathered: all there is, or only what can be paid for. */
export declare const missionsFor: (
  spy: Unit,
  on: Player,
  game: Game,
  onlyAffordable?: boolean
) => MissionOffer[];
export default missions;
