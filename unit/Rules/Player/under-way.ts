import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { cityWorks } from '../../../city/CityWorks';
import { knownUnit } from '../../unitTable';
import { outdoneBy } from '../../lib/training';

type Item = ReturnType<CityBuild['queued']>[number];

/** What a city's people were at when something better, or nothing at all, came of it. */
export const getRules = (game: Game): TurnStart[] => {
  const betterThan = (cityBuild: CityBuild, Item: Item): Item | null => {
      const known = Object.prototype.isPrototypeOf.call(Unit, Item)
          ? knownUnit(Item as unknown as typeof Unit)
          : null,
        better =
          known === null ? null : outdoneBy(known, cityBuild.city(), game);

      return better === null ? null : (better.unit as unknown as Item);
    },
    /** Puts what there is now in the place of each kind of unit it has outdone, as far on as that was. */
    bringUpToDate = (cityBuild: CityBuild): void => {
      const building = cityBuild.building()?.item() as Item | undefined,
        queue = [...cityBuild.queued()],
        works = game.extension(cityWorks).getByCity(cityBuild.city());

      new Set([...(building ? [building] : []), ...queue]).forEach((Item) => {
        const Better = betterThan(cityBuild, Item);

        if (Better === null || !cityBuild.getAvailable(Better)) {
          return;
        }

        const begun = works?.begun(Item as never) ?? 0;

        works?.forget(Item as never);

        if (begun > 0) {
          works?.setBegun(Better as never, begun);
        }

        queue.forEach((Queued, index) => {
          if (Queued === Item) {
            cityBuild.dequeue(index);
            cityBuild.enqueue(Better, index);
          }
        });

        if (Item === building) {
          cityBuild.build(Better);
        }
      });
    };

  return [
    new TurnStart(
      'civ4-unit:player/turn-start/under-way',
      new Priority(960), // Before its cities make anything.
      new Effect((player: Player): void =>
        game.cities.getByPlayer(player).forEach((city) => {
          const cityBuild = game.cityBuilds.getByCity(city);

          bringUpToDate(cityBuild);
          cityBuild.revalidate();
        })
      )
    ),
  ];
};

export default getRules;
