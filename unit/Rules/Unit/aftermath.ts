import { Attack, CaptureCity, Disembark, Move } from '../../Actions';
import {
  BattleFought,
  Retreated,
  Unopposed,
} from '@civ-clone/base-unit-action-attack/Attack';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { unitEntry } from '../../unitTable';
import { isUndefended, takeAll, takesCities } from '../../lib/capture';
import { StepGame, stepCost } from '../../lib/stepCost';
import Action from '@civ-clone/core-unit/Action';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import {
  CountedGame,
  countedEachTurn,
} from '@civ-clone/base-unit-orders/countedEachTurn';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { Air, Land } from '../../Types';
import { CityBombarded } from '../../BombardCity';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { batter, cityDefence } from '../../../culture/lib/defence';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Player from '@civ-clone/core-player/Player';
import { SneakAttack } from '@civ-clone/library-unit/Actions';
import Unit from '@civ-clone/core-unit/Unit';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import { canDefend } from '../../lib/battle';
import { isAnimal } from '../../lib/barbarians';
import { leaveWith } from '../../lib/moves';
import { isPromoted, promoted } from '../../lib/modifiers';

const attacks = countedEachTurn('civ4-unit:attacks');

/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
export const mayAttackAgain = (
  unit: Unit,
  game: CountedGame & Pick<Game, 'unitImprovements'>
): boolean => attacks.of(unit, game) === 0 || isPromoted(unit, 'blitz', game);

/** Whether `unit` can wear down `city`: it has the guns for it, has yet to attack this turn, and there's something left to wear. */
export const canBombard = (unit: Unit, city: City, game: Game): boolean =>
  (unitEntry(unit)?.bombardRate ?? 0) > 0 &&
  !(unit instanceof Air) &&
  !game.transports.hasUnit(unit) &&
  mayAttackAgain(unit, game) &&
  city.player() !== unit.player() &&
  areEnemies(unit.player(), city.player(), game) &&
  cityDefence(city, true, game) > 0;

/** What comes of an attack: what it costs, and the winner of a tile's last battle going in. */
export const getRules = (
  game: Game & StepGame
): (
  | CityBombarded
  | BattleFought
  | Captured
  | Destroyed
  | Moved
  | Retreated
  | Unopposed
)[] => {
  // What each attack began with, as a winner that goes in pays for the step and not for the attack.
  const began = new WeakMap<Action, number>();

  return [
    new BattleFought(
      'civ4-unit:unit/battle-fought/attacked',
      new Effect((winner: Unit, loser: Unit, action: Action): void => {
        began.set(action, action.unit().moves().value());
        attacks.add(action.unit(), game);
      })
    ),
    new CityBombarded(
      'civ4-unit:unit/city-bombarded',
      new Effect((unit: Unit, city: City): void => {
        const entry = unitEntry(unit);

        batter(
          city,
          (entry?.bombardRate ?? 0) + promoted(unit, 'bombardRateChange', game),
          entry?.ignoreBuildingDefense === true,
          game
        );
        attacks.add(unit, game);
        leaveWith(unit, unit.moves().value() - 1);
        game.engine.emit(
          'city:bombarded',
          city,
          unit,
          cityDefence(city, true, game)
        );
      })
    ),
    new Retreated(
      'civ4-unit:unit/retreated/attacked',
      new Effect((unit: Unit, from: Unit, to: unknown, action: Action): void =>
        attacks.add(action.unit(), game)
      )
    ),
    new Destroyed(
      'civ4-unit:unit/destroyed/forget-attacks',
      new Effect((unit: Unit): void => attacks.forget(unit, game))
    ),

    // There's no battle with those who can't fight: whoever comes has them (`aftermath`, below). It's an attack all the
    //  same.
    new Unopposed(
      'civ4-unit:unit/unopposed',
      new Criterion((unit: Unit, defender: Unit, action: Action): boolean =>
        game.units
          .getByTile(action.to())
          .every(
            (other) =>
              !canDefend(other) || !isSeenBy(other, unit.player(), game.rules)
          )
      ),
      new Effect((unit: Unit, defender: Unit, action: Action): boolean => {
        began.set(action, unit.moves().value());
        attacks.add(unit, game);
        game.rules.process(Moved, unit, action);

        return true;
      })
    ),

    new Moved(
      'civ4-unit:unit/moved/aftermath',
      // After all else that comes of the attack, such as the war it began.
      new Low(),
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          (action instanceof Attack || action instanceof SneakAttack) &&
          !unit.destroyed()
      ),
      new Effect((unit: Unit, action: Action): void => {
        const from = action.from(),
          to = action.to(),
          moves = began.get(action),
          city = game.cities.getByTile(to);

        if (
          moves === undefined ||
          !isUndefended(to, unit, game) ||
          to.isLand() !== unit instanceof Land ||
          (city !== null && !takesCities(unit)) ||
          // It goes onto what it has emptied, which an animal wouldn't onto what it hasn't.
          (!isAnimal(unit) && !canEnter(unit, to, from, game.rules))
        ) {
          leaveWith(
            unit,
            unit.moves().value() -
              Math.max(0, stepCost(unit, from, to, game) - 1)
          );

          return;
        }

        unit.moves().set(moves);
        unit.setActive(true);

        if (city === null) {
          takeAll(unit, to, game);
        }

        unit.action(
          city !== null && city.player() !== unit.player()
            ? new CaptureCity(from, to, unit, city, game.rules)
            : from.isWater() && game.transports.hasUnit(unit)
            ? new Disembark(
                from,
                to,
                unit,
                game.transports.getByUnit(unit).transport(),
                game.rules
              )
            : new Move(from, to, unit, game.rules)
        );
      })
    ),

    // Whoever takes a city has those left in it.
    new Captured(
      'civ4-unit:city/captured/capture-units',
      new High(),
      new Effect((city: City, captor: Player): void => {
        const by = game.units
          .getByTile(city.tile())
          .find(
            (unit) =>
              unit.player() === captor && unitEntry(unit)?.invisible !== true
          );

        if (by !== undefined) {
          takeAll(by, city.tile(), game);
        }
      })
    ),
  ];
};

export default getRules;
