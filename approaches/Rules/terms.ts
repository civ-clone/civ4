import VassalTerm from '../terms/VassalTerm';
import { mayServe, serve } from '../../vassals/lib/become';
import { adoptCivics, civicsToAdopt } from '../../civics/lib/revolution';
import { adoptReligion, religionsToAdopt } from '../../religion/lib/convert';
import {
  atWarWith,
  goToWar,
  mayDeclareWar,
  promisePeace,
} from '../../diplomacy/lib/wars';
import { kindIs, termIs } from '@civ-clone/core-deal/criteria';
import { remember } from '@civ-clone/base-attitude';
import AdoptCivicTerm from '../terms/AdoptCivicTerm';
import AdvanceTerm from '@civ-clone/base-deal-term-advance/AdvanceTerm';
import Approach from '../Approach';
import ConvertTerm from '../terms/ConvertTerm';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '@civ-clone/core-deal/Deal';
import DealValid from '@civ-clone/core-deal/Rules/DealValid';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoldTerm from '@civ-clone/base-deal-term-gold/GoldTerm';
import JoinWarTerm from '../terms/JoinWarTerm';
import Player from '@civ-clone/core-player/Player';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import StopTradingTerm from '../terms/StopTradingTerm';
import Term, { TermType } from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermOffered from '@civ-clone/base-diplomacy/Rules/TermOffered';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { sharedBy, stopTrading } from '../../diplomacy/lib/stopTrading';

/** What a leader asks of a person that isn't theirs to hand over: when it still can be done, and doing it. */
export const getRules = (
  game: Game
): (DealValid | TermCarriedOut | TermInRules | TermOffered | TermValid)[] => {
  const kind = <T extends Term>(
    Type: TermType<T>,
    name: string,
    isValid: (term: T) => boolean,
    carryOut: (term: T) => void
  ): (TermCarriedOut | TermInRules | TermValid)[] => [
    new TermInRules(
      `civ4-approaches:term/in-rules/${name}`,
      kindIs(Type),
      new Effect((): boolean => true)
    ),
    new TermValid(
      `civ4-approaches:term/valid/${name}`,
      termIs(Type),
      new Effect((term: Term): boolean => isValid(term as T))
    ),
    new TermCarriedOut(
      `civ4-approaches:term/carried-out/${name}`,
      termIs(Type),
      new Effect((term: Term): void => carryOut(term as T))
    ),
  ];

  return [
    ...[AdvanceTerm, GoldTerm, RightOfPassageTerm].map(
      (Type) =>
        new TermInRules(
          `civ4-approaches:term/in-rules/${Type.name}`,
          kindIs(Type),
          new Effect((): boolean => true)
        )
    ),
    // What a leader comes with is its own to choose: nothing that two people may offer each other says anything of it.
    new TermOffered(
      'civ4-approaches:term/offered/by-leaders',
      new Criterion(
        (term: Term, deal: unknown, offer: unknown): boolean =>
          offer instanceof Approach
      ),
      new Effect((): boolean => true)
    ),
    ...kind(
      AdoptCivicTerm,
      'adopt-civic',
      (term) =>
        civicsToAdopt(term.from(), game).some(
          ({ key }) => key === term.civic()
        ),
      (term) => void adoptCivics(term.from(), [term.civic()], game)
    ),
    ...kind(
      ConvertTerm,
      'convert',
      (term) => religionsToAdopt(term.from(), game).includes(term.religion()),
      (term) => void adoptReligion(term.from(), term.religion(), game)
    ),
    ...kind(
      JoinWarTerm,
      'join-war',
      // For as long as there's a war to join, and somebody to fight.
      (term) =>
        atWarWith(term.to(), game).includes(term.against()) &&
        mayDeclareWar(term.from(), term.against(), game),
      (term): void => {
        if (goToWar(term.from(), term.against(), game)) {
          remember(game, term.against(), term.to(), 'HiredWarAlly', 1);
        }
      }
    ),
    ...kind(
      StopTradingTerm,
      'stop-trading',
      (term) => sharedBy(term.from(), term.against(), game).length > 0,
      (term): void => {
        stopTrading(term.from(), term.against(), game);
        remember(game, term.against(), term.to(), 'HiredTradeEmbargo', 1);
      }
    ),
    ...kind(
      VassalTerm,
      'vassal',
      (term) =>
        mayServe(term.from(), term.to(), game) &&
        areEnemies(term.from(), term.to(), game) === term.surrendering(),
      (term) => void serve(term.from(), term.to(), game)
    ),
    // A war that's broken out since is the end of it, unless it's to end one.
    new DealValid(
      'civ4-approaches:deal/valid/at-peace',
      new Criterion(
        (deal: Deal, putAs: unknown): boolean => putAs instanceof Approach
      ),
      new Effect(
        (deal: Deal): boolean =>
          deal
            .terms()
            .some(
              (term) => term instanceof VassalTerm && term.surrendering()
            ) || !areEnemies(deal.by(), deal.other(), game)
      )
    ),
    // Somebody who's been given what they asked for, or demanded, keeps the peace from then on, as does whoever gave it.
    new TermCarriedOut(
      'civ4-approaches:term/carried-out/peace-promised',
      new Criterion(
        (term: Term, deal: Deal, putAs: unknown): boolean =>
          putAs instanceof Approach &&
          ['AskForHelp', 'DemandTribute'].includes(putAs.why())
      ),
      new Effect((term: Term): void =>
        promisePeace(term.to(), term.from(), game)
      )
    ),
    // Whoever's given an advance thanks them for it, and everybody else makes a note of it.
    new TermCarriedOut(
      'civ4-approaches:term/carried-out/advance-remembered',
      termIs(AdvanceTerm),
      new Effect((term: Term): void => {
        remember(game, term.to(), term.from(), 'TradedTechToUs', 1);

        civilizations(game.players.entries(), game.rules)
          .filter(
            (other: Player) =>
              other !== term.to() && hasMet(other, term.to(), game)
          )
          .forEach((other: Player) =>
            remember(game, other, term.to(), 'ReceivedTechFromAny', 1)
          );
      })
    ),
  ];
};

export default getRules;
