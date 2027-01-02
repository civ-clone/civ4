import VassalTerm from '../terms/VassalTerm';
import { mayServe } from '../../vassals/lib/become';
import { wouldServe, wouldSurrender } from '../../vassals/lib/willing';
import { Approaching, Errand } from './Approaching';
import {
  advancesFor,
  keepsAdvance,
  knowsTrading,
  mayAskForPeace,
} from '../../diplomacy/lib/trading';
import { assetsOf, powerOf } from '../../power/lib/power';
import { atWarWith, mayDeclareWar, planFor } from '../../diplomacy/lib/wars';
import {
  AttitudeLevel,
  attitudeLevel,
  attitudeLevels,
  worstEnemyOf,
} from '../../diplomacy/lib/attitude';
import { haveOpenBorders, knowsOpenBorders } from '../../diplomacy/lib/borders';
import AdoptCivicTerm from '../terms/AdoptCivicTerm';
import AdvanceTerm from '@civ-clone/base-deal-term-advance/AdvanceTerm';
import { ApproachKind } from '../Approach';
import ConvertTerm from '../terms/ConvertTerm';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import GoldTerm from '@civ-clone/base-deal-term-gold/GoldTerm';
import JoinWarTerm from '../terms/JoinWarTerm';
import Player from '@civ-clone/core-player/Player';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import StopTradingTerm from '../terms/StopTradingTerm';
import Term from '@civ-clone/core-deal/Term';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { civicsToAdopt } from '../../civics/lib/revolution';
import { defines } from '../../tables/defines';
import { foundedAs, stateReligionOf } from '../../religion/lib/religions';
import { hasCivic } from '../../civics/lib/civics';
import { peopleOf } from '../../score/lib/score';
import { religionsToAdopt } from '../../religion/lib/convert';
import { remembered } from '@civ-clone/base-attitude';
import { temperOf } from '../../diplomacy/lib/leaders';
import { wouldOpenBorders } from '../../diplomacy/Rules/Player/openBorders';

/** What nobody's asked for, of the gold they have, and the least a demand is worth making for. */
const LEFT_TO_THEM = 50;

/** From which turn on a player's thought to have any gold put by that they could do without. */
const PUTS_BY_FROM = 40;

