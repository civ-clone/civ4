import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import {
  KnownPart,
  KnownProject,
  partTable,
  projectTable,
} from '../../projectTable';
import { hasRoom, isReadyFor } from '../../lib/mayCarryOut';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '../../../world/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { knownProject } from '../../projectTable';

/** What a city may carry out, besides the advance each needs (`Requirements`). */
export const getRules = (game: Game): (Build | ProcessYield)[] => {
  const rule = (
    name: string,
    known: KnownProject | KnownPart,
    allows: (city: City) => boolean
  ): Build =>
    new Build(
      `civ4-projects:city/build/${name}/${known.item.name}`,
      known.item as unknown as typeof Buildable,
      new Criterion(
        (city: City, BuildItem: IConstructor): boolean =>
          (BuildItem as unknown) === known.item
      ),
      new Effect(
        (city: City): IBuildCriterion =>
          new Criterion((): boolean => allows(city))
      )
    );

  return [
    ...[...projectTable, ...partTable].flatMap((known) => [
      rule('room', known, (city) => hasRoom(known, city, game)),
      rule(
        'ready',
        known,
        (city) => !isBarbarian(city.player()) && isReadyFor(known, city, game)
      ),
    ]),

    // What somebody else has done meanwhile, or a ship that has left, is no longer worked on, and none of the turn's
    //  production goes into it.
    new ProcessYield(
      'civ4-projects:city/process-yield/drop',
      new High(),
      new Criterion(
        (cityYield: Yield): boolean => cityYield instanceof Production
      ),
      new Criterion((cityYield: Yield, city: City): boolean => {
        const item = game.cityBuilds.getByCity(city)?.building()?.item();

        return item !== undefined && knownProject(item as never) !== null;
      }),
      new Effect((cityYield: Yield, city: City): void =>
        game.cityBuilds.getByCity(city).revalidate()
      )
    ),
  ];
};

export default getRules;
