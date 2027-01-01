import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonJoinedYield from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { greatPeoplePoints } from '../../lib/points';
import { greatPeopleTable } from '../../greatPeopleTable';
import { makes, makesBesides } from '../../../city/lib/specialists';
import { yieldsOf } from '../../../city/lib/yieldTypes';

export const getRules = (
  game: Game
): (GreatPersonJoinedYield | YieldRule)[] => [
  new YieldRule(
    'civ4-great-people:city/yield/points',
    new Effect((city: City): Yield[] =>
      greatPeoplePoints(city, game).map(
        ([Points, amount]) => new Points(amount, 'great-people')
      )
    )
  ),

  // Those who have settled, who are as good as any specialist at what their kind are good at, and more.
  ...greatPeopleTable.map(
    ({ kind, settled }) =>
      new GreatPersonJoinedYield(
        `civ4-great-people:great-person/joined-yield/${settled.key}`,
        new Criterion(
          (city: City, Kind: typeof GreatPerson): boolean => Kind === kind
        ),
        new Effect(
          (city: City, Kind: typeof GreatPerson, count: number): Yield[] => {
            const made = makes(city, { entry: settled }, game);

            Object.entries(makesBesides(city, game)).forEach(
              ([type, amount]) => {
                made[type] = (made[type] ?? 0) + amount;
              }
            );

            return yieldsOf(
              Object.fromEntries(
                Object.entries(made).map(([type, amount]) => [
                  type,
                  amount * count,
                ])
              ),
              settled.key
            );
          }
        )
      )
  ),
];

export default getRules;
