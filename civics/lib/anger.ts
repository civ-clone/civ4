import { civicsOf } from './civics';
import City from '@civ-clone/core-city/City';
import { Cause } from '../../city/lib/causes';
import { Game } from '@civ-clone/core-game';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { civics } from '../../tables/civics';
import { defines } from '../../tables/defines';
import { draftAngerTurns } from './draft';
import { hurryAngerTurns } from './hurry';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

const resented = civics.filter(
  ({ civicPercentAnger }) => civicPercentAnger !== undefined
);

/** What `turns` of it left, where each time adds `each`, comes to among `size` people, in thousandths of them. */
const stillHeld = (
  turns: number,
  each: number,
  people: number,
  size: number
): number =>
  turns === 0
    ? 0
    : Math.floor(
        ((Math.floor((turns - 1) / each) + 1) *
          people *
          defines.PERCENT_ANGER_DIVISOR) /
          Math.max(1, size)
      ) + 1;

/**
 * How many of `city`'s people are unhappy at how they're governed, in thousandths of them: at being hurried or drafted,
 *  and at not having what others have, and at their ruler having defied a council.
 */
export const civicAnger = (city: City, game: Game): Cause[] => {
  const player = city.player(),
    size = game.cityGrowth.getByCity(city).size(),
    strain = game.extension(cityStrains).getByCity(city),
    own = civicsOf(player, game),
    others = game.cities.filter(
      (other) =>
        !other.destroyed() &&
        other.player() !== player &&
        !isBarbarian(other.player())
    );

  return [
    [
      stillHeld(
        strain?.hurried() ?? 0,
        hurryAngerTurns(city, game),
        defines.HURRY_POP_ANGER,
        size
      ),
      'hurried',
    ],
    [
      stillHeld(
        strain?.drafted() ?? 0,
        draftAngerTurns(),
        defines.CONSCRIPT_POP_ANGER,
        size
      ),
      'drafted',
    ],
    [
      stillHeld(
        strain?.defied() ?? 0,
        defines.DEFY_RESOLUTION_ANGER_DIVISOR,
        defines.DEFY_RESOLUTION_POP_ANGER,
        size
      ),
      'defied-council',
    ],
    ...resented.map(
      (civic): Cause => [
        own.includes(civic) || others.length === 0
          ? 0
          : Math.floor(
              (civic.civicPercentAnger! *
                others.filter((other) =>
                  civicsOf(other.player(), game).includes(civic)
                ).length) /
                others.length
            ),
        civic.key,
      ]
    ),
  ];
};

export default civicAnger;
