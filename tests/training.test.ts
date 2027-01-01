import '../index';
import {
  Archer,
  Axeman,
  Caravel,
  Carrack,
  Explorer,
  Galley,
  Maceman,
  Scout,
  Settlers,
  Spearman,
  Warrior,
  Workers,
} from '../unit/Units';
import { Barracks, Dun, WestPoint } from '../buildings/Buildings';
import { Coast, Grassland, Ocean } from '../world/Terrains';
import { Deity } from '../difficulty/Difficulties';
import { Copper, Fish, Iron, Uranium } from '../resources/Resources';
import {
  GuerillaIPromotion,
  LeadByWarlordPromotion,
} from '../promotions/Promotions';
import {
  experienceDependencies,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Client from '@civ-clone/core-client/Client';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../city/Yields';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import TransportManifest from '@civ-clone/core-unit-transport/TransportManifest';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import { advances } from '../tables/advances';
import { advanceOf } from '../science/advanceTable';
import { barbarianLearning } from '../science/lib/barbarianLearning';
import { expect } from 'chai';
import { listPrice } from '../science/lib/cost';
import { play as playOn } from './lib/play';
import { promotionsOf } from '@civ-clone/core-unit-promotion/promotions';
import { register as registerScience } from '../science/registerRules';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

class Aztec extends Civilization {}

const play = async (...args: Parameters<typeof playOn>) => {
  const played = await playOn(...args),
    { at, found, game, player } = played,
    [treasury] = game.playerTreasuries.getByPlayer(player);

  game.clients.register(new Client(player));

  return {
    ...played,
    treasury,
    build: (city: City, Type: typeof CityImprovement): void =>
      void new Type(city, game.rules),
    claim: (city: City, x: number, y: number): void =>
      void game.extension(tileOwners).claim(at(x, y), city),
    lay: (Type: typeof TerrainFeature, x: number, y: number): void => {
      game.terrainFeatures.register(new (Type as any)(at(x, y).terrain()));
      game.turn.increment();
    },
    town: (by: Player, x: number, y: number): City => {
      const city = found(by, x, y);

      game.extension(tileOwners).claim(at(x, y), city);

      return city;
    },
    /** Which units `city` can train. */
    trains: (city: City): string[] =>
      game.cityBuilds
        .getByCity(city)
        .available()
        .map((item) => item.item() as unknown as Function)
        .filter((Item) => Item.prototype instanceof Unit)
        .map(({ name }) => name),
    costs: (city: City, Type: unknown): number =>
      new BuildItem(Type as any, city, game.rules).cost().value(),
    /** One that `city` has just finished. */
    trained: (city: City, Type: unknown): Unit => {
      const build = game.cityBuilds.getByCity(city);

      build.build(Type as any);
      build.add(new Production(200));
      build.check();

      return game.units.entries().slice(-1)[0];
    },
    offer: (unit: Unit): UpgradeUnit | undefined => {
      unit.moves().set(1);

      return unit
        .actions()
        .find((action) => action instanceof UpgradeUnit) as unknown as
        | UpgradeUnit
        | undefined;
    },
    promotions: (unit: Unit): string[] =>
      promotionsOf(unit, {
        unitImprovementRegistry: game.unitImprovements,
      }).map(({ constructor }) => constructor.name),
  };
};

const priced = (action?: UpgradeUnit): { [name: string]: number } =>
  Object.fromEntries(
    (action?.choices() ?? []).map(({ target, cost }) => [target.name, cost])
  );

describe('what a city is training', (): void => {
  const training = async () => {
    const played = await play(),
      { game, learn, lay, player, town } = played,
      city = town(player, 2, 2),
      build = game.cityBuilds.getByCity(city);

    learn(player, 'Mining');

    return {
      ...played,
      build,
      names: (): string[] =>
        [build.building(), ...build.queue()].map((item) =>
          item === null ? 'nothing' : (item.item() as any).name
        ),
      armed: (): void => {
        learn(player, 'BronzeWorking', 'Hunting');
        lay(Copper, 2, 2);
      },
      start: (): void => void game.rules.process(TurnStart, player),
      turnOf: (): void => played.turn(city),
    };
  };

  it('should go on as what has taken its place, as far on', async (): Promise<void> => {
    const { armed, build, names, start, turnOf } = await training();

    build.build(Warrior as any);
    build.enqueue(Workers as any);
    build.enqueue(Warrior as any);
    turnOf();

    const made = build.progress().value();

    expect(made).to.be.greaterThan(0);
    start();
    expect(names()).to.eql(['Warrior', 'Workers', 'Warrior']);
    armed();
    start();
    expect(names()).to.eql(['Spearman', 'Workers', 'Spearman']);
    expect(build.progress().value()).to.equal(made);
    expect(build.cost().value()).to.equal(35);
  });

  it('should be put aside once it can’t be had', async (): Promise<void> => {
    const { armed, build, game, lay, names, start, turnOf } = await training();

    armed();
    build.build(Axeman as any);
    build.enqueue(Workers as any);
    turnOf();

    const made = build.progress().value();

    game.terrainFeatures
      .entries()
      .filter((feature) => feature instanceof Copper)
      .forEach((feature) => game.terrainFeatures.unregister(feature));
    game.turn.increment();
    start();
    // For its player to say what instead, before what's waiting.
    expect(names()).to.eql(['nothing', 'Workers']);
    expect(build.cleared()!.reason).to.equal('unavailable');
    lay(Copper, 2, 2);
    build.build(Axeman as any);
    expect(made).to.be.greaterThan(0);
    expect(build.progress().value()).to.equal(made);
  });
});

describe('training', (): void => {
  it('should be of Work Boats by any water with something in it', async (): Promise<void> => {
    // A pond of one tile, and the sea down the last column.
    const { lay, learn, player, town, trains } = await play(1, (x, y) =>
        x === 8 || (x === 3 && y === 3) ? new Coast() : new Grassland()
      ),
      [port, inland] = [town(player, 7, 5), town(player, 2, 2)],
      boats = (): boolean[] =>
        [port, inland].map((city) => trains(city).includes('WorkBoat'));

    learn(player, 'Fishing');
    expect(boats()).to.eql([false, false]);
    lay(Fish, 3, 3);
    expect(boats()).to.eql([false, true]);
    lay(Fish, 8, 0);
    expect(boats()).to.eql([true, true]);
  });

  it('should take knowing how, and what it’s made of', async (): Promise<void> => {
    const { lay, learn, player, town, trains } = await play(),
      city = town(player, 2, 2);

    expect(trains(city)).to.eql(['Settlers', 'Workers', 'Warrior']);
    learn(player, 'Archery', 'IronWorking');
    expect(trains(city)).to.eql(['Settlers', 'Workers', 'Warrior', 'Archer']);
    // Mined where it stands, which its player has yet to learn to do.
    lay(Iron, 2, 2);
    expect(trains(city)).not.to.include('Praetorian');
    learn(player, 'Mining');
    expect(trains(city)).to.include('Praetorian');
  });

  it('should take any one of several things, or another’s in place of it', async (): Promise<void> => {
    const { lay, learn, player, town, trains } = await play(),
      city = town(player, 2, 2);

    learn(player, 'BronzeWorking', 'Mining');
    expect(trains(city)).not.to.include('Axeman');
    lay(Copper, 2, 2);
    expect(trains(city)).to.include('Axeman');
  });

  it('should be of what’s newest, once each way on from the old can be had', async (): Promise<void> => {
    const { lay, learn, player, town, trains } = await play(),
      city = town(player, 2, 2);

    learn(player, 'BronzeWorking', 'Mining');
    lay(Copper, 2, 2);
    expect(trains(city)).to.include.members(['Warrior', 'Axeman']);
    learn(player, 'Hunting');
    expect(trains(city)).to.include.members(['Spearman', 'Axeman']);
    expect(trains(city)).not.to.include('Warrior');
    // What comes after an Axeman, and nothing after a Spearman yet.
    learn(player, 'CivilService', 'Machinery');
    expect(trains(city)).to.include.members(['Spearman', 'Maceman']);
    expect(trains(city)).not.to.include('Axeman');
    expect(trains(city)).not.to.include('Warrior');
  });

  it('should be of ships only by the sea', async (): Promise<void> => {
    const { learn, player, town, trains } = await play(1, (x) =>
        x > 5 ? new Ocean() : x === 5 ? new Coast() : new Grassland()
      ),
      inland = town(player, 2, 2),
      port = town(player, 4, 4);

    learn(player, 'Sailing');
    expect(trains(inland)).not.to.include('Galley');
    expect(trains(port)).to.include('Galley');
  });

  it('should be of a civilization’s own units in place of the usual', async (): Promise<void> => {
    const { learn, player, town, trains } = await play(),
      city = town(player, 2, 2);

    player.setCivilization(new Aztec());
    // A Jaguar needs no iron.
    learn(player, 'IronWorking');
    expect(trains(city)).to.include('JaguarWarrior');
    expect(trains(city)).not.to.include('Swordman');
  });

  it('should cost what the table says, and a computer player what the level does', async (): Promise<void> => {
    const { costs, game, player, rival, town } = await play(),
      city = town(rival, 2, 2),
      ours = town(player, 5, 5);

    game.difficulty.set(Deity);
    expect(
      [Warrior, Settlers, Workers].map((Type) => costs(ours, Type))
    ).to.eql([15, 100, 60]);
    expect(
      [Warrior, Settlers, Workers].map((Type) => costs(city, Type))
    ).to.eql(
      // 60%; and 67, and half as much again as the 17 food their city would grow on.
      [9, 92, 36]
    );
  });

  it('should teach a unit what its city can', async (): Promise<void> => {
    const { build, learn, place, player, promotions, town, trained, xp } =
        await play(),
      city = town(player, 2, 2);

    expect(xp(trained(city, Warrior))).to.equal(0);
    build(city, Barracks);
    build(city, Dun);
    expect(xp(trained(city, Warrior))).to.equal(3);
    learn(player, 'Archery');
    expect(promotions(trained(city, Warrior))).to.eql([]);
    expect(promotions(trained(city, Archer))).to.eql([GuerillaIPromotion.name]);
    build(city, WestPoint);
    expect(xp(trained(city, Warrior))).to.equal(7);
    // There's nothing for Workers to learn.
    expect(xp(trained(city, Workers))).to.equal(0);
    expect(xp(place(Warrior, player, 2, 2))).to.equal(0);
  });
});

describe('upgrades', (): void => {
  it('should be to any later unit that the nearest city could train', async (): Promise<void> => {
    const { claim, lay, learn, offer, place, player, town, treasury } =
        await play(),
      city = town(player, 2, 2),
      warrior = place(Warrior, player, 2, 3);

    claim(city, 2, 3);
    expect(offer(warrior)).to.equal(undefined);
    learn(player, 'BronzeWorking', 'Hunting', 'Mining');
    lay(Copper, 2, 2);
    // 20, and 3 for each of the 20 they cost more.
    expect(priced(offer(warrior))).to.eql({ Axeman: 80, Spearman: 80 });
    learn(player, 'CivilService', 'Machinery');
    expect(priced(offer(warrior))).to.eql({ Maceman: 185, Spearman: 80 });
    expect(offer(warrior)!.target()).to.equal(Maceman);

    treasury.set(100);
    offer(warrior)!.perform(Spearman);
    expect(warrior.sourceClass()).to.equal(Spearman);
    expect(treasury.value()).to.equal(20);
    expect(warrior.moves().value()).to.equal(0);
  });

  it('should be on its player’s own land, and by the city that’s nearest', async (): Promise<void> => {
    const { claim, learn, offer, place, player, town } = await play(1, (x) =>
        x > 5 ? new Ocean() : x === 5 ? new Coast() : new Grassland()
      ),
      city = town(player, 2, 2),
      archer = place(Archer, player, 2, 3);

    learn(player, 'Feudalism', 'Archery');
    expect(offer(archer)).to.equal(undefined);
    claim(city, 2, 3);
    expect(priced(offer(archer))).to.eql({ Longbowman: 95 });
  });

  it('should go by what the nearest city has, on the same land', async (): Promise<void> => {
    // A strait down the middle, and the sea at the edge.
    const { claim, lay, learn, offer, place, player, town } = await play(
        1,
        (x) => (x === 4 || x > 7 ? new Coast() : new Grassland())
      ),
      near = town(player, 2, 2),
      warrior = place(Warrior, player, 3, 2),
      islander = place(Archer, player, 5, 2);

    learn(player, 'BronzeWorking', 'Hunting', 'Archery', 'Feudalism');
    claim(near, 3, 2);
    claim(near, 5, 2);
    // Nobody there to do it, however near the city over the water.
    expect(offer(islander)).to.equal(undefined);
    town(player, 7, 5);
    expect(priced(offer(islander))).to.eql({ Longbowman: 95 });
    expect(offer(warrior)).to.equal(undefined);

    // The far city alone has Copper, with no road between them.
    const far = town(player, 1, 5),
      other = place(Warrior, player, 1, 4);

    learn(player, 'Mining');
    lay(Copper, 1, 5);
    claim(far, 1, 4);
    expect(offer(warrior)).to.equal(undefined);
    expect(priced(offer(other))).to.include.keys('Axeman');
  });

  it('should cost a computer player less', async (): Promise<void> => {
    const { game, learn, offer, place, player, town } = await play();

    town(player, 2, 2);
    learn(player, 'Archery', 'Feudalism');

    const archer = place(Archer, player, 2, 2);

    game.clients.unregister(game.clients.getByPlayer(player)!);
    expect(priced(offer(archer))).to.eql({ Longbowman: 47 });
  });

  it('should be to what takes the kind of passengers it has', async (): Promise<void> => {
    const { claim, game, lay, learn, offer, place, player, town } = await play(
        1,
        (x) => (x > 5 ? new Ocean() : x === 5 ? new Coast() : new Grassland())
      ),
      port = town(player, 4, 2),
      carrack = place(Carrack, player, 5, 2);

    claim(port, 5, 2);
    lay(Uranium, 4, 2);
    learn(player, ...advances.map(({ key }) => key));

    const choices = (): string[] => Object.keys(priced(offer(carrack)));

    expect(choices()).to.include('AttackSubmarine');
    game.transports.register(
      new TransportManifest(
        carrack as any,
        place(Explorer, player, 5, 2),
        carrack.tile()
      )
    );
    expect(choices()).to.eql(['AttackSubmarine']);
    game.transports.register(
      new TransportManifest(
        carrack as any,
        place(Axeman, player, 5, 2),
        carrack.tile()
      )
    );
    expect(choices()).to.eql([]);
  });

  it('should leave room for whoever’s aboard, and be for ships in reach of a port', async (): Promise<void> => {
    const { claim, game, lay, learn, offer, place, player, town } = await play(
        1,
        (x) => (x > 5 ? new Ocean() : x === 5 ? new Coast() : new Grassland())
      ),
      inland = town(player, 2, 2),
      galley = place(Galley, player, 5, 2);

    claim(inland, 5, 2);
    learn(player, 'Astronomy');
    expect(offer(galley)).to.equal(undefined);
    town(player, 4, 5);
    expect(priced(offer(galley))).to.eql({ Galleon: 110 });

    const caravel = place(Caravel, player, 5, 2);

    learn(player, 'Chemistry', 'IronWorking', 'Mining');
    lay(Iron, 4, 5);
    expect(priced(offer(caravel))).to.include.keys('Frigate');
    game.transports.register(
      new TransportManifest(
        caravel as any,
        place(Scout, player, 5, 2),
        caravel.tile()
      )
    );
    // There's nowhere to put it on one of those.
    expect(offer(caravel)).to.equal(undefined);
  });

  it('should bring what comes with the new, and leave no more than 10 of its experience', async (): Promise<void> => {
    const {
        game,
        learn,
        offer,
        place,
        player,
        promote,
        promotions,
        town,
        treasury,
        xp,
      } = await play(),
      dependencies = experienceDependencies(game);

    town(player, 2, 2);
    learn(player, 'Compass', 'Hunting');
    treasury.set(1000);

    const scout = place(Scout, player, 2, 2),
      led = place(Scout, player, 2, 2);

    gainExperience(scout, 17, 'battle', dependencies);
    gainExperience(led, 17, 'battle', dependencies);
    promote(led, LeadByWarlordPromotion);
    expect([scout, led].map((unit) => offer(unit)!.cost())).to.eql([95, 0]);
    [scout, led].forEach((unit) => offer(unit)!.perform());
    expect(scout.sourceClass()).to.equal(Explorer);
    expect([scout, led].map(xp)).to.eql([10, 17]);
    expect(promotions(scout)).to.eql([
      'GuerillaIPromotion',
      'WoodsmanIPromotion',
    ]);
  });

  it('should cost barbarians nothing', async (): Promise<void> => {
    const { barbarians, learn, offer, place, town } = await play();

    town(barbarians, 2, 2);
    learn(barbarians, 'Feudalism', 'Archery');
    expect(offer(place(Archer, barbarians, 2, 2))!.cost()).to.equal(0);
  });
});

describe('barbarians', (): void => {
  it('should build what they know how to, and nothing that isn’t for them', async (): Promise<void> => {
    const { barbarians, builds, learn, town } = await play(),
      city = town(barbarians, 2, 2);

    expect(builds(city)).to.eql(['Barracks', 'Workers', 'Warrior']);
    learn(barbarians, 'Archery', 'Mysticism');
    expect(builds(city)).to.include.members(['Archer', 'Monument']);
  });

  it('should learn what enough of the others know, in time', async (): Promise<void> => {
    const { barbarians, game, learn, player, rival } = await play(),
      archery = advanceOf('Archery'),
      knows = (): boolean =>
        game.playerResearch.getByPlayer(barbarians).completed(archery);

    registerScience(game);
    expect(barbarianLearning(archery, game)).to.equal(0);
    learn(player, 'Archery');
    // Half of them: 3% of a half, less what's over.
    expect(barbarianLearning(archery, game)).to.equal(1);
    learn(rival, 'Archery');
    expect(barbarianLearning(archery, game)).to.equal(3);

    const price = listPrice(archery, barbarians, game),
      turns = Math.ceil(price / Math.floor((price * 3) / 100));

    for (let turn = 1; turn < turns; turn++) {
      game.rules.process(TurnStart, barbarians);
    }

    expect(knows()).to.equal(false);
    game.rules.process(TurnStart, barbarians);
    expect(knows()).to.equal(true);
  });
});
