import { buildingFortunes } from '../../../events/Fortune';
import { citizensAs, freeIn, makes, makesBesides } from '../../lib/specialists';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import { Production } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { cityWorks } from '../../CityWorks';
import { specialistTable } from '../../specialistTable';
import { workingIn } from '../../../buildings/lib/buildings';
import { yieldTypes, yieldsOf } from '../../lib/yieldTypes';

/** What the yield of production in hand is called among a city's. */
export const SPARE = 'spare';

/** What a city makes before anything multiplies it. */
export const getRules = (
  game: Pick<
    Game,
    | 'cities'
    | 'cityImprovements'
    | 'extension'
    | 'playerResearch'
    | 'specialists'
  >
): YieldRule[] => [
  new YieldRule(
    'civ4-city:city/yield/worked-tiles',
    new Priority(0), // X High
    new Effect((city: City): Yield[] => {
      const rules = city.tileYieldRules();

      return city
        .tilesWorked()
        .entries()
        .flatMap((tile) =>
          city.tileYields(tile, rules).map(
            (tileYield: Yield) =>
              new (tileYield.constructor as typeof Yield)(
                tileYield.value(),
                `${tile.id()}: ${tileYield
                  .values()
                  .map(([, provider]) => provider)
                  .join('-')}`
              )
          )
        );
    })
  ),

  new YieldRule(
    'civ4-city:city/yield/specialists',
    new Effect((city: City): Yield[] =>
      specialistTable.flatMap((known) => {
        const own = citizensAs(city, known, game),
          count = own + freeIn(city, known, game),
          made = makes(city, known, game),
          besides = own === 0 ? {} : makesBesides(city, game);

        return count === 0
          ? []
          : yieldsOf(
              Object.fromEntries(
                [...new Set([made, besides].flatMap(Object.keys))].map(
                  (kind) => [
                    kind,
                    (made[kind] ?? 0) * count +
                      ((besides as typeof made)[kind] ?? 0) * own,
                  ]
                )
              ),
              known.specialist.name
            );
      })
    )
  ),

  // Not the culture, which goes by who built each.
  new YieldRule(
    'civ4-city:city/yield/buildings',
    new Effect((city: City): Yield[] =>
      workingIn(city, game).flatMap(({ building, entry, kind }) => [
        ...yieldsOf(
          { ...entry.yieldChanges, ...entry.commerceChanges },
          building.name
        ),
        // And what has come of one since, which is its city's for good.
        ...buildingFortunes(city, kind.key, game)
          .filter(([name]) => name in yieldTypes)
          .flatMap(([name, amount]) =>
            yieldsOf({ [name]: amount }, building.name)
          ),
      ])
    )
  ),

  new YieldRule(
    'civ4-city:city/yield/spare-production',
    new Effect((city: City): Yield[] => {
      const spare = game.extension(cityWorks).getByCity(city)?.spare() ?? 0;

      return spare > 0 ? [new Production(spare, SPARE)] : [];
    })
  ),
];

export default getRules;
