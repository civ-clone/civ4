import Created from '@civ-clone/core-city-improvement/Rules/Created';
import { Game } from '@civ-clone/core-game';
import GoldenAgeEnded from '@civ-clone/base-golden-age/Rules/GoldenAgeEnded';
import GoldenAgeLength from '@civ-clone/base-golden-age/Rules/GoldenAgeLength';
import GoldenAgeRequirement from '@civ-clone/base-golden-age/Rules/GoldenAgeRequirement';
import GoldenAgeStarted from '@civ-clone/base-golden-age/Rules/GoldenAgeStarted';
/** A golden age that a wonder began. */
export declare const WONDER = 'wonder';
export declare const getRules: (
  game: Game
) => (
  | import('@civ-clone/core-city/Rules/CityTileYield').CityTileYield
  | Created
  | GoldenAgeEnded
  | GoldenAgeLength
  | GoldenAgeRequirement
  | GoldenAgeStarted
)[];
export default getRules;
