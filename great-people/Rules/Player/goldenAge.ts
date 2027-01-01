import {
  GREAT_PEOPLE,
  startGoldenAge,
} from '@civ-clone/base-golden-age/goldenAge';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoldenAgeEnded from '@civ-clone/base-golden-age/Rules/GoldenAgeEnded';
import GoldenAgeLength from '@civ-clone/base-golden-age/Rules/GoldenAgeLength';
import GoldenAgeRequirement from '@civ-clone/base-golden-age/Rules/GoldenAgeRequirement';
import GoldenAgeStarted from '@civ-clone/base-golden-age/Rules/GoldenAgeStarted';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../../../world/Yields';
import { Trade } from '../../../city/Yields';
import { civ4Production } from '@civ-clone/base-golden-age/styles';
import { defines } from '../../../tables/defines';
import { endAnarchy } from '../../../civics/lib/revolution';
import { goldenAgesStarted } from '@civ-clone/base-golden-age/GoldenAgesStarted';
import { knownBuilding } from '../../../buildings/buildingTable';
import { workingFor } from '../../../buildings/lib/buildings';

/** A golden age that a wonder began. */
export const WONDER = 'wonder';

const prefix = 'civ4-great-people';

export const getRules = (game: Game) => [
  new GoldenAgeLength(
    `${prefix}:golden-age/length`,
    new Effect((player: Player): number =>
      Math.floor(
        (defines.GOLDEN_AGE_LENGTH *
          Math.max(
            0,
            workingFor(player, game).reduce(
              (total, { entry }) => total + (entry.goldenAgeModifier ?? 0),
              100
            )
          )) /
          100
      )
    )
  ),

  // One more for each that great people have begun. Those that wonders did don't count.
  new GoldenAgeRequirement(
    `${prefix}:golden-age/requirement`,
    new Effect(
      (player: Player): number =>
        defines.BASE_GOLDEN_AGE_UNITS +
        defines.GOLDEN_AGE_UNITS_MULTIPLIER *
          game.extension(goldenAgesStarted).count(player, GREAT_PEOPLE)
    )
  ),

  ...civ4Production(game, {
    prefix,
    priority: new Low(),
    YieldTypes: [Production, Trade],
  }),

  new Created(
    `${prefix}:city-improvement/created/golden-age`,
    new Low(),
    new Criterion(
      (building: CityImprovement): boolean =>
        knownBuilding(building)?.entry.goldenAge === true
    ),
    new Effect((building: CityImprovement, city: City): void => {
      startGoldenAge(city.player(), WONDER, game);
    })
  ),

  new GoldenAgeStarted(
    `${prefix}:golden-age/started`,
    new Effect(
      (
        player: Player,
        cause: string,
        turns: number,
        extended: boolean
      ): void => {
        endAnarchy(player, game);
        game.engine.emit(
          'great-people:golden-age-started',
          player,
          cause,
          turns,
          extended
        );
      }
    )
  ),
  new GoldenAgeEnded(
    `${prefix}:golden-age/ended`,
    new Effect((player: Player): void => {
      game.engine.emit('great-people:golden-age-ended', player);
    })
  ),
];

export default getRules;
