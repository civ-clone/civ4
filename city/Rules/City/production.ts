import { isCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';
import { percentOf, productionModifiers } from '../../lib/modifiers';
import BuildOverflow from '@civ-clone/core-city-build/Rules/BuildOverflow';
import Buildable, { IBuildable } from '@civ-clone/core-city-build/Buildable';
import BuildingCancelled from '@civ-clone/core-city-build/Rules/BulidingCancelled';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Production } from '../../Yields';
import ProductionChanged from '@civ-clone/core-city-build/Rules/ProductionChanged';
import Yield from '@civ-clone/core-yield/Yield';
import { cityWorks } from '../../CityWorks';
import { knownBuilding } from '../../../buildings/buildingTable';
import { inDisorder } from '../../lib/inDisorder';

const itemOf = (cityBuild: CityBuild): typeof Buildable | null =>
  (cityBuild.building()?.item() ?? null) as typeof Buildable | null;

/** What a city makes in a turn of its own, by what it's building: all that can be left over of something cheaper than that. */
const madeThisTurn = new WeakMap<CityBuild, number>();

/** What a turn's production does, in Civilization IV: it goes into what the city is building, or is kept for the next thing. */
export const produce =
  (game: Game) =>
  (production: Production, city: City, yields: Yield[]): void => {
    if (inDisorder(city, yields, game)) {
      return;
    }

    const cityBuild = game.cityBuilds.getByCity(city),
      item = itemOf(cityBuild),
      works = game.extension(cityWorks),
      made = production.value(),
      percent = percentOf(productionModifiers(city, item, game));

    // What nobody's told what to do with is lost, but for what was over before, and the first turn's after the city was
    //  beaten to what it was building, as nobody has had the chance to say.
    if (item === null) {
      if (
        cityBuild.cleared()?.reason === 'unavailable' &&
        !works.getByCity(city)?.idle()
      ) {
        const has = works.forCity(city);

        has.takeSpare();
        has.addSpare(Math.floor((made * 100) / Math.max(1, percent)));
        has.setIdle(true);
      }

      return;
    }

    // It has gone elsewhere already, but something else may be waiting its turn.
    if (isCapitalization(item)) {
      cityBuild.check();

      return;
    }

    const spare = works.getByCity(city)?.takeSpare() ?? 0;

    madeThisTurn.set(cityBuild, made - Math.floor((spare * percent) / 100));
    cityBuild.add(production);
    works.forCity(city).setBegun(item, cityBuild.progress().value());
    works.forCity(city).setIdle(false);
    cityBuild.check();
  };

export const getRules = (
  game: Game
): (
  | BuildOverflow
  | BuildingCancelled
  | BuildingComplete
  | Captured
  | Destroyed
  | ProductionChanged
)[] => {
  const works = () => game.extension(cityWorks),
    // What a city moves on to by itself, for which nothing asks `ProductionChanged`.
    resume = (cityBuild: CityBuild): void => {
      const item = itemOf(cityBuild),
        begun =
          item === null
            ? 0
            : works().getByCity(cityBuild.city())?.begun(item) ?? 0;

      if (item !== null && begun !== cityBuild.progress().value()) {
        cityBuild.progress().set(begun);
      }
    },
    drop = (city: City): void => {
      const has = works().getByCity(city);

      if (has !== null) {
        works().unregister(has);
      }
    };

  return [
    // What's over goes in with the next turn's, whatever that is, less what the city added to it for this: no more than
    //  this cost, or a whole turn's.
    new BuildOverflow(
      'civ4-city:city/build-overflow/keep',
      new Effect(
        (
          cityBuild: CityBuild,
          built: IBuildable,
          progress: number,
          cost: number
        ): number => {
          const city = cityBuild.city(),
            item = built as unknown as typeof Buildable,
            over = Math.min(
              Math.max(cost, madeThisTurn.get(cityBuild) ?? 0),
              progress - cost
            ),
            kept = Math.floor(
              (over * 100) /
                Math.max(1, percentOf(productionModifiers(city, item, game)))
            );

          works().getByCity(city)?.forget(item);

          if (kept > 0) {
            works().forCity(city).addSpare(kept);
          }

          return 0;
        }
      )
    ),

    // Each thing is kept as far as the city had got with it.
    new ProductionChanged(
      'civ4-city:city/production-changed/resume',
      new Effect(
        (
          cityBuild: CityBuild,
          from: IBuildable | null,
          to: IBuildable,
          progress: number
        ): number =>
          from === to
            ? progress
            : works()
                .getByCity(cityBuild.city())
                ?.begun(to as unknown as typeof Buildable) ?? 0
      )
    ),
    new BuildingComplete(
      'civ4-city:city/building-complete/resume',
      new Low(),
      new Effect(resume)
    ),
    // Nobody goes back to what there can be no more of, even should it be lost.
    new BuildingComplete(
      'civ4-city:city/building-complete/forget-limited',
      new Effect((cityBuild: CityBuild, built: unknown): void => {
        const item = (built as { constructor: unknown })
            .constructor as typeof Buildable,
          limit = knownBuilding(item as never)?.limit ?? null;

        if (limit !== null) {
          (limit === 'nation'
            ? game.cities.getByPlayer(cityBuild.city().player())
            : game.cities.entries()
          ).forEach((city) => works().getByCity(city)?.forget(item));
        }
      })
    ),
    new BuildingCancelled(
      'civ4-city:city/building-cancelled/resume',
      new Low(),
      new Effect(resume)
    ),

    new Captured(
      'civ4-city:city/captured/drop-works',
      new Effect((city: City): void => drop(city))
    ),
    new Destroyed(
      'civ4-city:city/destroyed/drop-works',
      new Effect((city: City): void => drop(city))
    ),
  ];
};

export default getRules;
