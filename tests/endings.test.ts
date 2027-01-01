import { Deity, Noble } from '../difficulty/Difficulties';
import MilitaryStrength from '@civ-clone/core-power/Rules/MilitaryStrength';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import { MachineGun, Warrior, Workers } from '../unit/Units';
import {
  contenders,
  dominates,
  dominationNeeds,
  legendsOf,
} from '../game-end/lib/victory';
import { landOf, runningScore, scoreOf, totalScore } from '../score/lib/score';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Barracks } from '../buildings/Buildings';
import { Pyramids } from '../buildings/Wonders';
import Rank from '@civ-clone/core-power/Rules/Rank';
import World from '@civ-clone/core-world/World';
import { advanceOf } from '../science/advanceTable';
import { holderOf, tileOwners } from '@civ-clone/core-territory/TileOwner';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import endGame from '@civ-clone/core-turn-based-game/lib/endGame';
import { expect } from 'chai';
import { gameTurns, yearOf } from '../game-year/lib/calendar';
import { play } from './lib/play';
import { powerOf } from '../power/lib/power';
import { register as registerGameEnd } from '../game-end/registerRules';

const setUp = async () => {
  const world = await play(),
    { game, player } = world;

  game.clients.register(new Client(player));
  registerGameEnd(game);

  return {
    ...world,
    grow: (city: City, size: number): void => {
      const growth = game.cityGrowth.getByCity(city);

      while (growth.size() < size) {
        growth.grow();
      }
    },
    gather: (city: City, culture: number): void =>
      game.extension(cultureStores).forCity(city).add(culture),
    end: (): void => {
      game.rules.process(End, game.turn);
    },
    won: (): [string, unknown] | null => {
      const result = game.gameResult.get();

      return result && [result.reason(), result.winner()];
    },
  };
};

describe('a score', (): void => {
  it('should be the share of all there is of each', async (): Promise<void> => {
    const { found, game, grow, player } = await setUp(),
      none = scoreOf(player, game);

    expect(none).to.eql({ citizens: 0, land: 0, advances: 0, wonders: 0 });

    const city = found(player, 3, 3);

    grow(city, 9);
    new Pyramids(city, game.rules);

    const research = game.playerResearch.getByPlayer(player);

    research.addAdvance(advanceOf('Mining'));

    const score = scoreOf(player, game);

    const all = game.landMasses.entries()[0].tiles().length,
      // There's food for a person on every tile, the sea's too.
      fed = (city.tile().map() as World).entries().length;

    expect(landOf(player, game)).to.equal(9);
    expect(score.land).to.equal(Math.floor((9 / all) * 2000));
    expect(score.citizens).to.equal(Math.floor((9 / fed) * 5000));
    expect(score.wonders).to.be.greaterThan(0);
    expect(score.advances).to.be.greaterThan(0);
    expect(game.rules.process(Rank, player)).to.include(
      totalScore(player, game)
    );
  });

  it('should be worth more for winning soon, and at a harder level', async (): Promise<void> => {
    const at = async (
      level: typeof Noble,
      turn: number,
      winner: boolean
    ): Promise<number> => {
      const { found, game, player, rival } = await setUp();

      found(player, 3, 3);
      game.difficulty.set(level);
      game.turn.set(turn);

      const before = scoreOf(player, game).land;

      endGame(
        'culture',
        winner ? player : rival,
        game.gameResult,
        game.rules,
        game.turn
      );

      return scoreOf(player, game).land / before;
    };

    expect(await at(Noble, 100, false)).to.be.closeTo(1, 0.01);
    expect(await at(Deity, 100, false)).to.be.closeTo(2, 0.01);
    expect(await at(Noble, 400, true)).to.be.greaterThan(1);
    // All there is, 56 tiles, is taken to have grown from 21 by as many times each turn: 56 / (21 × 2 ^ 0.2).
    expect(await at(Noble, 100, true)).to.be.closeTo(2.324, 0.01);
  });

  it('should be as it stands for ranking players, even once it’s won', async (): Promise<void> => {
    const { found, game, player, rival } = await setUp();

    found(player, 3, 3);
    game.turn.set(100);

    const before = runningScore(player, game);

    endGame('culture', player, game.gameResult, game.rules, game.turn);
    expect(totalScore(player, game)).to.be.greaterThan(before);
    expect(runningScore(player, game)).to.equal(before);
    expect(game.rules.process(Rank, player)).to.eql([before]);

    // Nor does anybody out of the game have any.
    game.playerResearch.getByPlayer(rival).addAdvance(advanceOf('Mining'));
    expect(totalScore(rival, game)).to.equal(0);
  });
});

