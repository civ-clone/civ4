import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import {
  AgreementEnding,
  breakOff,
  makeAgreement,
} from '@civ-clone/core-agreement/agreeing';
import {
  AgreementEnded,
  AgreementLength,
} from '@civ-clone/core-agreement/Rules';
import { attitudeLevel, attitudeLevels } from '../../lib/attitude';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { areEnemies } from '../../lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../../tables/defines';
import { hasMet } from '../../lib/hasMet';
import { haveOpenBorders, knowsOpenBorders } from '../../lib/borders';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { planFor } from '../../lib/wars';
import { remember, remembered } from '@civ-clone/base-attitude';
import { temperOf } from '../../lib/leaders';

/** What runs over time does until somebody has had enough of it. */
const FOR_GOOD = 100000;

/** Whether `player`'s leader would have its borders open to `other`. */
export const wouldOpenBorders = (
  player: Player,
  other: Player,
  game: Game
): boolean => {
  const refuses = temperOf(player).openBordersRefuseAttitudeThreshold;

  return (
    planFor(player, other, game) === null &&
    remembered(game, player, other, 'CancelledOpenBorders') === 0 &&
    (refuses === undefined ||
      attitudeLevels.indexOf(attitudeLevel(player, other, game)) >
        attitudeLevels.findIndex((level) => level === refuses))
  );
};

/** Computer players open their borders to each other, and close them again to those they've come to like less. */
export const getRules = (
  game: Game
): (AgreementEnded | AgreementLength | TurnStart)[] => {
  const isComputer = (player: Player): boolean =>
      !isBarbarian(player) && !isHuman(player, game.clients),
    isPassage = (agreement: Agreement): boolean =>
      agreement.running().some((term) => term instanceof RightOfPassageTerm);

  return [
    new AgreementLength(
      'civ4-diplomacy:agreement/length',
      new Effect((): number => FOR_GOOD)
    ),
    new TurnStart(
      'civ4-diplomacy:player/turn-start/open-borders',
      new Priority(new Low().value() + 1),
      new Criterion(isComputer),
      new Effect((player: Player): void => {
        const turns = temperOf(player).contactRands?.OpenBorders ?? 0;

        game
          .extension(agreements)
          .getByPlayer(player)
          .filter(
            (agreement) =>
              isPassage(agreement) &&
              game.turn.value() - agreement.made() >=
                defines.PEACE_TREATY_LENGTH
          )
          .forEach((agreement): void => {
            const other = agreement.players().find((each) => each !== player)!;

            if (!wouldOpenBorders(player, other, game)) {
              breakOff(game, agreement, player);
            }
          });

        civilizations(game.players.entries(), game.rules)
          .filter(
            (other) =>
              other !== player &&
              isComputer(other) &&
              hasMet(player, other, game) &&
              !areEnemies(player, other, game) &&
              [player, other].some((each) => knowsOpenBorders(each, game)) &&
              !haveOpenBorders(player, other, game) &&
              game.rng() * turns < 1 &&
              wouldOpenBorders(player, other, game) &&
              wouldOpenBorders(other, player, game)
          )
          .forEach((other) =>
            makeAgreement(
              game,
              new Deal(
                player,
                other,
                new RightOfPassageTerm(player, other),
                new RightOfPassageTerm(other, player)
              )
            )
          );
      })
    ),
    new AgreementEnded(
      'civ4-diplomacy:agreement/ended/open-borders',
      new Criterion(
        (agreement: Agreement, { reason }: AgreementEnding): boolean =>
          reason === 'broken-off' && isPassage(agreement)
      ),
      new Effect((agreement: Agreement, { brokenBy }: AgreementEnding): void =>
        remember(
          game,
          agreement.players().find((each) => each !== brokenBy)!,
          brokenBy!,
          'CancelledOpenBorders',
          1
        )
      )
    ),
  ];
};

export default getRules;
