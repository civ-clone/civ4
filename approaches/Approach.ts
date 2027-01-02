import Deal from '@civ-clone/core-deal/Deal';
import Offer from '@civ-clone/base-diplomacy/Offer';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

/** Why a leader comes to somebody, by the tables' name for it. */
export type ApproachKind =
  | 'AskForHelp'
  | 'CivicPressure'
  | 'DemandTribute'
  | 'GiveHelp'
  | 'JoinWar'
  | 'OpenBorders'
  | 'ReligionPressure'
  | 'StopTrading'
  | 'Surrender'
  | 'TradeMap'
  | 'TradeTech'
  | 'Vassalage';

/**
 * What a computer player's leader has come to a person with, of its own accord: an offer like any other, which also says why
 *  it's made, as a gift and a demand for the same thing aren't refused alike.
 */
export class Approach extends Offer {
  private _why: ApproachKind;

  constructor(deal: Deal, why: ApproachKind, ...args: (RuleRegistry | Turn)[]) {
    super(deal, ...args);

    this._why = why;

    this.addKey('why');
  }

  why(): ApproachKind {
    return this._why;
  }
}

export default Approach;
