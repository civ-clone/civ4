import { Deity } from '../difficulty/Difficulties';
import { Settlers } from '../unit/Units';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import { advanceOf } from '../science/advanceTable';
import { expect } from 'chai';
import { Grassland } from '../world/Terrains';
import { Lion } from '../unit/Units';
import { isAnimal } from '../unit/lib/barbarians';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { raiderFor } from '../barbarians/lib/raiders';
import { play } from './lib/play';
import { reload } from './lib/reload';
import { run } from './lib/run';
import { unitEntry } from '../unit/unitTable';
import { watchedTiles } from '../barbarians/lib/watched';

describe('barbarians', function (): void {
  this.timeout(60000);

  /** Everybody has a city where they are as soon as they can. */
  const settle = (player: Player, game: Game): void => {
    const settlers = game.units
      .getByPlayer(player)
      .find((unit) => unit instanceof Settlers);

    if (settlers !== undefined) {
      new City(
        player,
        settlers.tile(),
        player.civilization().getCityName(),
        game.rules
      );
      settlers.destroy();
    }
  };

  const theirs = (game: Game): Player => game.players.filter(isBarbarian)[0];

  const begin = async (seed: number, turns: number) => {
    const { failed, game, order } = await run(seed, 4, turns, settle);

    expect(failed).to.eql([]);

    const barbarians = theirs(game);

    return {
      barbarians,
      game,
      order,
      units: () =>
        game.units.getByPlayer(barbarians).filter((unit) => !unit.destroyed()),
      on: (turn: number): void => {
        game.turn.set(turn);
        game.rules.process(Start, game.turn);
      },
      spread: (cities: number): void => {
        const player = game.players.entries()[0],
          land = game.landMasses
            .entries()
            .flatMap((mass) => mass.tiles())
            .filter((_, index) => index % 40 === 0);

        land
          .slice(0, cities)
          .forEach(
            (tile, index) => new City(player, tile, `Town ${index}`, game.rules)
          );
      },
    };
  };

  it('should be there from the start, with nobody, and not be one of the civilizations', async (): Promise<void> => {
    const { barbarians, game, order, units } = await begin(3, 4);

    expect(game.players.filter(isBarbarian)).lengthOf(1);
    expect(units()).lengthOf(0);
    expect(game.playerResearch.getByPlayer(barbarians).complete()).to.eql([]);
    // They have their turn after everybody.
    order.forEach((turn) =>
      expect(turn.indexOf('Barbarian')).to.be.oneOf([-1, turn.length - 1])
    );
  });

  it('should have beasts at first, where they live and nobody’s looking', async (): Promise<void> => {
    const { game, on, units } = await begin(3, 4);

    const watched = watchedTiles(game);

    on(6);
    expect(units()).lengthOf(0);
    on(7);
    expect(units().length).to.be.greaterThan(1);
    units().forEach((unit) => {
      expect(isAnimal(unit)).to.equal(true);
      expect(watched.has(unit.tile())).to.equal(false);
    });

    // Each stretch of land only has so many.
    for (let turn = 8; turn < 45; turn++) {
      on(turn);
    }

    const most = units().length;

    on(46);
    expect(units().length).to.equal(most);
    expect(game.cities.getByPlayer(theirs(game))).lengthOf(0);
  });

  it('should come as soldiers and ships once there are cities enough, and the beasts go', async (): Promise<void> => {
    const { barbarians, game, on, spread, units } = await begin(3, 8),
      beasts = units().filter(isAnimal).length,
      research = game.playerResearch.getByPlayer(barbarians);

    on(60);
    // There's only a city for each.
    expect(units().every(isAnimal)).to.equal(true);
    spread(3);
    research.addAdvance(advanceOf('Hunting'));
    research.addAdvance(advanceOf('Sailing'));

    const before = units().filter(isAnimal).length;

    on(61);
    expect(units().filter(isAnimal)).lengthOf(before - 1);

    for (let turn = 62; turn < 110; turn++) {
      on(turn);
    }

    expect(units().filter(isAnimal)).lengthOf(0);
    expect(beasts).to.be.greaterThan(0);
    expect(new Set(units().map((unit) => unitEntry(unit)!.domain))).to.include(
      'Land'
    );
  });

  it('should be whoever they know how to train, and know of the resources for', async (): Promise<void> => {
    const { barbarians, game } = await begin(3, 1),
      research = game.playerResearch.getByPlayer(barbarians),
      drawn = (isWater: boolean): string[] => [
        ...new Set(
          Array.from(
            { length: 60 },
            () => raiderFor(barbarians, isWater, game)?.entry.key ?? 'nobody'
          )
        ),
      ];

    expect(drawn(false)).to.eql(['Warrior']);
    expect(drawn(true)).to.eql(['nobody']);
    research.addAdvance(advanceOf('BronzeWorking'));
    // Axemen are armed with something that's mined.
    expect(drawn(false)).to.eql(['Warrior']);
    research.addAdvance(advanceOf('Mining'));
    expect(drawn(false)).to.have.members(['Axeman', 'Warrior']);
    research.addAdvance(advanceOf('Sailing'));
    expect(drawn(true)).to.eql(['Galley']);
  });

  it('should found cities of their own, guarded, where nobody’s looking', async (): Promise<void> => {
    const { barbarians, game, on, spread } = await begin(3, 1);

    spread(8);
    game.difficulty.set(Deity);

    const watched = watchedTiles(game);

    for (
      let turn = 60;
      turn < 300 && game.cities.getByPlayer(barbarians).length === 0;
      turn++
    ) {
      on(turn);
    }

    const [city] = game.cities.getByPlayer(barbarians);

    expect(city).not.to.equal(undefined);
    expect(city.name()).not.to.match(/#/);
    expect(watched.has(city.tile())).to.equal(false);
    expect(
      game.units
        .getByTile(city.tile())
        .filter((unit) => unit.player() === barbarians).length
    ).to.be.at.least(1);
    expect(game.cityImprovements.getByCity(city)).lengthOf(0);
  });

  it('should found as many cities, however many of theirs were razed', async (): Promise<void> => {
    const founded = async (razed: number): Promise<number> => {
      const { barbarians, game, on, spread } = await begin(3, 1);

      spread(8);
      game.difficulty.set(Deity);

      const land = game.landMasses
          .entries()
          .flatMap((mass) => mass.tiles())
          .filter((_, index) => index % 40 === 20),
        gone = land
          .slice(0, razed)
          .map((tile) => new City(barbarians, tile, 'Gone', game.rules));

      gone.forEach((city) => city.destroy());

      for (let turn = 60; turn < 200; turn++) {
        on(turn);
      }

      return game.cities
        .getByPlayer(barbarians)
        .filter((city) => !city.destroyed()).length;
    };

    expect(await founded(6)).to.be.at.least((await founded(0)) - 1);
  });

  it('should be kept in a saved game, beasts and those killed by somebody too', async (): Promise<void> => {
    const { barbarians, game, place, player } = await play(
      1,
      () => new Grassland()
    );

    place(Lion, barbarians, 1, 1);
    place(Lion, barbarians, 3, 3).destroy(player);

    const loaded = reload(game);

    expect(
      loaded.units
        .entries()
        .filter((unit) => unit instanceof Lion)
        .map((unit) => unit.destroyed())
    ).to.have.members([false, true]);
  });
});
