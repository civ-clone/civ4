import '../world/registerTerrains';
import '../resources/registerResources';
import { Desert, Grassland, Mountains, Ocean, Tundra } from '../world/Terrains';
import { Fallout, Forest } from '../world/TerrainFeatures';
import { Farm, Road } from '../improvements/TileImprovements';
import {
  chanceOfWarming,
  countExplosion,
  explosions,
  timesWarmed,
  warmTile,
} from '../nature/lib/globalWarming';
import { IndustrialPark } from '../buildings/Buildings';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { expect } from 'chai';
import { explode } from '../nuclear/lib/explode';
import { featureEntry } from '../world/terrainTable';
import { play as playOn } from './lib/play';
import { reload } from './lib/reload';
import Tile from '@civ-clone/core-world/Tile';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

const play = async () => {
  const world = await playOn(1, (x, y) =>
      x === 8
        ? new Ocean()
        : x === 7
        ? new Tundra()
        : x === 6 && y === 0
        ? new Mountains()
        : new Grassland()
    ),
    { at, game, player } = world,
    told: [Tile, unknown][] = [];

  game.engine.on('tile:warmed' as any, (tile: Tile, by: unknown) =>
    told.push([tile, by])
  );

  return {
    ...world,
    told,
    grow: (Feature: any, x: number, y: number): void =>
      game.terrainFeatures.register(new Feature(at(x, y).terrain())),
    make: (Type: any, x: number, y: number): void =>
      game.tileImprovements.register(new Type(at(x, y), game.rules)),
    on: (x: number, y: number): string[] => [
      at(x, y).terrain().constructor.name,
      ...game.terrainFeatures
        .getByTerrain(at(x, y).terrain())
        .filter((feature) => featureEntry(feature) !== null)
        .map((feature) => feature.constructor.name),
      ...game.tileImprovements
        .getByTile(at(x, y))
        .map((improvement) => improvement.constructor.name),
    ],
    luck: (...values: number[]): void => {
      (game as any).rng = Object.assign(
        () => (values.length > 1 ? values.shift()! : values[0]),
        game.rng
      );
    },
    end: (): void => void game.rules.process(End, game.turn),
    player,
  };
};

describe('global warming', (): void => {
  it('should be by what cities and explosions do to the world', async (): Promise<void> => {
    const { at, found, game, player } = await play(),
      city = found(player, 2, 2),
      times = (tiles = 63): number => timesWarmed(tiles, game);

    expect(times()).to.equal(0);
    // Two ill, at 20 each.
    new IndustrialPark(city, game.rules);
    expect([times(40), times(41), times(20)]).to.eql([1, 0, 2]);

    explode(at(5, 5), 1, null, game);
    expect([explosions(game), times()]).to.eql([1, 0]);
    countExplosion(game);
    expect(times()).to.equal(1);

    expect(explosions(reload(game))).to.equal(2);
  });

  it('should be the less likely the more of the land is wooded', async (): Promise<void> => {
    const { at, game, grow } = await play(),
      land = [at(0, 0), at(1, 0), at(2, 0), at(3, 0)];

    expect(chanceOfWarming(land, game)).to.equal(20);
    grow(Forest, 0, 0);
    expect(chanceOfWarming(land, game)).to.equal(8);
    grow(Forest, 1, 0);
    expect(chanceOfWarming(land, game)).to.be.below(0);
  });

  it('should take what grows on a tile, and then the tile, with what was made of it', async (): Promise<void> => {
    const { at, game, grow, make, on } = await play(),
      warm = (x: number, y: number): boolean => warmTile(at(x, y), game);

    grow(Forest, 1, 1);
    make(Road, 1, 1);
    expect(warm(1, 1)).to.equal(true);
    expect(on(1, 1)).to.eql(['Grassland', 'Road']);

    make(Farm, 1, 1);
    expect(warm(1, 1)).to.equal(true);
    expect(on(1, 1)).to.eql(['Desert', 'Road']);
    expect(warm(1, 1)).to.equal(false);

    // Nothing to lose, or poisoned already.
    expect(warm(7, 3)).to.equal(false);
    expect(warm(6, 0)).to.equal(false);
    grow(Fallout, 3, 3);
    expect(warm(3, 3)).to.equal(false);
    expect(on(3, 3)).to.eql(['Grassland', 'Fallout']);
  });

  it('should come as a turn ends, told of with whose land it was, and to no city', async (): Promise<void> => {
    const { at, end, found, game, luck, player, told } = await play(),
      city = found(player, 0, 0);

    game.extension(tileOwners).claim(at(1, 0), city);
    luck(0);
    end();
    expect(told).to.eql([]);

    countExplosion(game);
    countExplosion(game);
    luck(0.2);
    end();
    expect(told).to.have.length(0);

    // The first tile there is but for the city's own.
    luck(0);
    end();
    expect(
      told.map(([tile, by]) => [
        tile.terrain() instanceof Desert,
        by === player,
      ])
    ).to.eql([[true, true]]);
    expect(city.tile().terrain()).to.be.instanceOf(Grassland);
  });
});
