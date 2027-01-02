import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Escorts, { follow } from './Strategies/Escorts';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import StrategyPriority from '@civ-clone/core-strategy/Rules/Priority';
import { RESERVE, RESERVE_PER_CITY } from './Rules/Player/ruling';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import registerGreatPeople from './greatPeople';
import Envoys from './Strategies/Envoys';
import Founders from './Strategies/Founders';
import NuclearWeapons from './Strategies/NuclearWeapons';
import Refuge from './Strategies/Refuge';
import SeaWorkers from './Strategies/SeaWorkers';
import Sieges from './Strategies/Sieges';
import Spies from './Strategies/Spies';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { Game, defaultGame } from '@civ-clone/core-game';
import { register as registerPersonality } from './personality';
import judging from './Rules/Player/judging';
import roles from './Rules/Unit/roles';
import ruling from './Rules/Player/ruling';

/** The most units a computer player pays to upgrade in a turn. */
export const UPGRADES_A_TURN = 2;

export const register = (game: Game): void => {
  registerPersonality(game);
  game.rules.register(
    // Before whatever else a unit in a city would be told to.
    new StrategyPriority(
      'civ4-computer-player:strategy/priority/errands-first',
      new Criterion((action: PlayerAction, strategy: Strategy): boolean =>
        [
          Envoys,
          Escorts,
          Founders,
          NuclearWeapons,
          Refuge,
          SeaWorkers,
          Sieges,
          Spies,
        ].some((Type) => strategy instanceof Type)
      ),
      new Effect(() => new High())
    ),
    // Once all that comes of the move has: the village they came to is theirs, and not whoever's who comes after them.
    new Moved(
      'civ4-computer-player:unit/moved/escort',
      new Priority(new Low().value() + 1),
      new Criterion((unit: Unit): boolean => !unit.destroyed()),
      new Effect((unit: Unit, action: Action): void =>
        follow(unit, action.from(), game)
      )
    ),
    ...judging(game),
    ...roles(),
    ...ruling(game)
  );
  game.strategies.register(
    new Envoys(game),
    new Escorts(game),
    new NuclearWeapons(game),
    new Refuge(game),
    new SeaWorkers(game),
    new Sieges(game),
    new Spies(game)
  );
  registerGreatPeople(game);
  // Once all else is paid for: what's kept back isn't spent on it.
  game.strategies.register(
    new UpgradeUnits(
      game.rules,
      game.cities,
      game.units,
      game.playerTreasuries,
      {
        reserve: (cities: number): number =>
          RESERVE + RESERVE_PER_CITY * cities,
        aTurn: UPGRADES_A_TURN,
      }
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
