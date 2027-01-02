import BattleOdds from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import { CitySite } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import { Game } from '@civ-clone/core-game';
import Attacker from '@civ-clone/base-strategy-ai/Rules/Attacker';
import Expansion from '@civ-clone/base-leader-personality/Rules/Player/Expansion';
import ExplorersWanted from '@civ-clone/base-strategy-ai/Rules/ExplorersWanted';
import SettlersFirst from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import TerrainWorkersWanted from '@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted';
import UnitsWanted from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import UnitWorth from '@civ-clone/base-strategy-ai/Rules/UnitWorth';
export declare const getRules: (
  game: Game
) => (
  | BattleOdds
  | BuildPriority
  | CitySite
  | Attacker
  | Expansion
  | ExplorersWanted
  | SettlersFirst
  | TerrainJobs
  | TerrainWorkersWanted
  | TerrainWorkSite
  | UnitsWanted
  | UnitWorth
)[];
export default getRules;
