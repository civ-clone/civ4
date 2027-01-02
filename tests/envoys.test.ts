import '../index';
import { Iron } from '../resources/Resources';
import { GreatEngineer } from '../unit/Units';
import { BuddhistMissionary, MiningIncExecutive } from '../unit/NewUnits';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import {
  branchWorth,
  branchesToCome,
  paidFromAbroad,
} from '../computer-player/lib/branches';
import { corporationsIn, openIn } from '../corporations/lib/corporations';
import { foundedCorporations } from '../corporations/FoundedCorporation';
import { foundReligion } from '../religion/lib/found';
import { religionsIn } from '../religion/lib/religions';
import City from '@civ-clone/core-city/City';
import { Gold } from '../city/Yields';
import { Road } from '../improvements/TileImprovements';
import { Grassland } from '../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';
import { unitsWanted } from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import { buildingCalled } from '../buildings/buildingTable';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { civicCalled } from '../civics/lib/civics';
import { civicWorth } from '../computer-player/lib/civicWorth';
import { corporationCalled } from '../corporations/corporationTable';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { openingCost } from '../corporations/lib/executives';
import { missionWorth, missionsFrom } from '../computer-player/lib/missions';
import { play as playOn } from './lib/play';
import { playerReligions } from '../religion/PlayerReligion';
import { register } from '../computer-player/registerRules';
import { religionCalled } from '../religion/religionTable';
import { unitEntry } from '../unit/unitTable';

const mining = corporationCalled('MiningInc'),
  buddhism = religionCalled('Buddhism');

/** A computer player with two cities, and another they've open borders with or not. */
const play = async () => {
  const played = await playOn(1, () => new Grassland()),
    { found, game, learn, player, rival } = played;

  register(game);
  learn(player, 'Mining', 'IronWorking', 'Corporation', 'Railroad');
  learn(rival, 'Mining', 'IronWorking');

  return {
    ...played,
    cities: [found(player, 1, 1), found(player, 3, 1), found(rival, 6, 5)],
    lay: (...cities: City[]): void => {
      cities.forEach((city) =>
        game.terrainFeatures.register(new (Iron as any)(city.tile().terrain()))
      );
      game.turn.increment();
    },
    gold: (amount: number): void =>
      game.playerTreasuries.getByPlayerAndType(player, Gold).set(amount),
    govern: (by: Player, ...civics: string[]): void => {
      const registry = game.extension(playerCivics),
        own = registry.getByPlayer(by) ?? new PlayerCivics(by, []);

      if (!registry.includes(own)) {
        registry.register(own);
      }

      own.change(civics, 0, 0);
    },
    headquarters: (city: City): void =>
      void new (buildingCalled('MiningInc').building as any)(city, game.rules),
    order: (unit: Unit): Promise<boolean> =>
      game.strategies.attempt(new PlayerAction(unit.player(), unit)),
    wanted: (city: City, ...units: (typeof Unit)[]): string[] =>
      unitsWanted(
        game.rules,
        city,
        units.map((unit) => ({ cost: 100, turns: 5, unit }))
      ).map(({ unit }) => unit.name),
  };
};

