import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import {
  AgreementEnding,
  breakOff,
  makeAgreement,
} from '@civ-clone/core-agreement/agreeing';
import {
  AgreementEnded,
  AgreementLength,
} from '@civ-clone/core-agreement/Rules';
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
import { isComputer } from '../../lib/isComputer';
import { planFor } from '../../lib/wars';
import { remember, remembered } from '@civ-clone/base-attitude';
import { refusesFor } from '../../lib/trading';
import { temperOf } from '../../lib/leaders';

/** What runs over time does until somebody has had enough of it. */
const FOR_GOOD = 100000;

/** Whether `player`'s leader would have its borders open to `other`. */
export const wouldOpenBorders = (
  player: Player,
  other: Player,
  game: Game
): boolean =>
  planFor(player, other, game) === null &&
  remembered(game, player, other, 'CancelledOpenBorders') === 0 &&
  !refusesFor(player, other, 'openBordersRefuseAttitudeThreshold', game);

/** `player` and `other` open their borders to each other, until one of them has had enough of it. */
export const openBordersBetween = (
  player: Player,
  other: Player,
  game: Game
): void =>
  void makeAgreement(
    game,
    new Deal(
      player,
      other,
      new RightOfPassageTerm(player, other),
      new RightOfPassageTerm(other, player)
    )
  );

/** Computer players open their borders to each other, and close them again to those they've come to like less. */
export const getRules = (
  game: Game
): (AgreementEnded | AgreementLength | TurnStart)[] => {
  const isOurs = (player: Player): boolean => isComputer(player, game),
    isPassage = (agreement: Agreement): boolean =>
      agreement.running().some((term) => term instanceof RightOfPassageTerm);

  return [
    new AgreementLength(
      'civ4-diplomacy:agreement/length',
      // Whatever else is settled at once along with them, such as peace.
      new Criterion((deal: Deal): boolean =>
        deal
          .terms()
          .filter((term) => term.runs())
          .every((term) => term instanceof RightOfPassageTerm)
      ),
      new Effect((): number => FOR_GOOD)
    ),
    new TurnStart(
      'civ4-diplomacy:player/turn-start/open-borders',
      new Priority(new Low().value() + 1),
      new Criterion(isOurs),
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
              isOurs(other) &&
              hasMet(player, other, game) &&
              !areEnemies(player, other, game) &&
              [player, other].some((each) => knowsOpenBorders(each, game)) &&
              !haveOpenBorders(player, other, game) &&
              game.rng() * turns < 1 &&
              wouldOpenBorders(player, other, game) &&
              wouldOpenBorders(other, player, game)
          )
          .forEach((other) => openBordersBetween(player, other, game));
      })
    ),
    new AgreementEnded(
      'civ4-diplomacy:agreement/ended/open-borders',
      new Criterion(
        (agreement: Agreement, { reason }: AgreementEnding): boolean =>
          reason === 'broken-off' && isPassage(agreement)
      ),
      new Effect(
        (agreement: Agreement, { brokenBy }: AgreementEnding): void => {
          const other = agreement.players().find((each) => each !== brokenBy)!,
            broken = game.extension(brokenAgreements);

          remember(game, other, brokenBy!, 'CancelledOpenBorders', 1);

          // They had no end but this, so closing them again is no promise broken, which everybody would think the less of
          //  them for.
          if (
            agreement
              .running()
              .every((term) => term instanceof RightOfPassageTerm)
          ) {
            broken.unregister(...broken.brokenBy(brokenBy!, other).slice(-1));
          }
        }
      )
    ),
  ];
};

export default getRules;
