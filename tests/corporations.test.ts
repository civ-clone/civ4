import '../index';
import { MiningIncExecutive, StdEthanolExecutive } from '../unit/NewUnits';
import { Corn, Iron } from '../resources/Resources';
import { Gold, Production, Research } from '../city/Yields';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import { branchCost, branchesCost } from '../corporations/lib/upkeep';
import {
  corporationsIn,
  isActiveIn,
  isLetIn,
  mayOpenIn,
  openIn,
} from '../corporations/lib/corporations';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { ConstructBuilding } from '../great-people/Actions/ConstructBuilding';
import { Courthouse } from '../buildings/Buildings';
import { Grassland } from '../world/Terrains';
import { GreatEngineer } from '../unit/Units';
import { OpenBranch } from '../corporations/Actions/OpenBranch';
import Player from '@civ-clone/core-player/Player';
import { Road } from '../improvements/TileImprovements';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Unit from '@civ-clone/core-unit/Unit';
import { bonuses } from '../tables/bonuses';
import { buildingCalled } from '../buildings/buildingTable';
import { corporationCalled } from '../corporations/corporationTable';
import { expect } from 'chai';
import { foundedCorporations } from '../corporations/FoundedCorporation';
import { inflationFor } from '../treasury/lib/costs';
import { mayBeFoundedIn } from '../corporations/lib/found';
import { maintenanceOf } from '../treasury/lib/maintenance';
import { openingChance, openingCost } from '../corporations/lib/executives';
import { play as playOn } from './lib/play';
import { reload } from './lib/reload';
import { amountsIn, resourcesOf } from '../network/lib/resources';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

/** What has to be known to trade in a resource. */
const tradedWith = (key: string): string =>
  bonuses.find((bonus) => bonus.key === key)!.techCityTrade!;

const mining = corporationCalled('MiningInc'),
  ethanol = corporationCalled('StandardEthanol'),
  constructions = corporationCalled('CreativeConstructions');

const headquartersOf = ({ key }: { key: string }): typeof CityImprovement =>
  buildingCalled(key).building;

/** Two players with a city each, and a second of the person's. */
const play = async () => {
  const played = await playOn(1, () => new Grassland()),
    { at, found, game, player, rival } = played,
    told: [string, ...unknown[]][] = [];

  game.clients.register(new Client(player));
  ['founded', 'spread', 'mission'].forEach((event) =>
    game.engine.on(`corporation:${event}` as any, (...args: unknown[]) =>
      told.push([event, ...args])
    )
  );

  const cities = [found(player, 1, 1), found(player, 4, 1), found(rival, 6, 5)];

  played.learn(player, 'IronWorking', 'Mining');
  played.learn(rival, 'IronWorking', 'Mining');

  return {
    ...played,
    cities,
    told,
    /** `city` has the use of a resource from its own tile. */
    lay: (Type: typeof TerrainFeature, city: City): void => {
      game.terrainFeatures.register(new (Type as any)(city.tile().terrain()));
      game.turn.increment();
    },
    govern: (by: Player, ...civics: string[]): void => {
      const registry = game.extension(playerCivics),
        own = registry.getByPlayer(by) ?? new PlayerCivics(by, []);

      if (!registry.includes(own)) {
        registry.register(own);
      }

      own.change(civics, 0, 0);
    },
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
    headquarters: (corporation: { key: string }, city: City) =>
      new (headquartersOf(corporation) as any)(
        city,
        game.rules
      ) as CityImprovement,
    gold: (by: Player) => game.playerTreasuries.getByPlayerAndType(by, Gold),
    branch: (unit: Unit): OpenBranch | undefined =>
      unit
        .actions()
        .find((each): each is OpenBranch => each instanceof OpenBranch),
  };
};