describe('computer players with something to spread', (): void => {
  it('should found a corporation with a great person, where it will do well', async (): Promise<void> => {
    const { at, cities, game, lay, order, place, player } = await play(),
      engineer = place(GreatEngineer, player, 2, 1);

    // There's nowhere to, and then there is.
    await order(engineer);
    expect(engineer.destroyed()).to.equal(false);
    lay(cities[0], cities[1]);

    // A third of the way to what it takes: one that does well in one city isn't worth them.
    await order(engineer);
    expect(engineer.tile() === at(2, 1)).to.equal(true);
    engineer.moves().set(1);
    expect(branchWorth(cities[0], mining, game, true)).to.equal(2);
    new Road(at(2, 1), game.rules);
    game.turn.increment();
    expect(branchWorth(cities[0], mining, game, true)).to.equal(4);

    for (let turn = 0; turn < 4 && !engineer.destroyed(); turn++) {
      engineer.moves().set(1);
      await order(engineer);
    }

    expect(
      cities.slice(0, 2).some((city) => corporationsIn(city, game).length > 0)
    ).to.equal(true);
  });

  it('should send Executives to their own cities, and then to friends', async (): Promise<void> => {
    const {
        cities,
        game,
        gold,
        headquarters,
        lay,
        order,
        place,
        player,
        wanted,
      } = await play(),
      [home, other] = cities,
      entry = unitEntry(MiningIncExecutive)!,
      targets = (): City[] => missionsFrom(home.tile(), player, entry, game);

    lay(...cities);
    headquarters(home);
    gold(0);
    expect(targets().length).to.equal(0);
    expect(wanted(home, MiningIncExecutive)).to.eql([]);
    gold(500);
    expect(targets().length).to.equal(1);
    expect(targets()[0] === other).to.equal(true);
    expect(wanted(home, MiningIncExecutive)).to.eql(['MiningIncExecutive']);

    const cost = openingCost(player, other, mining, game),
      growth = game.cityGrowth.getByCity(other);

    gold(cost);
    expect(targets().length).to.equal(1);

    const sent = place(MiningIncExecutive, player, 1, 1);

    // One is enough, for one city.
    expect(wanted(home, MiningIncExecutive)).to.eql([]);

    for (let turn = 0; turn < 4 && !sent.destroyed(); turn++) {
      sent.moves().set(1);
      expect(await order(sent)).to.equal(true);
    }

    expect(sent.destroyed()).to.equal(true);
    expect(corporationsIn(other, game)).to.eql([mining]);

    // Nobody's borders are open, so there's nobody else to go to.
    expect(targets().length).to.equal(0);

    // Nor do they want one in a city where it'd cost more than it makes.
    game.extension(foundedCorporations).called('MiningInc')!.close(other);
    gold(500);
    expect(targets().length).to.equal(1);

    while (growth.size() < 20) {
      growth.grow();
    }

    expect(targets().length).to.equal(0);
  });

  it('should have Missionaries take their religion where there is none', async (): Promise<void> => {
    const { cities, game, order, place, player, wanted } = await play(),
      [home, other] = cities;

    foundReligion(player, buddhism, game);

    const holy = cities.find((city) => religionsIn(city, game).length > 0)!,
      without = holy === home ? other : home;

    expect(wanted(holy, BuddhistMissionary)).to.eql([BuddhistMissionary.name]);

    const sent = place(
      BuddhistMissionary,
      player,
      holy.tile().x(),
      holy.tile().y()
    );

    for (let turn = 0; turn < 4 && !sent.destroyed(); turn++) {
      sent.moves().set(1);
      await order(sent);
    }

    expect(sent.destroyed()).to.equal(true);
    expect(wanted(holy, BuddhistMissionary).length).to.equal(
      religionsIn(without, game).length > 0 ? 0 : 1
    );
  });

  it('should rather keep the chance to spread one than close its doors', async (): Promise<void> => {
    const { cities, game, headquarters, lay, player } = await play(),
      [home, other] = cities,
      worth = (): number =>
        civicWorth(player, civicCalled('StateProperty')!, game);

    lay(home);
    headquarters(home);
    expect(branchesToCome(player, game)).to.equal(0);

    const before = worth();

    lay(other);
    expect(branchesToCome(player, game)).to.equal(2);
    expect(worth()).to.equal(before - 1);
  });

  it('should want Executives more, the better the branches they could open', async (): Promise<void> => {
    const { cities, game, gold, headquarters, lay, player } = await play(),
      [home, other, theirs] = cities,
      executive = unitEntry(MiningIncExecutive)!,
      missionary = unitEntry(BuddhistMissionary)!;

    lay(home, other, theirs);
    headquarters(home);
    gold(500);
    expect(missionWorth(player, missionary, [other], game)).to.equal(5);
    expect(missionWorth(player, executive, [other], game)).to.equal(12);
    expect(missionWorth(player, executive, [other, theirs], game)).to.equal(14);
  });

  it('should weigh what its corporations bring in before closing its doors to them', async (): Promise<void> => {
    const { cities, game, headquarters, lay, player } = await play(),
      [home, , theirs] = cities,
      worth = (key: string): number =>
        civicWorth(player, civicCalled(key)!, game),
      before = ['StateProperty', 'Mercantilism', 'FreeMarket'].map(worth);

    lay(...cities);
    headquarters(home);
    openIn(theirs, mining, game);
    expect(paidFromAbroad(player, game)).to.equal(4);

    const after = ['StateProperty', 'Mercantilism', 'FreeMarket'].map(worth);

    expect(after[0]).to.be.below(before[0]);
    expect(after[1]).to.equal(before[1]);
    expect(after[2]).to.be.above(before[2]);
  });
});
