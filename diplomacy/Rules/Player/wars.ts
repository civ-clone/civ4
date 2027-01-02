import { isVassal } from '../../../vassals/lib/vassals';
import { TURNS, attitudeLevel, feelsAtLeast } from '../../lib/attitude';
import {
  atWarWith,
  endWar,
  enemiesOf,
  goToWar,
  mayDeclareWar,
  oddsAgainst,
  peacePrice,
  plan,
  planFor,
  plansOf,
  warWorth,
  willTalk,
} from '../../lib/wars';
import { costOf, commerceOf } from '../../../computer-player/lib/means';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { WarAim } from '../../WarPlan';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { isComputer } from '../../lib/isComputer';
import { levelNumbers } from '../../../difficulty/level';
import { mayAskForPeace } from '../../lib/trading';
import { remembered } from '@civ-clone/base-attitude';
import { shareLand } from '../../lib/land';
import { temperOf } from '../../lib/leaders';

/** How many turns a computer player gets ready for a war before it declares it. */
const READY_AFTER: Record<WarAim, number> = {
  joined: 0,
  limited: 5,
  total: 10,
};

/** How many turns into a war of its own choosing a computer player thinks of calling it off. */
const HAD_ENOUGH_AFTER: Record<WarAim, number> = {
  joined: 20,
  limited: 30,
  total: 40,
};

/** How many turns a war with a person, who may never ask for peace, keeps a computer player from choosing another. */
const KEPT_BUSY_FOR = HAD_ENOUGH_AFTER.total;

/** The most of its commerce a computer player may be paying out, for a war to be something it can afford. */
const AFFORDS_WAR_AT = 0.8;

