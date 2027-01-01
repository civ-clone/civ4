import {
  buildingsIn,
  workingFor,
  workingIn,
} from '../../buildings/lib/buildings';
import { citizensAs, freeIn } from '../../city/lib/specialists';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { GreatPersonPoints } from '@civ-clone/core-great-person/Yields';
import { civicTotal } from '../../civics/lib/civics';
import { defines } from '../../tables/defines';
import { goldenAgeApplies } from '@civ-clone/base-golden-age/goldenAge';
import { hasStateReligion } from '../../religion/lib/religions';
import { pointsTable } from '../greatPeopleTable';
import { specialistTable } from '../../city/specialistTable';
import { traitTotal } from '../../civilizations/lib/traits';

/** As what 100 becomes, how much faster `city` has great people than it would: by what's in it, its player's wonders, leader and civics, and the times. */
export const greatPeoplePercent = (city: City, game: Game): number => {
  const player = city.player();

  return Math.max(
    0,
    [
      100,
      ...workingIn(city, game).map(
        ({ entry }) => entry.greatPeopleRateModifier ?? 0
      ),
      ...workingFor(player, game).map(
        ({ entry }) => entry.globalGreatPeopleRateModifier ?? 0
      ),
      traitTotal(
        player,
        ({ greatPeopleRateModifier }) => greatPeopleRateModifier
      ),
      hasStateReligion(city, game)
        ? civicTotal(
            player,
            ({ stateReligionGreatPeopleRateModifier }) =>
              stateReligionGreatPeopleRateModifier,
            game
          )
        : 0,
      goldenAgeApplies(player, game)
        ? defines.GOLDEN_AGE_GREAT_PEOPLE_MODIFIER
        : 0,
    ].reduce((total, amount) => total + amount, 0)
  );
};

/** What `city` gathers each turn towards a great person of each kind: by its specialists, and by its wonders, even those that are no other use any more. */
export const greatPeoplePoints = (
  city: City,
  game: Game
): [Points: typeof GreatPersonPoints, amount: number][] => {
  const standing = buildingsIn(city, game),
    percent = greatPeoplePercent(city, game);

  let before = 0;

  return pointsTable
    .map(([{ entry }, Points]): [typeof GreatPersonPoints, number] => {
      const from = before;

      before =
        from +
        specialistTable
          .filter((known) => known.entry.greatPeopleUnitClass === entry.class)
          .reduce(
            (total, known) =>
              total +
              known.entry.greatPeopleRateChange! *
                (citizensAs(city, known, game) + freeIn(city, known, game)),
            0
          ) +
        standing
          .filter((known) => known.entry.greatPeopleUnitClass === entry.class)
          .reduce(
            (total, known) => total + known.entry.greatPeopleRateChange!,
            0
          );

      // Whole points, that come to what they'd all come to together.
      return [
        Points,
        Math.floor((before * percent) / 100) -
          Math.floor((from * percent) / 100),
      ];
    })
    .filter(([, amount]) => amount > 0);
};
