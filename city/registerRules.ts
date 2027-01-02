import freeSpecialists from './Rules/City/free-specialists';
import { isCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';
import { Game, defaultGame } from '@civ-clone/core-game';
import { Railroad, Road } from '../improvements/TileImprovements';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import { areEnemies } from '../diplomacy/lib/enemies';
import canBeWorked from './Rules/City/can-be-worked';
import canFoundCity from './Rules/Tile/can-found-city';
import cityCost from './Rules/City/cost';
import cityGrowthCost from './Rules/City/growth-cost';
import buildingHeld from './Rules/City/building-held';
import { cityRules } from '@civ-clone/base-city-lifecycle/lib/cityRules';
import cityTileYield from './Rules/Tile/city-tile-yield';
import cityYield from './Rules/City/yield';
import cityYieldModifier from './Rules/City/yield-modifier';
import featureCleared from './Rules/Tile/feature-cleared';
import found from './Rules/City/found';
import { improvementsOnly } from '@civ-clone/base-city-auto-build/lib/autoBuild';
import { inDisorder } from './lib/inDisorder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { mostCulturedIn } from '../culture/lib/cityCulture';
import { knownRoute } from '../improvements/improvementTable';
import production, { produce } from './Rules/City/production';
import { registerAvailableSpecialists } from './registerAvailableSpecialists';
import { routeTable } from '../improvements/improvementTable';
import { advanceOf } from '../science/advanceTable';
import specialistLimit from './Rules/City/specialist-limit';
import { unitEntry } from '../unit/unitTable';
import { workingIn } from '../buildings/lib/buildings';

import CityWorks from './CityWorks';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  const hasRailroads = (city: City): boolean => {
      const needs = routeTable.find(
        ({ improvement }) => improvement === Railroad
      )!.build.prereqTech;

      return (
        needs === undefined ||
        game.playerResearch
          .getByPlayer(city.player())
          .completed(advanceOf(needs))
      );
    },
    shared = cityRules('civ4-city', game, {
      autoBuildable: (buildItem) =>
        improvementsOnly(buildItem) && !isCapitalization(buildItem.item()),
      // Nobody is lost of a city that's most theirs already, or that came of its own accord.
      shrinksWhenCaptured: (city, captor, cause) =>
        !isRevolt(cause) && mostCulturedIn(city, game) !== captor,
      isHuman: (player) => isHuman(player, game.clients),
      clearedByCity: (improvement) => knownRoute(improvement) === null,
      givenToTile: [
        [Railroad, hasRailroads],
        [Road, (city) => !hasRailroads(city)],
      ],
      // Only somebody at war with them who could fight, and whom they can see.
      inTheWay: (unit, player) => {
        const entry = unitEntry(unit);

        return (
          areEnemies(unit.player(), player, game) &&
          unit.defence().value() > 0 &&
          !entry?.invisible &&
          entry?.invisibleAs === undefined
        );
      },
      // A city keeps what it had over, and its Granary what it says of what it took to grow. Ours: the original has to have
      //  stored that much since the Granary was built.
      keptOnGrowth: (cityGrowth: CityGrowth) => {
        const stored = cityGrowth.progress().value(),
          cost = cityGrowth.cost().value();

        // It grew of something else.
        if (stored < cost) {
          return [stored, 'kept'];
        }

        const granary = workingIn(cityGrowth.city(), game).find(
          ({ entry }) => entry.foodKept !== undefined
        );

        return [
          stored -
            cost +
            Math.floor((cost * (granary?.entry.foodKept ?? 0)) / 100),
          granary?.building.name ?? 'kept',
        ];
      },
      produce: produce(game),
      inDisorder: (city, yields) => inDisorder(city, yields, game),
    });

  // So that a saved game knows it.
  game.classes.register(CityWorks);
  registerAvailableSpecialists(game.availableSpecialists);

  game.rules.register(
    ...Object.values({ ...shared, buildingHeld: buildingHeld(game) }).flat(),
    ...canBeWorked(game),
    ...canFoundCity(game),
    ...cityCost(game),
    ...cityGrowthCost(game),
    ...cityTileYield(game),
    ...cityYield(game),
    ...cityYieldModifier(game),
    ...featureCleared(game),
    ...found(game),
    ...freeSpecialists(game),
    ...production(game),
    ...specialistLimit(game),
    ...turnStart(game)
  );
};

register(defaultGame);

export default register;
