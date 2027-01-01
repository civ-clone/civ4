import { KnownUnit } from '../../unit/unitTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Which beast lives on `tile`, by what grows there or, where nothing does, by the ground. */
export declare const animalFor: (
  tile: Tile,
  { rng, terrainFeatures }: Pick<Game, 'rng' | 'terrainFeatures'>
) => KnownUnit | null;
/** Who comes over land, or over water, by what `barbarians` know: resources they only need to know how to come by. */
export declare const raiderFor: (
  barbarians: Player,
  isWater: boolean,
  { playerResearch, rng }: Pick<Game, 'playerResearch' | 'rng'>
) => KnownUnit | null;
