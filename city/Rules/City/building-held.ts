import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { emitBuildingHeld } from '@civ-clone/base-city-lifecycle/lib/events';
import { isBuildingCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';

/** What's paid for and waiting is told of, but not wealth, research or culture: nothing holds those up, they go on for good. */
export const getRules = ({ engine }: Pick<Game, 'engine'>): BuildingHeld[] => [
  new BuildingHeld(
    'civ4-city:city/building-held/emit',
    new Criterion(
      (cityBuild: CityBuild): boolean => !isBuildingCapitalization(cityBuild)
    ),
    new Effect(
      (
        cityBuild: CityBuild,
        item: Parameters<typeof emitBuildingHeld>[1],
        held: (string | null)[]
      ): void => emitBuildingHeld(cityBuild, item, held, engine)
    )
  ),
];

export default getRules;