/** What leaders come to people with, in the order they think of it. */
export const getRules = (game: Game): Approaching[] => {
  const errand = (
      name: string,
      why: ApproachKind,
      terms: (leader: Player, person: Player) => Term[],
      when: Pick<Errand, 'atWar' | 'often'> = {}
    ): Approaching =>
      new Approaching(
        `civ4-approaches:approaching/${name}`,
        new Effect(
          (leader: Player, person: Player): Errand => ({
            why,
            ...when,
            deal: (): Deal | null => {
              const put = terms(leader, person);

              return put.length === 0 ? null : new Deal(leader, person, ...put);
            },
          })
        )
      ),
    // One of them, as luck has it.
    any = <T>(of: T[]): T[] =>
      of.length === 0 ? [] : [of[Math.floor(game.rng() * of.length)]],
    eitherKnows = (
      leader: Player,
      person: Player,
      what: Parameters<typeof knowsTrading>[1]
    ): boolean =>
      [leader, person].some((player) => knowsTrading(player, what, game)),
    isAbove = (
      leader: Player,
      person: Player,
      level: string | undefined
    ): boolean =>
      attitudeLevels.indexOf(attitudeLevel(leader, person, game)) >
      attitudeLevels.indexOf((level ?? 'Friendly') as AttitudeLevel),
    // Whether it's in a way to make demands of them.
    mayDemand = (leader: Player, person: Player): boolean =>
      // Refused, it may come to war, and there has to be a way for that to end.
      mayAskForPeace(leader, person, game) &&
      mayDeclareWar(leader, person, game) &&
      planFor(leader, person, game) === null &&
      powerOf(person, game) < powerOf(leader, game) &&
      !isAbove(leader, person, temperOf(leader).demandTributeAttitudeThreshold),
    // What somebody like them would do well to have put by, and so most likely has.
    goldPutBy = (player: Player): number =>
      game.turn.value() < PUTS_BY_FROM
        ? 0
        : Math.floor(
            (3 * game.cities.getByPlayer(player).length +
              Math.floor(peopleOf(player, game) / 3) +
              Math.floor(game.turn.value() / 2)) *
              (atWarWith(player, game).length > 0 ? 1.5 : 1)
          );

  return [
    errand(
      'surrender',
      'Surrender',
      (leader, person) =>
        wouldSurrender(leader, person, game)
          ? [new VassalTerm(leader, person, true)]
          : [],
      { atWar: true, often: 'PeaceTreaty' }
    ),
    errand('religion', 'ReligionPressure', (leader, person) => {
      const known = stateReligionOf(leader, game),
        religion = known && foundedAs(known, game);

      return religion && religionsToAdopt(person, game).includes(religion)
        ? [new ConvertTerm(person, leader, religion)]
        : [];
    }),
    errand('civic', 'CivicPressure', (leader, person) => {
      const favourite = temperOf(leader).favoriteCivic;

      return favourite !== undefined &&
        hasCivic(leader, ({ key }) => key === favourite, game) &&
        civicsToAdopt(person, game).some(({ key }) => key === favourite)
        ? [new AdoptCivicTerm(person, leader, favourite)]
        : [];
    }),
    errand('join-war', 'JoinWar', (leader, person) =>
      // Nobody asks it of those who've turned on them.
      ['DeclaredWar', 'HiredWarAlly'].some(
        (cause) => remembered(game, leader, person, cause) > 0
      )
        ? []
        : any(
            atWarWith(leader, game).filter(
              (enemy) =>
                // Nor for one they'd have no way to end.
                mayAskForPeace(enemy, person, game) &&
                mayDeclareWar(person, enemy, game)
            )
          ).map((enemy) => new JoinWarTerm(person, leader, enemy))
    ),
    errand('stop-trading', 'StopTrading', (leader, person) => {
      const enemy = worstEnemyOf(leader, game);

      return enemy !== null &&
        enemy !== person &&
        game.extension(agreements).getByPlayers(person, enemy).length > 0
        ? [new StopTradingTerm(person, leader, enemy)]
        : [];
    }),
    errand('give-help', 'GiveHelp', (leader, person) =>
      eitherKnows(leader, person, 'techTrading') &&
      assetsOf(person, game) < assetsOf(leader, game) / 2 &&
      isAbove(leader, person, temperOf(leader).noGiveHelpAttitudeThreshold)
        ? any(
            advancesFor(leader, person, game).filter(
              (advance) => !keepsAdvance(leader, person, advance, game)
            )
          ).map((advance) => new AdvanceTerm(leader, person, advance))
        : []
    ),
    errand('ask-for-help', 'AskForHelp', (leader, person) =>
      eitherKnows(leader, person, 'techTrading') &&
      assetsOf(person, game) > assetsOf(leader, game) / 2
        ? any(advancesFor(person, leader, game)).map(
            (advance) => new AdvanceTerm(person, leader, advance)
          )
        : []
    ),
    errand('demand-gold', 'DemandTribute', (leader, person) => {
      if (
        !eitherKnows(leader, person, 'goldTrading') ||
        !mayDemand(leader, person)
      ) {
        return [];
      }

      const [treasury] = game.playerTreasuries
          .getByPlayer(person)
          .filter((treasury) => treasury.yield() === Gold),
        gold = Math.min(
          Math.floor(treasury?.value() ?? 0) - LEFT_TO_THEM,
          goldPutBy(person)
        ),
        asked = gold - (gold % defines.DIPLOMACY_VALUE_REMAINDER);

      return asked > LEFT_TO_THEM ? [new GoldTerm(person, leader, asked)] : [];
    }),
    errand('demand-advance', 'DemandTribute', (leader, person) =>
      eitherKnows(leader, person, 'techTrading') && mayDemand(leader, person)
        ? any(
            advancesFor(person, leader, game).filter((advance) =>
              // Not what nobody but them has, which it would look too bold to ask for.
              civilizations(game.players.entries(), game.rules).some(
                (other) =>
                  other !== person &&
                  game.playerResearch.getByPlayer(other).completed(advance)
              )
            )
          ).map((advance) => new AdvanceTerm(person, leader, advance))
        : []
    ),
    errand('open-borders', 'OpenBorders', (leader, person) =>
      [leader, person].some((player) => knowsOpenBorders(player, game)) &&
      !haveOpenBorders(leader, person, game) &&
      wouldOpenBorders(leader, person, game)
        ? [
            new RightOfPassageTerm(leader, person),
            new RightOfPassageTerm(person, leader),
          ]
        : []
    ),
    errand(
      'vassalage',
      'Vassalage',
      (leader, person) =>
        mayServe(leader, person, game) && wouldServe(leader, person, game)
          ? [new VassalTerm(leader, person, false)]
          : [],
      { often: 'PermanentAlliance' }
    ),
  ];
};

export default getRules;