/** When computer players go to war, and when two of them have had enough of one. How readily is each leader's own. */
export const getRules = (
  game: Game
): (Created | DeclaredWar | Defeated | TurnStart)[] => {
  const isOurs = (player: Player): boolean => isComputer(player, game),
    // Whether there's a way for a war between the two to be ended.
    mayEnd = (player: Player, other: Player): boolean =>
      isOurs(other) || mayAskForPeace(player, other, game),
    // One with a person that has gone on and on is theirs to end.
    dragsOn = (player: Player, other: Player): boolean =>
      !isOurs(other) &&
      remembered(game, player, other, TURNS.war) >= KEPT_BUSY_FOR,
    // Once in `turns`, on average, as luck has it.
    once = (turns: number | undefined): boolean =>
      turns !== undefined && turns > 0 && game.rng() * turns < 1,
    // The best of those `player` might go for, or nobody.
    best = (player: Player, candidates: Player[]): Player | null =>
      candidates
        .map((other): [Player, number] => [
          other,
          warWorth(player, other, game),
        ])
        .filter(([, worth]) => worth > 0)
        .sort(([, one], [, other]) => other - one)[0]?.[0] ?? null,
    // Those `player`'s feelings about them don't hold it back from, this time. Nobody a person plays in a game where
    //  they can't ask for peace: there'd be no way to end it.
    fairGame = (player: Player, held: number): Player[] => {
      const nerve = Math.max(0, Math.floor(game.rng() * 100) - held),
        probs = temperOf(player).noWarAttitudeProbs ?? {};

      return civilizations(game.players.entries(), game.rules).filter(
        (other) =>
          other !== player &&
          mayEnd(player, other) &&
          mayDeclareWar(player, other, game) &&
          game.cities.getByPlayer(other).length > 0 &&
          nerve >= (probs[attitudeLevel(player, other, game)] ?? 0)
      );
    },
    within =
      (
        player: Player,
        percent: number | undefined,
        allies: (other: Player) => Player[] = () => []
      ) =>
      (other: Player): boolean =>
        oddsAgainst(player, other, game, allies(other)) < (percent ?? 0) / 100,
    choose = (player: Player): void => {
      const temper = temperOf(player),
        isNear = (other: Player): boolean => shareLand(player, other, game),
        commerce = commerceOf(player, game);

      if (
        costOf(player, game) > AFFORDS_WAR_AT * commerce ||
        game.rng() * 100 >= levelNumbers(game.difficulty).aiDeclareWarProb ||
        game.rng() < 0.25
      ) {
        return;
      }

      const settleOn = (other: Player | null, aim: WarAim): void => {
        if (other !== null) {
          plan(player, other, aim, game);
        }
      };

      if (once(temper.maxWarRand)) {
        const candidates = fairGame(player, 0);

        settleOn(
          best(
            player,
            candidates.filter(
              (other) =>
                isNear(other) &&
                within(player, temper.maxWarNearbyPowerRatio)(other)
            )
          ) ??
            best(
              player,
              candidates.filter(within(player, temper.maxWarDistantPowerRatio))
            ),
          'total'
        );
      } else if (once(temper.limitedWarRand)) {
        settleOn(
          best(
            player,
            fairGame(player, 10).filter(
              (other) =>
                isNear(other) &&
                within(player, temper.limitedWarPowerRatio)(other)
            )
          ),
          'limited'
        );
      } else if (once(temper.dogpileWarRand)) {
        settleOn(
          best(
            player,
            fairGame(player, 20).filter(
              (other) =>
                isNear(other) &&
                enemiesOf(other, game).length > 0 &&
                within(player, 100, (victim) => enemiesOf(victim, game))(other)
            )
          ),
          'joined'
        );
      }
    },
    carryOut = (player: Player): void =>
      plansOf(player, game).forEach((each): void => {
        const other = each.against();

        if (
          atWarWith(player, game).includes(other) ||
          game.turn.value() - each.value() < READY_AFTER[each.aim()]
        ) {
          return;
        }

        // Much may have changed since: they've grown, or become friends.
        if (
          feelsAtLeast(player, other, 'Friendly', game) ||
          oddsAgainst(player, other, game, enemiesOf(other, game)) > 1.2 ||
          !goToWar(player, other, game)
        ) {
          game.interactions.unregister(each);
        }
      }),
    // Two computer players have a way out of it once both will hear of one. Whoever is much keener than the other pays for it,
    //  as far as they can.
    callOff = (player: Player): void => {
      const temper = temperOf(player);

      // Who serves somebody has no say in it, and a peace with whoever they serve is theirs too.
      if (isVassal(player, game)) {
        return;
      }

      atWarWith(player, game)
        .filter((other) => isOurs(other) && !isVassal(other, game))
        .forEach((other): void => {
          const ours = planFor(player, other, game),
            hadEnough =
              ours === null
                ? once(temper.contactRands?.PeaceTreaty)
                : once(temper.makePeaceRand) &&
                  game.turn.value() - ours.value() >
                    READY_AFTER[ours.aim()] + HAD_ENOUGH_AFTER[ours.aim()];

          if (
            !hadEnough ||
            !willTalk(player, other, game) ||
            !willTalk(other, player, game)
          ) {
            return;
          }

          const asked = peacePrice(player, other, game),
            [payer, paid] = asked < 0 ? [player, other] : [other, player],
            [from, to] = [payer, paid].map((each) =>
              game.playerTreasuries.getByPlayerAndType(each, Gold)
            ),
            price = Math.min(
              Math.abs(asked),
              Math.max(0, Math.floor(from.value()))
            );

          if (price > 0) {
            from.subtract(price);
            to.add(price);
          }

          endWar(player, other, game);
        });
    };

  return [
    new TurnStart(
      'civ4-diplomacy:player/turn-start/wars',
      // Once what everybody feels, and has to spend, this turn is known.
      new Priority(new Low().value() + 1),
      new Criterion(
        (player: Player): boolean =>
          isOurs(player) && game.cities.getByPlayer(player).length > 0
      ),
      new Effect((player: Player): void => {
        carryOut(player);
        callOff(player);

        if (
          plansOf(player, game).every((each) =>
            dragsOn(player, each.against())
          ) &&
          // One that can't be ended doesn't keep them from any other, nor one that isn't.
          !enemiesOf(player, game).some(
            (other) => mayEnd(player, other) && !dragsOn(player, other)
          )
        ) {
          choose(player);
        }
      })
    ),
    // Somebody attacked by whoever they meant to attack has a war they didn't choose after all.
    new DeclaredWar(
      'civ4-diplomacy:declared-war/plan-off',
      new Effect((by: Player, against: Player): void => {
        const theirs = planFor(against, by, game);

        if (theirs !== null) {
          game.interactions.unregister(theirs);
        }
      })
    ),
    // However peace came about, by a deal it may be, nobody goes on with what they'd planned.
    new Created(
      'civ4-diplomacy:interaction/created/plans-off',
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Peace
      ),
      new Effect((interaction: Interaction): void => {
        const [player, other] = interaction.players();

        [planFor(player, other, game), planFor(other, player, game)].forEach(
          (each) => each && game.interactions.unregister(each)
        );
      })
    ),
    new Defeated(
      'civ4-diplomacy:player/defeated/plans-off',
      new Effect((player: Player): void =>
        game.players
          .entries()
          .flatMap((each) => plansOf(each, game))
          .filter((each) => [each.planner(), each.against()].includes(player))
          .forEach((each) => game.interactions.unregister(each))
      )
    ),
  ];
};

export default getRules;
