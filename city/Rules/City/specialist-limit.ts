import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Specialist from '@civ-clone/core-city/Specialist';
import SpecialistLimit from '@civ-clone/base-city-lifecycle/Rules/SpecialistLimit';
import { roomFor } from '../../lib/specialists';
import { specialistTable } from '../../specialistTable';

/** A city has as many of each kind of specialist as its buildings have work for, and any number of Citizens. */
export const getRules = (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'playerResearch'>
): SpecialistLimit[] =>
  specialistTable
    .filter(({ entry }) => entry.key !== 'Citizen')
    .map(
      (known) =>
        new SpecialistLimit(
          `civ4-city:city/specialist-limit/${known.specialist.name}`,
          new Criterion(
            (city: City, SpecialistType: typeof Specialist): boolean =>
              SpecialistType === known.specialist
          ),
          new Effect((city: City): number => roomFor(city, known, game))
        )
    );

export default getRules;
