import { greatPeopleTable } from '../../great-people/greatPeopleTable';
import { joinedTo } from '@civ-clone/core-great-person/greatPeople';
import {
  experienceDependencies,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import { workingFor, workingIn } from '../../buildings/lib/buildings';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { hasStateReligion } from '../../religion/lib/religions';
import { civicTotal } from '../../civics/lib/civics';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../tables/units';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { promotionTable } from '../promotionTable';
import { unitEntry } from '../../unit/unitTable';

/** What `city` teaches a unit as it trains it: by what's there and what its player has elsewhere. */
export const taughtIn = (city: City, entry: UnitEntry, game: Game): number =>
  workingIn(city, game).reduce(
    (total, { entry: building }) =>
      total +
      (building.experience ?? 0) +
      (building.domainFreeExperiences?.[entry.domain] ?? 0) +
      (building.unitCombatFreeExperiences?.[entry.combatType ?? ''] ?? 0),
    0
  ) +
  workingFor(city.player(), game).reduce(
    (total, { entry: building }) => total + (building.globalExperience ?? 0),
    0
  ) +
  civicTotal(city.player(), ({ freeExperience }) => freeExperience, game) +
  (hasStateReligion(city, game)
    ? civicTotal(
        city.player(),
        ({ stateReligionFreeExperience }) => stateReligionFreeExperience,
        game
      )
    : 0) +
  // By those who've fought, and settled there to teach.
  greatPeopleTable.reduce(
    (total, { kind, settled }) =>
      total +
      (settled.experience ?? 0) * (joinedTo(city, game)[kind.name] ?? 0),
    0
  );

/** Gives `unit` what it has from `city`, which has made it: no more than `most` says of what that teaches. */
export const teach = (
  unit: Unit,
  city: City,
  game: Game,
  most: (experience: number) => number = (experience) => experience
): void => {
  const entry = unitEntry(unit);

  if (entry === null) {
    return;
  }

  gainExperience(
    unit,
    most(taughtIn(city, entry, game)),
    'created',
    experienceDependencies(game),
    { modified: false }
  );

  workingIn(city, game).forEach(({ entry: { freePromotion } }) => {
    const known = promotionTable.find(
      ({ entry }) => entry.key === freePromotion
    );

    if (known?.entry.unitCombats[entry.combatType ?? '']) {
      grantPromotion(unit, known.promotion, 'building', {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
      });
    }
  });
};

/** What units have from the city they were trained in. */
export const getRules = (game: Game): BuildingComplete[] => [
  new BuildingComplete(
    'civ4-promotions:city/building-complete/taught',
    new Criterion(
      (cityBuild: CityBuild, built: unknown): boolean =>
        built instanceof Unit && unitEntry(built) !== null
    ),
    new Effect((cityBuild: CityBuild, built: unknown): void =>
      teach(built as Unit, cityBuild.city(), game)
    )
  ),
];

export default getRules;
