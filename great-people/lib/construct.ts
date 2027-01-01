import { KnownBuilding, buildingCalled } from '../../buildings/buildingTable';
import Build from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { buildRulesFor } from '@civ-clone/core-city-build/lib/buildRulesFor';
import { unitEntry } from '../../unit/unitTable';

/** Whether `city` could build it, were it to be had for anything but a great person. */
const mayStand = (
  city: City,
  { building }: KnownBuilding,
  { rules }: Pick<Game, 'rules'>
): boolean =>
  buildRulesFor(rules.get(Build), building as never)
    .filter((rule: Build) => rule.validate(city, building as never))
    .every((rule: Build) => rule.process(city, building as never).validate());

/** What `unit` could put up in the city it's in, if that's its player's. Not a corporation's headquarters yet. */
export const buildingsFor = (
  unit: Unit,
  game: Pick<Game, 'cities' | 'rules'>
): (typeof CityImprovement)[] => {
  const city = game.cities.getByTile(unit.tile());

  return city === null || city.destroyed() || city.player() !== unit.player()
    ? []
    : Object.keys(unitEntry(unit)?.buildings ?? {})
        .map(buildingCalled)
        .filter(
          (known) =>
            known.entry.foundsCorporation === undefined &&
            mayStand(city, known, game)
        )
        .map(({ building }) => building);
};

/** `unit` puts up `building`, and is used up by it. */
export const construct = (
  unit: Unit,
  building: typeof CityImprovement,
  game: Pick<Game, 'cities' | 'engine' | 'rules'>
): boolean => {
  const city = game.cities.getByTile(unit.tile());

  if (
    unit.destroyed() ||
    city === null ||
    !buildingsFor(unit, game).includes(building)
  ) {
    return false;
  }

  unit.destroy();
  new building(city, game.rules);
  game.engine.emit('great-people:constructed', unit.player(), city, building);

  return true;
};
