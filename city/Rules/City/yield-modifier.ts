import {
  commerceModifiers,
  productionModifiers,
  sharesOf,
  tradeModifiers,
} from '../../lib/modifiers';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import { Production, Trade } from '../../Yields';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { inDisorder } from '../../lib/inDisorder';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { yieldTypes } from '../../lib/yieldTypes';

const commerceKinds = ['gold', 'research', 'culture', 'espionage'] as const;

/** What a city's buildings add to what it makes: to its production, and to each thing its commerce has been shared out to. */
export const getRules = (game: Game): YieldModifier[] => [
  new YieldModifier(
    'civ4-city:city/yield-modifier/production',
    new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] =>
      sharesOf(
        reduceYield(base, Production),
        productionModifiers(
          city,
          (game.cityBuilds.getByCity(city)?.building()?.item() ?? null) as
            | typeof Buildable
            | null,
          game
        )
      )
        .filter(([, amount]) => amount !== 0)
        .map(([source, amount]) => new Production(amount, source))
    )
  ),

  // All of its commerce, before it is.
  new YieldModifier(
    'civ4-city:city/yield-modifier/trade',
    new High(),
    new Effect((city: City, yields: Yield[]): Yield[] =>
      sharesOf(reduceYield(yields, Trade), tradeModifiers(city, game))
        .filter(([, amount]) => amount !== 0)
        .map(([source, amount]) => new Trade(amount, source))
    )
  ),

  // After the commerce is shared out, and to a hundredth, as that is.
  new YieldModifier(
    'civ4-city:city/yield-modifier/commerce',
    new Low(),
    new Effect((city: City, yields: Yield[]): Yield[] =>
      commerceKinds.flatMap((kind) =>
        sharesOf(
          Math.round(
            reduceYield(yields, yieldTypes[kind] as typeof Yield) * 100
          ),
          commerceModifiers(city, kind, game)
        )
          .filter(([, hundredths]) => hundredths !== 0)
          .map(
            ([source, hundredths]) =>
              new yieldTypes[kind](hundredths / 100, source)
          )
      )
    )
  ),

  // Last of all: a city in disorder makes nothing of them, whatever they're from.
  new YieldModifier(
    'civ4-city:city/yield-modifier/disorder',
    new Priority(5000),
    new Effect((city: City, yields: Yield[]): Yield[] =>
      inDisorder(city, yields, game)
        ? commerceKinds
            .map(
              (kind) =>
                new yieldTypes[kind](
                  -reduceYield(yields, yieldTypes[kind] as typeof Yield),
                  'disorder'
                )
            )
            .filter((each) => each.value() !== 0)
        : []
    )
  ),
];

export default getRules;
