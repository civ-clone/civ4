import { Jail, MtRushmore, StatueOfZeus } from '../buildings/Buildings';
import { Warrior, Workers } from '../unit/Units';
import PlayerCivics, { playerCivics } from '../civics/PlayerCivics';
import { Chieftain } from '../difficulty/Difficulties';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { expect } from 'chai';
import { moodOf } from '../happiness/lib/mood';
import { play } from './lib/play';
import { tire } from '../war-weariness/lib/tire';
import { warAnger, wearyOf } from '../war-weariness/lib/anger';
import { warWeariness } from '../war-weariness/WarWeariness';

describe('war weariness', (): void => {
  const setUp = async () => {
    const world = await play(),
      { game, player, rival } = world;

    game.clients.register(new Client(player));

    return {
      ...world,
      build: (city: City, Building: typeof CityImprovement): void => {
        game.cityImprovements.register(new Building(city, game.rules));
      },
      tired: () => [
        game.extension(warWeariness).pointsOf(player, rival),
        game.extension(warWeariness).pointsOf(rival, player),
      ],
      win: (wins: boolean): void => {
        (game as any).rng = Object.assign(() => (wins ? 0.999 : 0), game.rng);
      },
    };
  };

  it('should be worst for whoever loses what they attack with', async (): Promise<void> => {
    const { at, attack, place, player, rival, tired, win } = await setUp(),
      unit = place(Warrior, player, 3, 3);

    win(false);
    place(Warrior, rival, 4, 3);
    attack(unit, at(4, 3));
    expect(unit.destroyed()).to.equal(true);
    expect(tired()).to.eql([300, 100]);
  });

  it('should be as bad for both where the attacker wins', async (): Promise<void> => {
    const { at, attack, place, player, rival, tired, win } = await setUp(),
      unit = place(Warrior, player, 3, 3),
      other = place(Warrior, rival, 4, 3);

    win(true);
    attack(unit, at(4, 3));
    expect(other.destroyed()).to.equal(true);
    expect(tired()).to.eql([200, 200]);
  });

  it('should be for those captured, and not for a fight with barbarians', async (): Promise<void> => {
    const { at, attack, barbarians, game, place, player, rival, tired, win } =
        await setUp(),
      unit = place(Warrior, player, 3, 3);

    win(true);
    place(Workers, rival, 4, 3);
    attack(unit, at(4, 3));
    expect(tired()).to.eql([100, 200]);

    const another = place(Warrior, player, 3, 5);

    place(Warrior, barbarians, 4, 5);
    attack(another, at(4, 5));
    expect(game.extension(warWeariness).entries()).lengthOf(2);
  });

  it('should be nobody’s in their own country, and a share of it between the two', async (): Promise<void> => {
    const { at, game, player, rival, tired } = await setUp(),
      culture = game.extension(cultureOnTiles);

    culture.set(at(4, 3), rival, 10);
    tire(player, rival, at(4, 3), 3, game);
    tire(rival, player, at(4, 3), 3, game);
    expect(tired()).to.eql([300, 0]);
    culture.set(at(4, 3), player, 30);
    tire(player, rival, at(4, 3), 4, game);
    tire(rival, player, at(4, 3), 4, game);
    expect(tired()).to.eql([400, 300]);
  });

  it('should tire whoever takes a city', async (): Promise<void> => {
    const { found, player, rival, tired } = await setUp();

    found(rival, 4, 3).capture(player);
    expect(tired()).to.eql([600, 0]);
  });

  it('should make people unhappy by how many they are, less what calms them', async (): Promise<void> => {
    const { build, found, game, player, rival } = await setUp(),
      city = found(player, 2, 3),
      growth = game.cityGrowth.getByCity(city),
      theirs = found(rival, 6, 3),
      war = game.extension(warWeariness).between(player, rival),
      // A Duel's, which people tire of half as fast again.
      unhappy = (): number =>
        moodOf(city, game)
          .filter(([, source]) => source === 'war-weariness')
          .reduce((total, [amount]) => total + amount, 0);

    game.difficulty.set(Chieftain);

    while (growth.size() < 10) {
      growth.grow();
    }

    war.set(10000);
    expect(wearyOf(player, game)).to.equal(300);
    expect(unhappy()).to.equal(-3);

    build(city, Jail);
    expect(warAnger(city, game)).to.equal(225);
    build(city, MtRushmore);
    expect(warAnger(city, game)).to.equal(150);

    const civics = new PlayerCivics(player, []);

    game.extension(playerCivics).register(civics);
    civics.change(['PoliceState'], 0, 0);
    expect(warAnger(city, game)).to.equal(0);

    civics.change([], 0, 0);
    build(theirs, StatueOfZeus);
    expect(wearyOf(player, game)).to.equal(600);

    // Nobody's tired of a war that's over.
    game.interactions.unregister(...game.interactions.entries());
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(unhappy()).to.equal(0);
  });

  it('should be felt as the game’s level says by computer players', async (): Promise<void> => {
    const { game, player, rival } = await setUp();

    game.extension(warWeariness).between(rival, player).set(10000);
    // Noble's computer players.
    expect(wearyOf(rival, game)).to.be.within(1, 299);
  });

  it('should wear off, and faster in peace', async (): Promise<void> => {
    const { game, player, rival, tired } = await setUp(),
      turn = (): void => game.rules.process(End, game.turn) as never;

    game.extension(warWeariness).between(player, rival).set(10100);
    turn();
    expect(tired()).to.eql([10000, 0]);
    game.interactions.register(new Peace(player, rival, game.rules));
    turn();
    expect(tired()).to.eql([9801, 0]);

    game.extension(warWeariness).between(player, rival).set(50);
    turn();
    expect(game.extension(warWeariness).entries()).lengthOf(0);
  });

  it('should be forgotten when somebody’s out', async (): Promise<void> => {
    const { game, player, rival } = await setUp();

    game.extension(warWeariness).between(player, rival).add(100);
    game.rules.process(Defeated, rival, player);
    expect(game.extension(warWeariness).entries()).lengthOf(0);
  });
});