describe('corporations', (): void => {
  it('should be founded as its headquarters are built, where there is something for it to use', async (): Promise<void> => {
    const { builds, cities, game, headquarters, lay, learn, player, told } =
        await play(),
      [city, other] = cities;

    learn(player, 'Corporation', 'Railroad');
    expect(builds(city)).not.to.include('MiningInc');
    lay(Iron, city);

    // Only great people build them.
    expect(mayBeFoundedIn(city, mining, game)).to.equal(true);
    expect(mayBeFoundedIn(other, mining, game)).to.equal(false);

    headquarters(mining, city);

    const founded = game.extension(foundedCorporations).called('MiningInc')!;

    expect(founded.headquarters() === city).to.equal(true);
    expect([founded.turn(), founded.cities().length]).to.eql([
      game.turn.value(),
      1,
    ]);
    expect(told.map(([event]) => event)).to.eql(['founded', 'spread']);
    expect(told[0][1] === player && told[0][3] === city).to.equal(true);

    // Once, in a game, and no rival's where it's run from.
    lay(Iron, other);
    expect(mayBeFoundedIn(other, mining, game)).to.equal(false);
    expect(mayBeFoundedIn(other, constructions, game)).to.equal(true);
    expect(mayBeFoundedIn(city, constructions, game)).to.equal(false);
    expect(mayOpenIn(city, constructions, game)).to.equal(false);
  });

  it('should be founded by a great person of its kind', async (): Promise<void> => {
    const { at, cities, game, lay, learn, place, player } = await play(),
      engineer = place(GreatEngineer, player, 1, 1),
      offered = (): string[] =>
        engineer
          .actions()
          .filter(
            (each): each is ConstructBuilding =>
              each instanceof ConstructBuilding
          )
          .flatMap((each) => each.choices())
          .map((building: typeof CityImprovement) => building.name);

    learn(player, 'Corporation', 'Railroad');
    expect(offered()).not.to.include(headquartersOf(mining).name);
    lay(Iron, cities[0]);
    expect(offered()).to.include(headquartersOf(mining).name);
    engineer
      .actions(at(1, 1))
      .find(
        (each): each is ConstructBuilding => each instanceof ConstructBuilding
      )!
      .perform(headquartersOf(mining));
    expect(corporationsIn(cities[0], game)).to.eql([mining]);
  });

  it('should make more the more it has to work with, and pay whoever it is run by for every branch', async (): Promise<void> => {
    const { cities, game, headquarters, lay, learn, makes, player } =
        await play(),
      [city, other, theirs] = cities;

    learn(player, 'Banking');
    lay(Iron, city);
    lay(Iron, other);
    lay(Iron, theirs);

    const production = makes(city, Production),
      gold = makes(city, Gold);

    headquarters(mining, city);

    // As much again four times over, in a world this small.
    expect(makes(city, Production) - production).to.equal(4);
    expect(makes(city, Gold) - gold).to.equal(4);

    openIn(other, mining, game);
    openIn(theirs, mining, game);
    expect(makes(city, Gold) - gold).to.equal(12);
    expect(makes(other, Gold)).to.equal(0);

    // Two of it, by road.
    for (const x of [2, 3]) {
      new Road(city.tile().map().get(x, 1), game.rules);
    }

    game.turn.increment();
    expect(makes(city, Production) - production).to.equal(8);
    expect(makes(theirs, Production)).to.equal(production + 4);
  });

  it('should cost whoever has a branch, more for a larger city, and less with a Courthouse', async (): Promise<void> => {
    const { cities, game, govern, headquarters, lay, player } = await play(),
      [city, other] = cities;

    lay(Iron, other);
    lay(Iron, city);
    headquarters(mining, city);

    const before = maintenanceOf(other, game);

    openIn(other, mining, game);

    const cost = branchesCost(other, game);

    // 4 gold for whoever runs it and 4 for the iron, at the size of one.
    expect(cost).to.equal(branchCost(other, mining, game));
    expect(cost).to.be.within(700, 800);
    expect(maintenanceOf(other, game)).to.equal(before + cost);

    while (game.cityGrowth.getByCity(other).size() < 10) {
      game.cityGrowth.getByCity(other).grow();
    }

    expect(branchesCost(other, game) / cost).to.be.closeTo(27 / 18, 0.01);

    const full = branchesCost(other, game),
      all = maintenanceOf(other, game);

    new Courthouse(other, game.rules);
    expect(maintenanceOf(other, game)).to.equal(Math.floor(all / 2));

    govern(player, 'FreeMarket');
    expect(branchesCost(other, game) / full).to.be.closeTo(0.75, 0.01);
    govern(player, 'Environmentalism');
    expect(branchesCost(other, game) / full).to.be.closeTo(1.25, 0.01);

    // What a player pays has inflation put on all of it, which has it cost no more late in a game than early.
    govern(player);

    for (let turn = 0; turn < 300; turn++) {
      game.turn.increment();
    }

    const inflation = inflationFor(player, game);

    expect(inflation).to.be.above(20);
    expect(
      (branchesCost(other, game) * (100 + inflation)) / 100 / full
    ).to.be.closeTo(1, 0.01);
  });

  it('should do nothing where it is not let in', async (): Promise<void> => {
    const { cities, game, govern, headquarters, lay, makes, player, rival } =
        await play(),
      [city, , theirs] = cities;

    lay(Iron, city);
    lay(Iron, theirs);

    const production = makes(theirs, Production);

    headquarters(mining, city);
    openIn(theirs, mining, game);

    const gold = makes(city, Gold);

    govern(rival, 'Mercantilism');
    expect(isLetIn(rival, mining, game)).to.equal(false);
    expect(isActiveIn(theirs, mining, game)).to.equal(false);
    expect(makes(theirs, Production)).to.equal(production);
    expect(branchesCost(theirs, game)).to.equal(0);
    expect(makes(city, Gold)).to.equal(gold - 4);

    // Whoever runs it lets their own in, but not under State Property.
    govern(player, 'Mercantilism');
    expect(isLetIn(player, mining, game)).to.equal(true);
    govern(player, 'StateProperty');
    expect(isLetIn(player, mining, game)).to.equal(false);
    expect(mayBeFoundedIn(city, ethanol, game)).to.equal(false);

    // It's still there for when they do.
    govern(rival);
    expect(isActiveIn(theirs, mining, game)).to.equal(true);
  });

  it('should make what it makes of what there is, for that city alone', async (): Promise<void> => {
    const { cities, game, headquarters, lay, learn, makes, player } =
        await play(),
      [city, other] = cities;

    learn(player, tradedWith('Corn'));
    lay(Corn, city);

    const research = makes(city, Research);

    headquarters(ethanol, city);
    expect(makes(city, Research) - research).to.equal(8);
    expect([...resourcesOf(city, game)]).to.eql(['Corn']);

    learn(player, tradedWith('Oil'));
    expect([...resourcesOf(city, game)].sort()).to.eql(['Corn', 'Oil']);
    expect(amountsIn(city, game)('Oil')).to.equal(1);
    expect([...resourcesOf(other, game)]).to.eql([]);
  });

  it('should be taken to cities by Executives, who are trained where it is and are paid for', async (): Promise<void> => {
    const {
        branch,
        builds,
        cities,
        game,
        gold,
        headquarters,
        lay,
        learn,
        luck,
        place,
        player,
        told,
      } = await play(),
      [city, other] = cities;

    lay(Iron, city);
    lay(Iron, other);
    learn(player, 'Corporation');
    expect(builds(city)).not.to.include('MiningIncExecutive');
    headquarters(mining, city);
    expect(builds(city)).to.include('MiningIncExecutive');
    expect(builds(other)).not.to.include('MiningIncExecutive');

    const sent = (): Unit => place(MiningIncExecutive, player, 4, 1),
      first = sent(),
      cost = openingCost(player, other, mining, game);

    expect(cost).to.be.within(50, 60);
    gold(player).set(cost - 1);
    expect(branch(first)).to.equal(undefined);
    gold(player).set(cost + 5);
    expect([branch(first)!.cost(), branch(first)!.corporation()]).to.eql([
      cost,
      'MiningInc',
    ]);
    expect(branch(place(MiningIncExecutive, player, 1, 1))).to.equal(undefined);
    expect(branch(place(StdEthanolExecutive, player, 4, 1))).to.equal(
      undefined
    );

    // With nothing else there it's all but sure.
    expect(openingChance(first, other, mining, game)).to.equal(100);
    luck(0.999);
    told.length = 0;
    first.action(branch(first)!);
    expect(first.destroyed()).to.equal(true);
    expect(gold(player).value()).to.equal(5);
    expect(corporationsIn(other, game)).to.eql([mining]);
    expect(told.map(([event]) => event)).to.eql(['spread', 'mission']);
    expect([told[1][3], told[1][4]]).to.eql(['MiningInc', true]);
  });

  it('should take hold less surely where there are others, and abroad', async (): Promise<void> => {
    const {
        branch,
        cities,
        game,
        gold,
        headquarters,
        lay,
        luck,
        place,
        player,
        told,
      } = await play(),
      [city, other, theirs] = cities;

    lay(Iron, city);
    lay(Iron, other);
    lay(Iron, theirs);
    headquarters(mining, city);
    headquarters(ethanol, other);

    const here = place(MiningIncExecutive, player, 4, 1);

    // 40, and six parts in seven of the rest.
    expect(openingChance(here, other, mining, game)).to.equal(91);
    openIn(theirs, ethanol, game);
    expect(openingChance(here, theirs, mining, game)).to.equal(88);
    expect(openingCost(player, theirs, mining, game)).to.equal(
      openingCost(player, other, mining, game) * 2
    );

    gold(player).set(1000);
    luck(0.91);
    told.length = 0;
    here.action(branch(here)!);
    expect([here.destroyed(), gold(player).value() < 1000]).to.eql([
      true,
      true,
    ]);
    expect(told.map(([event, , , , opens]) => [event, opens])).to.eql([
      ['mission', false],
    ]);
    expect(corporationsIn(other, game)).to.eql([ethanol]);
  });

  it('should take the place of its rivals, for more', async (): Promise<void> => {
    const { cities, game, headquarters, lay, player, told } = await play(),
      [city, other, theirs] = cities;

    lay(Iron, city);
    lay(Iron, other);
    lay(Iron, theirs);
    headquarters(mining, city);
    openIn(theirs, mining, game);

    const alone = openingCost(player, other, constructions, game);

    openIn(other, mining, game);
    expect(openingCost(player, other, constructions, game)).to.equal(alone * 3);

    headquarters(constructions, other);
    expect(corporationsIn(other, game)).to.eql([constructions]);
    told.length = 0;
    openIn(theirs, constructions, game);
    expect(corporationsIn(theirs, game)).to.eql([constructions]);
    expect((told[0][3] as any[]).map((closed) => closed.name())).to.eql([
      'MiningInc',
    ]);
    expect(corporationsIn(city, game)).to.eql([mining]);
  });

  it('should go on with its headquarters gone', async (): Promise<void> => {
    const { cities, game, headquarters, lay } = await play(),
      [city, other] = cities;

    lay(Iron, city);
    lay(Iron, other);
    headquarters(mining, city);
    openIn(other, mining, game);
    city.destroy();

    const founded = game.extension(foundedCorporations).called('MiningInc')!;

    expect(founded.headquarters()).to.equal(null);
    expect(founded.cities().length).to.equal(1);
    expect(isActiveIn(other, mining, game)).to.equal(true);
  });

  it('should go on in a game loaded again', async (): Promise<void> => {
    const { cities, game, headquarters, lay } = await play(),
      [city, other] = cities;

    lay(Iron, city);
    lay(Iron, other);
    headquarters(mining, city);
    openIn(other, mining, game);

    const loaded = reload(game),
      founded = loaded.extension(foundedCorporations).called('MiningInc')!;

    expect(founded.headquarters()!.name()).to.equal(city.name());
    expect(founded.cities().map((each) => each.name())).to.eql(
      [city, other].map((each) => each.name())
    );
    expect(loaded.cities.includes(founded.cities()[1])).to.equal(true);
    expect(isActiveIn(founded.cities()[1], mining, loaded)).to.equal(true);
  });
});
