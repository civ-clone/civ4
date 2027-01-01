import Income, { IncomePart } from '@civ-clone/core-treasury/Rules/Income';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { costsOf } from '../../lib/costs';
import { totalsOf } from '../../lib/totals';

/** What a turn brings in, and what it costs. */
export const getRules = (game: Game): Income[] => [
  new Income(
    'civ4-treasury:treasury/income',
    new Effect((treasury: PlayerTreasury): IncomePart[] => {
      if (treasury.yield() !== Gold) {
        return [];
      }

      const [value] = totalsOf(
        game.cities.getByPlayer(treasury.player()),
        Gold
      );

      return [{ source: 'income', value }, ...costsOf(treasury.player(), game)];
    })
  ),
];

export default getRules;
