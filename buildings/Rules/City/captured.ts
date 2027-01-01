import { buildingsIn, countOf, versionFor } from '../../lib/buildings';
import { isValidSite } from './build';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import moveCapital from '../../lib/capital';
import { builtBys } from '../../../culture/BuiltBy';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { knownBuilding } from '../../buildingTable';
import { mostCulturedIn } from '../../../culture/lib/cityCulture';
import { whileCapturing } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';

/**
 * What's left of a city's buildings once it's somebody else's. Each that can outlast it has its own chance to, which a
 *  city that isn't simply `conquered` doesn't put them to. What's for culture is lost if the city was `taken`, rather than
 *  given, and a national wonder if it was conquered. Those left become their new owner's own versions, whoever built them.
 */
const handOver = (
  city: City,
  player: Player,
  { conquered, taken }: { conquered: boolean; taken: boolean },
  game: Game
): void => {
  const builders = game.extension(builtBys);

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
          version = limit === 'world' ? known : versionFor(player, kind),
          stays =
            version !== null &&
            !(taken && entry.neverCapture) &&
            !entry.capital &&
            isValidSite(version, city.tile(), game) &&
            // The city is its new owner's by now, and this is the one.
            !(limit === 'nation' && countOf(player, kind.key, game) > 1) &&
            (!conquered ||
              Math.floor(game.rng() * 100) < (entry.conquestProb ?? 0));

        if (stays && version.building === known.building) {
          return;
        }

        const built = builders.getByBuilding(standing);

        standing.destroy();

        if (
          stays &&
          !buildingsIn(city, game).some(
            (left) => left.building === version.building
          )
        ) {
          const own = new version.building(city, game.rules);

          if (built !== null) {
            builders.record(own, built.player(), built.year());
          }
        }
      })
  );
};

export const getRules = (game: Game): (Captured | Transferred)[] => [
  new Captured(
    'civ4-buildings:city/captured/buildings',
    new High(),
    new Effect(
      (
        city: City,
        captor: Player,
        loser: Player,
        cause: unknown = null
      ): void =>
        // It's most theirs already, or it came of its own accord.
        handOver(
          city,
          captor,
          {
            conquered:
              !isRevolt(cause) && mostCulturedIn(city, game) !== captor,
            taken: true,
          },
          game
        )
    )
  ),
  new Transferred(
    'civ4-buildings:city/transferred/buildings',
    new High(),
    new Effect((city: City, player: Player): void =>
      handOver(city, player, { conquered: false, taken: false }, game)
    )
  ),

  // To whoever had none, it's their first.
  new Captured(
    'civ4-buildings:city/captured/palace',
    new Low(),
    new Effect((city: City, captor: Player): void => moveCapital(captor, game))
  ),
  new Transferred(
    'civ4-buildings:city/transferred/palace',
    new Low(),
    new Effect((city: City, player: Player, loser: Player): void =>
      [loser, player].forEach((each) => moveCapital(each, game))
    )
  ),
];

export default getRules;