describe('power', (): void => {
  it('should be of soldiers, people and what’s known', async (): Promise<void> => {
    const { found, game, grow, learn, place, player } = await setUp(),
      none = powerOf(player, game);

    expect(none).to.equal(0);
    place(Workers, player, 1, 1);
    expect(powerOf(player, game)).to.equal(0);
    place(Warrior, player, 1, 1);
    expect(powerOf(player, game)).to.equal(2);
    grow(found(player, 3, 3), 5);
    expect(powerOf(player, game)).to.equal(4);
    learn(player, 'Archery');
    expect(powerOf(player, game)).to.equal(4 + 6);
    new Barracks(game.cities.getByPlayer(player)[0], game.rules);
    expect(powerOf(player, game)).to.equal(4 + 6 + 3);
  });

  it('should count what only ever defends for nothing in attack', async (): Promise<void> => {
    const { game, place, player } = await setUp(),
      of = (UnitType: typeof Warrior) =>
        game.rules.process(MilitaryStrength, place(UnitType, player, 1, 1))[0];

    expect(of(Warrior)).to.eql({ attack: 2, defence: 2 });
    expect(of(MachineGun).attack).to.equal(0);
    expect(of(MachineGun).defence).to.be.greaterThan(0);
  });
});

describe('winning', (): void => {
  it('should be by conquest once there’s nobody else', async (): Promise<void> => {
    const { end, found, game, player, rival, won } = await setUp();

    found(player, 3, 3);
    end();
    expect(won()).to.equal(null);
    game.players.unregister(rival);
    end();

    const [reason, winner] = won()!;

    // Nor do the barbarians stand in the way.
    expect(reason).to.equal('conquest');
    expect(winner === player).to.equal(true);
  });

  it('should be by domination with enough of the land and of the people', async (): Promise<void> => {
    const { end, found, game, grow, player, rival, won } = await setUp();

    found(rival, 7, 5);
    grow(found(player, 2, 2), 2);
    expect(dominationNeeds(game)).to.eql({ land: 74, people: 58 });
    // Of the people they have enough, and not of the land.
    expect(dominates(player, game)).to.equal(false);

    const city = found(player, 5, 2),
      owners = game.extension(tileOwners);

    expect(contenders(game)).lengthOf(2);
    end();
    expect(won()).to.equal(null);
    game.landMasses
      .entries()[0]
      .tiles()
      .filter((tile) => holderOf(tile) === null)
      .forEach((tile) => owners.claim(tile, city));
    // Now of the land, and not of the people.
    grow(game.cities.getByPlayer(rival)[0], 3);
    expect(dominates(player, game)).to.equal(false);
    grow(city, 12);
    expect(dominates(player, game)).to.equal(true);
    end();
    expect(won()![0]).to.equal('domination');
  });

  it('should be by culture with three cities of legend', async (): Promise<void> => {
    const { end, found, game, gather, player, won } = await setUp(),
      cities = [found(player, 1, 1), found(player, 4, 1), found(player, 1, 4)];

    gather(cities[0], 50000);
    gather(cities[1], 50000);
    gather(cities[2], 49999);
    expect(legendsOf(player, game)).to.equal(2);
    end();
    expect(won()).to.equal(null);
    gather(cities[2], 1);
    end();
    expect(won()![0]).to.equal('culture');
  });

  it('should be whoever’s ahead when the time’s up', async (): Promise<void> => {
    const { end, found, game, rival, won } = await setUp(),
      told: unknown[] = [];

    found(rival, 3, 3);
    expect(yearOf(gameTurns + 1)).to.equal(2050);
    game.engine.on('game:retirement-warning', (year: number) =>
      told.push(year)
    );

    // Everybody's told twenty years before, and only once.
    for (let turn = gameTurns - 60; turn < gameTurns; turn++) {
      game.turn.set(turn);
      game.rules.process(Start, game.turn);
    }

    expect(told).to.eql([2050]);
    game.turn.set(gameTurns - 1);
    end();
    expect(won()).to.equal(null);
    game.turn.set(gameTurns);
    end();
    expect(won()![0]).to.equal('date');
    expect(won()![1] === rival).to.equal(true);
  });
});
