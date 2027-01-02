import {
  AttitudeEntry,
  fade,
  forgetPlayer,
  remember,
  setRemembered,
} from '@civ-clone/base-attitude';
import {
  TURNS,
  WAR_SUCCESS,
  feelsAtLeast,
  shareFavouriteCivic,
  shareWar,
} from '../lib/attitude';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import Struck from '../../nuclear/Rules/Struck';
import Tile from '@civ-clone/core-world/Tile';
import { areEnemies } from '../lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { breakPeace } from '../lib/wars';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { hasMet } from '../lib/hasMet';
import { haveOpenBorders } from '../lib/borders';
import { hidesNationality } from '../../unit/lib/territory';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { stateReligionOf } from '../../religion/lib/religions';
import { temperOf } from '../lib/leaders';

/** What a battle won counts for in a war, and a city taken. */
const WON_ATTACKING = defines.WAR_SUCCESS_ATTACKING,
  WON_DEFENDING = defines.WAR_SUCCESS_DEFENDING,
  CITY_TAKEN = defines.WAR_SUCCESS_CITY_CAPTURING,
  STRUCK = defines.WAR_SUCCESS_NUKE;

// What leaders come to hold for and against each other (`lib/attitude`): by the turn, and as things are done.
export const getRules = (
  game: Game
): (
  | BattleFought
  | Captured
  | Created
  | DeclaredWar
  | Struck
  | Defeated
  | TurnStart
)[] => {
  const others = (...except: Player[]): Player[] =>
      civilizations(game.players.entries(), game.rules).filter(
        (player) => !except.includes(player)
      ),
    // One turn more of something, or for what wears off as it came, one fewer without it.
    count = (
      holder: Player,
      toward: Player,
      cause: string,
      is: boolean,
      wearsOff = false
    ): void => {
      if (is) {
        remember(game, holder, toward, cause, 1);
      } else if (wearsOff) {
        remember(game, holder, toward, cause, -1, { least: 0 });
      }
    },
    startAgain = (player: Player, other: Player): void =>
      [
        [player, other],
        [other, player],
      ].forEach(([holder, toward]) =>
        [TURNS.war, TURNS.peace].forEach((cause) =>
          setRemembered(game, holder, toward, cause, 0)
        )
      ),
    gain = (winner: Player, loser: Player, by: number): void => {
      if (!isBarbarian(winner) && !isBarbarian(loser)) {
        remember(game, winner, loser, WAR_SUCCESS, by);
      }
    };

  return [
    new TurnStart(
      'civ4-diplomacy:player/turn-start/attitude',
      new Priority(new Low().value() - 1),
      new Criterion((player: Player): boolean => !isBarbarian(player)),
      new Effect((player: Player): void => {
        const decays = temperOf(player).memoryDecays ?? {},
          ours = stateReligionOf(player, game);

        fade(game, player, (entry: AttitudeEntry): number =>
          decays[entry.cause()] > 0 && game.rng() * decays[entry.cause()] < 1
            ? Math.max(0, entry.value() - 1)
            : entry.value()
        );

        others(player)
          .filter((other) => hasMet(player, other, game))
          .forEach((other): void => {
            const theirs = stateReligionOf(other, game),
              atWar = areEnemies(player, other, game);

            count(player, other, TURNS.war, atWar);
            count(player, other, TURNS.peace, !atWar);
            count(
              player,
              other,
              TURNS.openBorders,
              haveOpenBorders(player, other, game)
            );
            count(
              player,
              other,
              TURNS.sharedWar,
              shareWar(player, other, game)
            );
            count(
              player,
              other,
              TURNS.sameReligion,
              ours !== null && ours === theirs,
              true
            );
            count(
              player,
              other,
              TURNS.otherReligion,
              ours !== null && theirs !== null && ours !== theirs,
              true
            );
            count(
              player,
              other,
              TURNS.favouriteCivic,
              shareFavouriteCivic(player, other, game),
              true
            );
          });
      })
    ),

    // How long they've been at peace, or war, begins again as either does, and so does who has the better of it as a war does.
    new Created(
      'civ4-diplomacy:interaction/created/count-again',
      new Criterion(
        (interaction: Interaction): boolean =>
          interaction instanceof Peace || interaction instanceof War
      ),
      new Effect((interaction: Interaction): void => {
        const [player, other] = interaction.players();

        startAgain(player, other);

        if (interaction instanceof War) {
          setRemembered(game, player, other, WAR_SUCCESS, 0);
          setRemembered(game, other, player, WAR_SUCCESS, 0);
        }
      })
    ),

    // Whoever it's declared on won't forget it, nor will their friends, if they aren't fighting them too.
    new DeclaredWar(
      'civ4-diplomacy:declared-war/remembered',
      // Nobody's blamed for what they were made to do.
      new Criterion(
        (by: Player, against: Player, forced: boolean): boolean => !forced
      ),
      new Effect((by: Player, against: Player): void => {
        if (isBarbarian(by) || isBarbarian(against)) {
          return;
        }

        remember(game, against, by, 'DeclaredWar', 1);
        others(by, against)
          .filter(
            (friend) =>
              hasMet(friend, by, game) &&
              hasMet(friend, against, game) &&
              !areEnemies(friend, against, game) &&
              feelsAtLeast(friend, against, 'Pleased', game)
          )
          .forEach((friend) =>
            remember(game, friend, by, 'DeclaredWarOnFriend', 1)
          );
      })
    ),

    new BattleFought(
      'civ4-diplomacy:unit/battle-fought/war-success',
      new Criterion(
        (winner: Unit, loser: Unit): boolean =>
          !hidesNationality(winner) && !hidesNationality(loser)
      ),
      new Effect((winner: Unit, loser: Unit, action: UnitAction): void => {
        const attacked = action.unit() === winner;

        // War's declared by the first blow, whoever it goes well for, and that counts in it.
        breakPeace(
          (attacked ? winner : loser).player(),
          (attacked ? loser : winner).player(),
          game
        );
        gain(
          winner.player(),
          loser.player(),
          attacked ? WON_ATTACKING : WON_DEFENDING
        );
      })
    ),
    // Nobody it was used on forgets a nuclear weapon, nor does anybody who wished any of them no ill.
    new Struck(
      'civ4-diplomacy:unit/struck/remembered',
      new Effect((unit: Unit, tile: Tile, struck: Player[]): void => {
        const by = unit.player(),
          victims = struck.filter((victim) => !isBarbarian(victim));

        if (isBarbarian(by)) {
          return;
        }

        victims.forEach((victim) => {
          gain(by, victim, STRUCK);
          remember(game, victim, by, 'NukedUs', 1);
        });
        others(by, ...victims)
          .filter((friend) =>
            victims.some(
              (victim) =>
                hasMet(friend, victim, game) &&
                feelsAtLeast(friend, victim, 'Cautious', game)
            )
          )
          .forEach((friend) => remember(game, friend, by, 'NukedFriend', 1));
      })
    ),
    new Captured(
      'civ4-diplomacy:city/captured/war-success',
      new Criterion(
        (city: City, captor: Player, loser: Player, cause: unknown): boolean =>
          !isRevolt(cause)
      ),
      new Effect((city: City, captor: Player, loser: Player): void => {
        breakPeace(captor, loser, game);

        // Somebody who's lost their last is out of it by now, and nothing's remembered of them.
        if (game.players.includes(loser)) {
          gain(captor, loser, CITY_TAKEN);
        }
      })
    ),
    // Whether anything is left of it isn't known until it's been taken, so that's asked last and not as the rule is chosen.
    new Captured(
      'civ4-diplomacy:city/captured/razed',
      new Priority(new Low().value() + 1),
      new Criterion(
        (city: City, captor: Player, loser: Player): boolean =>
          !isBarbarian(captor) && !isBarbarian(loser)
      ),
      new Effect((city: City, captor: Player, loser: Player): void => {
        if (!city.destroyed()) {
          return;
        }

        remember(game, loser, captor, 'RazedCity', 1);

        game
          .extension(foundedReligions)
          .entries()
          .filter((founded) => founded.holyCity() === city)
          .forEach((founded) =>
            others(captor)
              .filter(
                (player) =>
                  stateReligionOf(player, game)?.religion === founded.religion()
              )
              .forEach((player) =>
                remember(game, player, captor, 'RazedHolyCity', 1)
              )
          );
      })
    ),

    new Defeated(
      'civ4-diplomacy:player/defeated/forgotten',
      new Effect((player: Player): void => forgetPlayer(game, player))
    ),
  ];
};

export default getRules;
