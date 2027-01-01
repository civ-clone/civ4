import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { resourcesOf } from '../../network/lib/resources';
import { workingIn } from '../../buildings/lib/buildings';

// The Three Gorges Dam, say: its player's every city on the same land has what it makes, and it's clean.
const isOnCleanLand = (city: City, game: Game): boolean => {
  const here = game.landMasses.getByTile(city.tile());

  return game.cities
    .getByPlayer(city.player())
    .some(
      (other) =>
        workingIn(other, game).some(({ entry }) => entry.areaCleanPower) &&
        game.landMasses.getByTile(other.tile()) === here
    );
};

// What gives `city` electricity, and whether each is dirty.
const plantsOf = (city: City, game: Game): boolean[] => {
  const resources = resourcesOf(city, game);

  return workingIn(city, game)
    .filter(
      ({ entry: { power, powerBonus } }) =>
        power || (powerBonus !== undefined && resources.has(powerBonus))
    )
    .map(({ entry }) => entry.dirtyPower === true);
};

/** Whether `city` has electricity. */
export const hasPower = (city: City, game: Game): boolean =>
  plantsOf(city, game).length > 0 || isOnCleanLand(city, game);

/** Whether any of it is clean, in which case none of it makes anybody ill. */
export const hasCleanPower = (city: City, game: Game): boolean =>
  plantsOf(city, game).includes(false) || isOnCleanLand(city, game);
