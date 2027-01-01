import { buildingsIn, countOf, versionFor } from '../../lib/buildings';
import { isValidSite } from './build';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import moveCapital from '../../lib/capital';
import { knownBuilding } from '../../buildingTable';
import { whileCapturing } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';

/**
 * What's left of a city's buildings once it's taken. Each that can outlast it has its own chance to, which a city won
 *  back doesn't put them to; what's for culture never does, and a national wonder only if it's won back. Those left
 *  become their new owner's own versions.
 */
export const getRules = (game: Game): Captured[] => [
  new Captured(
    'civ4-buildings:city/captured/buildings',
    new High(),
    new Effect((city: City, captor: Player): void => {
      const wonBack = city.originalPlayer() === captor;

      whileCapturing(city, (): void =>
        game.cityImprovements
          .getByCity(city)
          .slice()
          .forEach((standing: CityImprovement): void => {
            const known = knownBuilding(standing);

            if (known === null) {
              return;
            }

            const { entry, kind, limit } = known,
              version = limit === 'world' ? known : versionFor(captor, kind),
              stays =
                version !== null &&
                !entry.neverCapture &&
                !entry.capital &&
                isValidSite(version, city.tile(), game) &&
                // The city is its captor's by now, and this is the one.
                !(limit === 'nation' && countOf(captor, kind.key, game) > 1) &&
                (wonBack ||
                  Math.floor(game.rng() * 100) < (entry.conquestProb ?? 0));

            if (stays && version.building === known.building) {
              return;
            }

            standing.destroy();

            if (
              stays &&
              !buildingsIn(city, game).some(
                (left) => left.building === version.building
              )
            ) {
              new version.building(city, game.rules);
            }
          })
      );
    })
  ),

  // To whoever had none, it's their first.
  new Captured(
    'civ4-buildings:city/captured/palace',
    new Low(),
    new Effect((city: City, captor: Player): void => moveCapital(captor, game))
  ),
];

export default getRules;
