import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { startTileFor } from '../../lib/startTiles';

export const getRules = (
  game: Pick<Game, 'goodyHuts' | 'players' | 'rules' | 'terrainFeatures'>
): PickStartTile[] => [
  new PickStartTile(
    'civ4-world:player/pick-start-tile',
    new Effect(
      (world: World, player: Player, used: Tile[]): Tile =>
        // With nowhere left, whoever asked says so.
        startTileFor(world, used, game) as Tile
    )
  ),
];

export default getRules;
