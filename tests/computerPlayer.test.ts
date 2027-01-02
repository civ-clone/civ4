import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { playerCivics } from '../civics/PlayerCivics';
import { areEnemies } from '../diplomacy/lib/enemies';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import {
  Archer,
  Axeman,
  Chariot,
  GreatEngineer,
  Privateer,
  Galley,
  Settlers,
  Swordman,
  Warrior,
  Wolf,
  WorkBoat,
  Workers,
} from '../unit/Units';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import { Corn, Fish } from '../resources/Resources';
import { Research, Tax } from '../trade-rate/TradeRates';
import Action from '@civ-clone/core-unit/Action';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Expansion from '@civ-clone/base-leader-personality/Rules/Player/Expansion';
import { FishingBoats } from '../improvements/TileImprovements';
import { Gold, Research as Bulbs } from '../city/Yields';
import { LandWork } from '../computer-player/lib/LandWork';
import { Library } from '../buildings/Buildings';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Farm } from '../improvements/TileImprovements';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Seen from '@civ-clone/base-unit-seen/Rules/Seen';
import Priority from '@civ-clone/core-rule/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { anarchyFor } from '../civics/lib/civics';
import { battleOdds } from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import { foundReligion } from '../religion/lib/found';
import { isDangerous } from '../computer-player/lib/guards';
import { religionsIn, stateReligionOf } from '../religion/lib/religions';
import { religionCalled } from '../religion/religionTable';
import { withdrawal } from '../unit/lib/battle';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Normal from '@civ-clone/core-rule/Priorities/Normal';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import { Pyramids } from '../buildings/Wonders';
import Resource from '@civ-clone/core-terrain-feature/TerrainFeature';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../science/advanceTable';
import {
  advanceWorth,
  learningWorth,
} from '../computer-player/lib/advanceWorth';
import { citySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { civicsOf } from '../civics/lib/civics';
import { expect } from 'chai';
import { isAttackerBy } from '@civ-clone/base-strategy-ai/Rules/Attacker';
import { leaderTraits } from '../computer-player/personality';
import { leaderTable } from '../civilizations/leaderTable';
import {
  Aggressive,
  Expansionist,
  Friendly,
  NormalMilitarism,
} from '@civ-clone/library-civilization/Traits';
import { oddsOf, winning } from '../computer-player/lib/odds';
import { play as shared } from './lib/play';
import { register } from '../computer-player/registerRules';
import { settlersFirst } from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import { unitWorth } from '@civ-clone/base-strategy-ai/Rules/UnitWorth';

const play = async (...args: Parameters<typeof shared>) => {
  const played = await shared(...args),
    { at, found, game } = played;

  register(game);

  return {
    ...played,
    /** A city of `size`. */
    town: (by: Player, x: number, y: number, size: number): City => {
      const city = found(by, x, y),
        growth = game.cityGrowth.getByCity(city);

      while (growth.size() < size) {
        growth.grow();
      }

      return city;
    },
    put: (Type: typeof Resource, x: number, y: number): void =>
      game.terrainFeatures.register(new (Type as any)(at(x, y).terrain())),
    /** Has the strategies see to `unit`: whether one of this rule set's did. */
    order: (unit: Unit): Promise<boolean> =>
      game.strategies.attempt(new PlayerAction(unit.player(), unit)),
    move: (unit: Unit, to: Tile): void =>
      unit.action(
        unit
          .actions(to)
          .find((action: Action) => action.constructor.name === 'Move')!
      ),
    jobs: (tile: Tile, by: Player) =>
      game.rules.process(TerrainJobs, tile, by).flat(),
  };
};

const where = (unit: Unit): string => `${unit.tile().x()},${unit.tile().y()}`;

describe('where computer players settle', (): void => {
  it('should be on free land good enough for a city', async (): Promise<void> => {
    const { at, game, player } = await play(),
      worth = (x: number, y: number) =>
        citySiteWorth(game.rules, player, at(x, y));

    expect(worth(3, 3)?.worth).to.be.greaterThan(0);
    expect(worth(8, 3)).to.equal(null);
  });

  it('should be worth less near a city, and more for a resource', async (): Promise<void> => {
    const { at, found, game, player, put } = await play(),
      worth = () => citySiteWorth(game.rules, player, at(4, 3))?.worth ?? 0,
      before = worth();

    put(Corn, 4, 4);
    expect(worth()).to.be.greaterThan(before);

    const richer = worth();

    found(player, 1, 3);
    expect(worth()).to.be.lessThan(richer);
  });

  it('should never be on somebody else’s land', async (): Promise<void> => {
    const { at, found, game, player, rival } = await play();

    found(rival, 3, 3);
    expect(citySiteWorth(game.rules, player, at(4, 3))).to.equal(null);
  });

  it('should send nobody from a city with no guard to spare', async (): Promise<void> => {
    const { game, place, player, town } = await play(),
      city = town(player, 2, 3, 2);

    place(Warrior, player, 2, 3);
    expect(settlersFirst(game.rules, city)).to.equal(false);
    place(Warrior, player, 2, 3);
    expect(settlersFirst(game.rules, city)).to.equal(true);
    // One lot at a time, to begin with.
    place(Settlers, player, 4, 3);
    expect(settlersFirst(game.rules, city)).to.equal(false);
  });

  it('should wait until a city is large enough', async (): Promise<void> => {
    const { builds, found, game, place, player } = await play(),
      city = found(player, 2, 3);

    place(Warrior, player, 2, 3);
    place(Warrior, player, 2, 3);
    expect(settlersFirst(game.rules, city)).to.equal(false);
    expect(builds(city)).not.to.include('Settlers');
    game.cityGrowth.getByCity(city).grow();
    expect(builds(city)).to.include('Settlers');
  });

  it('should be nowhere once they can’t afford more, but for their first few', async (): Promise<void> => {
    const { found, game, player } = await play(),
      expansion = () =>
        game.rules
          .process(Expansion, player)
          .reduce((total, by) => total * by, 1);

    found(player, 1, 1);
    found(player, 4, 1);
    expect(expansion()).to.be.greaterThan(0);

    // Four small cities pay more than half of what they make.
    found(player, 1, 5);
    found(player, 4, 5);
    Array.from(
      { length: 40 },
      () =>
        new (Warrior as any)(
          null,
          player,
          game.cities.entries()[0].tile(),
          game.rules
        )
    );
    expect(expansion()).to.equal(0);
  });
});

describe('who goes with a computer player’s Settlers', (): void => {
  const setUp = async () => {
    const played = await play(),
      { place, player, town } = played;

    town(player, 2, 3, 2);

    return {
      ...played,
      guards: [place(Warrior, player, 2, 3), place(Warrior, player, 2, 3)],
      settlers: place(Settlers, player, 2, 3),
    };
  };

  it('should be a guard who waits for them, then goes a step behind', async (): Promise<void> => {
    const { at, guards, move, order, settlers } = await setUp();

    expect(await order(guards[0])).to.equal(true);
    expect(guards[0].active()).to.equal(false);

    move(settlers, at(3, 3));
    expect(guards.map(where).sort()).to.eql(['2,3', '3,3']);
    // They'd have gone on alone.
    expect(settlers.moves().value()).to.equal(0);
  });

  it('should leave them to found a city where they were going', async (): Promise<void> => {
    const { at, game, move, place, player, put, world } = await play(),
      worth = (tile: Tile): number =>
        citySiteWorth(game.rules, player, tile)?.worth ?? 0;

    put(Corn, 5, 3);

    const [best] = world.entries().sort((a, b) => worth(b) - worth(a)),
      from = best.getNeighbours().find((tile) => tile.isLand())!,
      settlers = place(Settlers, player, from.x(), from.y()),
      guard = place(Warrior, player, from.x(), from.y());

    move(settlers, best);
    expect(where(guard)).to.equal(where(settlers));
    expect(settlers.moves().value()).to.equal(1);
  });

  it('should be nobody where that leaves the city to itself', async (): Promise<void> => {
    const { at, guards, move, settlers } = await setUp();

    guards[1].destroy();
    move(settlers, at(3, 3));
    expect(where(guards[0])).to.equal('2,3');
    expect(settlers.moves().value()).to.equal(1);
  });

  it('should be nobody for a person, who sees to it', async (): Promise<void> => {
    const { at, game, guards, move, order, player, settlers } = await setUp();

    game.clients.register(new Client(player));
    expect(await order(guards[0])).to.equal(false);
    move(settlers, at(3, 3));
    expect(guards.map(where)).to.eql(['2,3', '2,3']);
  });
});

describe('a computer player’s Workers', (): void => {
  it('should improve a resource before anything else, and then join it up', async (): Promise<void> => {
    const { at, found, game, jobs, learn, player, put } = await play();

    learn(player, 'Agriculture', 'TheWheel');
    found(player, 3, 3);
    put(Corn, 3, 4);

    const [farm] = jobs(at(3, 4), player),
      [plain] = jobs(at(3, 2), player);

    expect(farm.improvement).to.equal('buildFarm');
    expect(farm.value).to.be.greaterThan(plain?.value ?? 0);
    expect(
      jobs(at(3, 4), player).some(({ improvement }) => improvement === 'road')
    ).to.equal(false);
    expect(
      game.rules
        .process(TerrainWorkSite, at(3, 4), player, 'mine', null as any)
        .every(Boolean)
    ).to.equal(false);
  });

  it('should keep off land an enemy is near, unless somebody holds it', async (): Promise<void> => {
    const { at, found, jobs, learn, place, player, put, rival } = await play();

    learn(player, 'Agriculture');
    found(player, 2, 3);
    put(Corn, 3, 4);
    expect(jobs(at(3, 4), player)).lengthOf(1);
    place(Warrior, rival, 5, 4);
    expect(jobs(at(3, 4), player)).lengthOf(0);
    place(Warrior, player, 3, 4);
    expect(jobs(at(3, 4), player)).lengthOf(1);
  });

  it('should go to a city when an enemy comes, and stay there', async (): Promise<void> => {
    const { found, order, place, player, rival } = await play(),
      workers = place(Workers, player, 4, 3);

    found(player, 2, 3);
    place(Warrior, player, 1, 3);
    place(Warrior, rival, 6, 3);

    expect(await order(workers)).to.equal(true);
    expect(Number(where(workers).split(',')[0])).to.be.lessThan(4);

    // And in a city nobody holds, with one near that too.
    const there = place(Workers, player, 2, 3);

    place(Warrior, rival, 2, 5);
    expect(await order(there)).to.equal(true);
    expect(where(there)).to.equal('2,3');
    expect(there.moves().value()).to.equal(0);
  });

  it('should do so before anything else they’d be told to', async (): Promise<void> => {
    class Idle extends Strategy {
      attempt(): boolean {
        return true;
      }

      priority(): Priority {
        return new Normal();
      }
    }

    const { found, game, order, place, player, rival } = await play(),
      workers = place(Workers, player, 4, 3);

    found(player, 2, 3);
    place(Warrior, rival, 6, 3);
    game.strategies.register(new Idle(game.rules));
    await order(workers);
    expect(where(workers)).not.to.equal('4,3');
  });

  it('should see to no enemy nobody has seen, nor be a person’s', async (): Promise<void> => {
    const { at, found, game, order, place, player, rival, world } =
        await play(),
      workers = place(Workers, player, 4, 3);

    found(player, 2, 3);
    place(Warrior, rival, 6, 3);
    expect(isDangerous(at(4, 3), player, game)).to.equal(true);

    const all = game.playerWorlds.getByPlayer(player),
      most = new PlayerWorld(player, world, game.rules);

    most.register(
      ...[1, 2, 3, 4, 5].flatMap((x) => [1, 2, 3, 4, 5].map((y) => at(x, y)))
    );
    game.playerWorlds.unregister(all);
    game.playerWorlds.register(most);
    expect(isDangerous(at(4, 3), player, game)).to.equal(false);
    most.register(at(6, 3));
    expect(isDangerous(at(4, 3), player, game)).to.equal(true);

    const unseen = new Seen(
      new Criterion((unit: Unit, by: Player) => by === player),
      new Effect(() => false)
    );

    game.rules.register(unseen);
    expect(isDangerous(at(4, 3), player, game)).to.equal(false);
    game.rules.unregister(unseen);

    game.clients.register(new Client(player));
    expect(await order(workers)).to.equal(false);
  });

  it('should lay no road beside an enemy', async (): Promise<void> => {
    const { at, found, game, learn, place, player, put, rival } = await play(),
      allowed = () =>
        game.rules
          .process(TerrainWorkSite, at(3, 4), player, 'road', null as any)
          .every(Boolean);

    learn(player, 'Agriculture', 'TheWheel');
    found(player, 2, 3);
    put(Corn, 3, 4);
    game.tileImprovements.register(new Farm(at(3, 4)));
    expect(allowed()).to.equal(true);
    place(Warrior, rival, 5, 4);
    expect(allowed()).to.equal(false);
  });

  it('should be called from a job that’s become dangerous', async (): Promise<void> => {
    const { at, found, game, learn, place, player, put, rival } = await play(),
      workers = place(Workers, player, 3, 4);

    learn(player, 'Agriculture');
    found(player, 2, 3);
    put(Corn, 3, 4);
    workers.action(
      workers
        .actions(at(3, 4))
        .find((action) => action.constructor.name === 'BuildFarm')!
    );
    expect(workers.busy()).not.to.equal(null);
    place(Warrior, rival, 5, 4);
    game.rules.process(TurnStart, player);
    expect(workers.busy()).to.equal(null);
  });
});

describe('a computer player’s Work Boats', (): void => {
  it('should go to work what’s in the sea, and be built for that alone', async (): Promise<void> => {
    const { at, found, game, learn, order, place, player, put } = await play();

    learn(player, 'Fishing');
    found(player, 7, 3);
    put(Fish, 8, 4);

    const boat = place(WorkBoat, player, 7, 3);

    expect(await order(boat)).to.equal(true);
    expect(where(boat)).to.equal('8,4');
    await order(boat);
    expect(
      game.tileImprovements
        .getByTile(at(8, 4))
        .some((improvement) => improvement instanceof FishingBoats)
    ).to.equal(true);
  });

  it('should stay where they are with nothing to work', async (): Promise<void> => {
    const { found, game, learn, order, place, player } = await play();

    learn(player, 'Fishing');
    found(player, 7, 3);

    const boat = place(WorkBoat, player, 7, 3);

    expect(await order(boat)).to.equal(true);
    expect(where(boat)).to.equal('7,3');
    expect(boat.moves().value()).to.equal(0);

    // A person's waits to be told.
    const theirs = place(WorkBoat, player, 7, 3);

    game.clients.register(new Client(player));
    expect(await order(theirs)).to.equal(false);
  });
});

describe('a computer player’s turn', (): void => {
  it('should spend on learning what it has over, and all of it with gold put by', async (): Promise<void> => {
    const { found, game, player } = await play(),
      rates = game.playerTradeRates.getByPlayer(player),
      gold = game.playerTreasuries.getByPlayerAndType(player, Gold),
      research = () => {
        game.rules.process(TurnStart, player);

        return rates.get(Research).value();
      };

    found(player, 1, 1);
    found(player, 5, 1);
    found(player, 1, 5);
    found(player, 5, 5);
    gold.set(500);
    expect(research()).to.equal(100);
    gold.set(0);
    expect(research()).to.be.lessThan(100);
    expect(rates.get(Research).value() + rates.get(Tax).value()).to.equal(100);
  });

  it('should take up a civic that does more for it', async (): Promise<void> => {
    const { found, game, learn, player } = await play();

    [1, 5].forEach((x) => [1, 5].forEach((y) => found(player, x, y)));
    learn(player, 'BronzeWorking', 'Mysticism', 'Monarchy');
    // Most of it in people with no room for more, which their guards make.
    game.cities.entries().forEach((city) => {
      const growth = game.cityGrowth.getByCity(city);

      while (growth.size() < 6) {
        growth.grow();
      }

      new (Warrior as any)(null, player, city.tile(), game.rules);
    });

    const keys = () => civicsOf(player, game).map(({ key }) => key);

    game.rules.process(TurnStart, player);
    expect(keys()).to.include('HereditaryRule');
    // They don't hurry anything, which is all the other's for.
    expect(keys()).not.to.include('Slavery');
    // It costs them the turn, as it does a person.
    expect(anarchyFor(player, game)).to.equal(1);
    game.turn.increment();

    const rates = game.playerTradeRates.getByPlayer(player);

    rates.setAll([
      [Research, 50],
      [Tax, 50],
    ] as any);
    game.playerTreasuries.getByPlayerAndType(player, Gold).set(500);
    game.rules.process(TurnStart, player);
    expect(anarchyFor(player, game)).to.equal(0);
    // And they go by what's made once it's over.
    expect(rates.get(Research).value()).to.equal(100);
  });

  it('should take up the religion most of its cities have', async (): Promise<void> => {
    const { found, game, player } = await play(),
      city = found(player, 3, 3),
      buddhism = religionCalled('Buddhism');

    foundReligion(player, buddhism, game);
    expect(religionsIn(city, game)).lengthOf(1);
    expect(stateReligionOf(player, game)).to.equal(null);
    game.rules.process(TurnStart, player);
    expect(stateReligionOf(player, game)?.entry.key).to.equal('Buddhism');
  });

  it('should put its citizens where there’s most to be had', async (): Promise<void> => {
    const { at, found, game, player, put } = await play(),
      city = found(player, 3, 3),
      best = at(3, 4);

    city.tilesWorked().unregister(...city.tilesWorked().entries());
    city.tilesWorked().register(city.tile(), at(4, 4));
    put(Corn, 3, 4);
    game.rules.process(TurnStart, player);
    expect(city.tilesWorked().includes(best)).to.equal(true);
  });

  it('should leave a person’s civics and rates to them', async (): Promise<void> => {
    const { found, game, learn, player } = await play(),
      before = civicsOf(player, game).map(({ key }) => key);

    game.clients.register(new Client(player));
    found(player, 3, 3);
    learn(player, 'BronzeWorking', 'Mysticism', 'Monarchy');
    game.playerTradeRates.getByPlayer(player).setAll([
      [Research, 50],
      [Tax, 50],
    ] as any);
    game.rules.process(TurnStart, player);
    expect(civicsOf(player, game).map(({ key }) => key)).to.eql(before);
    expect(
      game.playerTradeRates.getByPlayer(player).get(Research).value()
    ).to.equal(50);
  });
});

describe('what computer players build and learn', (): void => {
  it('should be cities before Wonders', async (): Promise<void> => {
    const { found, game, player } = await play(),
      weight = (item: object) =>
        game.rules
          .process(BuildWeight, player, item)
          .reduce((total, by) => total * by, 1);

    found(player, 1, 1);
    expect(weight(Pyramids)).to.equal(0);
    expect(weight(Library)).to.be.greaterThan(0);
    found(player, 5, 1);
    found(player, 1, 5);
    expect(weight(Pyramids)).to.be.greaterThan(0);
  });

  it('should be buildings by what the city has for them to work on', async (): Promise<void> => {
    const { game, player, town } = await play(),
      city = town(player, 3, 3, 4),
      score = (Item: unknown, yields = city.yields()): number =>
        game.rules
          .process(
            BuildPriority,
            game.cityBuilds.getByCity(city),
            Item as any,
            yields
          )
          .reduce((total, by) => total + by, 0),
      more = [...city.yields(), new Bulbs(20 as any)] as any;

    expect(score(Library)).to.be.greaterThan(0);
    expect(score(Library, more)).to.be.greaterThan(score(Library) + 2);
  });

  it('should have a use for great people, and upgrades', async (): Promise<void> => {
    const { found, game, learn, place, player } = await play(),
      build = game.cityBuilds.getByCity(found(player, 3, 3)),
      engineer = place(GreatEngineer, player, 3, 3);

    learn(player, 'Masonry', 'Mysticism');
    build.build(Pyramids as any);
    await game.strategies.attempt(new BeforeTurn(player, player));
    expect(engineer.destroyed()).to.equal(true);
    expect(build.progress().value()).to.be.greaterThan(100);
    expect(
      game.strategies
        .entries()
        .some((strategy) => strategy instanceof UpgradeUnits)
    ).to.equal(true);
  });

  it('should be few strong units, each for what it’s for', async (): Promise<void> => {
    const { found, game, player } = await play(),
      city = found(player, 3, 3),
      worth = (UnitType: typeof Unit, YieldType: unknown, strength: number) =>
        unitWorth(game.rules, city, UnitType, YieldType as any, strength);

    expect(worth(Axeman, Attack, 5)).to.be.greaterThan(
      2 * worth(Warrior, Attack, 2)
    );
    // An Archer is half as good again in a city.
    expect(worth(Archer, Defence, 3)).to.equal(4.5 ** 2);
    expect(worth(Archer, Attack, 3)).to.equal(9);
    expect(isAttackerBy(game.rules, Swordman, 6, 6)).to.equal(true);
    expect(isAttackerBy(game.rules, Archer, 3, 3)).to.equal(false);
    expect(isAttackerBy(game.rules, Galley, 2, 2)).to.equal(false);
  });

  it('should be what works the land, and costs less, first', async (): Promise<void> => {
    const { game, player } = await play(),
      worth = (key: string) => advanceWorth(advanceOf(key), player, game);

    expect(worth('Agriculture')).to.be.greaterThan(worth('Sailing'));
    expect(worth('Agriculture')).to.be.greaterThan(worth('Fission'));
    expect(learningWorth(advanceOf('Writing'))).to.be.greaterThan(
      learningWorth(advanceOf('BronzeWorking'))
    );
  });

  it('should be worth more for what it lets them trade, once there’s somebody to trade it with', async (): Promise<void> => {
    const { game, learn, player, rival } = await play(),
      keys = ['Alphabet', 'Writing', 'Agriculture'],
      more = (change: () => void): boolean[] => {
        const before = keys.map((key) =>
          advanceWorth(advanceOf(key), player, game)
        );

        change();

        return keys.map(
          (key, index) =>
            advanceWorth(advanceOf(key), player, game) > before[index]
        );
      };

    // Two who've never met have nobody to trade with.
    expect(
      more(() =>
        game.rules.register(
          new MayOpenTalks(
            'test:may-open-talks',
            new Effect((): boolean => true)
          )
        )
      )
    ).to.eql([false, false, false]);
    expect(
      more(() => {
        game.interactions.register(new Contact(player, rival, game.rules));

        if (areEnemies(player, rival, game)) {
          game.interactions.register(new Peace(player, rival, game.rules));
        }
      })
    ).to.eql([true, true, false]);

    // One of the two knowing is enough.
    const alphabet = (): number =>
        advanceWorth(advanceOf('Alphabet'), player, game),
      unknown = alphabet();

    learn(rival, 'Alphabet');
    expect(alphabet()).to.be.lessThan(unknown);
  });

  it('should have each leader on the side the table puts them', (): void => {
    expect(
      leaderTraits({
        entry: null,
        traits: ['Aggressive', 'Imperialistic'],
      } as any)
    ).to.eql([Aggressive, Expansionist, NormalMilitarism]);

    const gandhi = leaderTable.find(
      ({ leader }) => leader.name === 'MahatmaGandhi'
    )!;

    expect(leaderTraits(gandhi)).to.include(Friendly);
  });
});

describe('what computer players make of a battle', (): void => {
  it('should be the odds of winning enough rounds first', (): void => {
    expect(winning(0.5, 5, 5)).to.be.closeTo(0.5, 1e-9);
    expect(winning(1, 5, 5)).to.equal(1);
    expect(winning(0, 5, 5)).to.equal(0);
    // Two to win before one's lost.
    expect(winning(0.6, 2, 1)).to.be.closeTo(0.36, 1e-9);
    // And two: both of the first two, or two of three.
    expect(winning(0.6, 2, 2)).to.be.closeTo(0.36 + 2 * 0.36 * 0.4, 1e-9);
  });

  it('should count striking first, and getting away', async (): Promise<void> => {
    const { game, place, player, promote, rival } = await play(),
      odds = (attacker: Unit, attack: number): number =>
        oddsOf(attacker, archer, attack, 4.5, game),
      archer = place(Archer, rival, 4, 3),
      axeman = place(Axeman, player, 3, 3),
      plain = odds(axeman, 5);

    // An Archer strikes first, so against one that doesn't the same strengths are worth more.
    expect(
      oddsOf(axeman, place(Warrior, rival, 4, 3), 5, 4.5, game)
    ).to.be.greaterThan(plain + 0.03);

    // One who may get away loses less often: by as much of what would be lost as the table says.
    const chariot = place(Chariot, player, 3, 3),
      away = withdrawal(chariot, game) / 100;

    expect(away).to.be.greaterThan(0);
    expect(odds(chariot, 5)).to.be.closeTo(plain + (1 - plain) * away, 1e-9);
  });

  it('should be none for a Privateer with no war to fight in', async (): Promise<void> => {
    const { game, place, player, rival } = await play(),
      privateer = place(Privateer, player, 8, 3),
      galley = place(Galley, rival, 8, 4),
      odds = () =>
        battleOdds(
          game.rules,
          privateer,
          galley,
          privateer.attack(),
          galley.defence()
        );

    expect(odds()).to.be.greaterThan(0.5);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(odds()).to.equal(0);
  });

  it('should be about how often they are won', async function (): Promise<void> {
    // A great many battles, and there may be others at work on the machine.
    this.timeout(120000);

    const fought = async (seed: number): Promise<[boolean, number]> => {
        const { at, attack, game, place, player, rival } = await play(seed),
          axeman = place(Axeman, player, 3, 3),
          archer = place(Archer, rival, 4, 3),
          odds = oddsOf(
            axeman,
            archer,
            axeman.attack().value(),
            archer.defence().value(),
            game
          );

        attack(axeman, at(4, 3));

        return [!axeman.destroyed(), odds];
      },
      games = await Promise.all(
        Array.from({ length: 120 }, (_, seed) => fought(seed + 1))
      ),
      won = games.filter(([win]) => win).length / games.length;

    expect(won).to.be.closeTo(games[0][1], 0.13);
  });
});

describe('beasts and barbarians', (): void => {
  it('should be run by none of this', async (): Promise<void> => {
    const { barbarians, found, game, order, place } = await play(),
      city = found(barbarians, 5, 3),
      guards = [0, 1].map(() => place(Warrior, barbarians, 5, 3)),
      worked = city.tilesWorked().entries().slice();

    expect(await order(place(Wolf, barbarians, 3, 3))).to.equal(false);
    // One of these would wait for Settlers.
    place(Settlers, barbarians, 5, 3);
    expect(await order(guards[0])).to.equal(false);

    const rates = game.playerTradeRates.getByPlayer(barbarians);

    rates.setAll([
      [Research, 50],
      [Tax, 50],
    ] as any);
    game.playerTreasuries.getByPlayerAndType(barbarians, Gold).set(500);
    game.rules.process(TurnStart, barbarians);
    expect(rates.get(Research).value()).to.equal(50);
    expect(city.tilesWorked().length).to.equal(worked.length);
  });
});

describe('what land is worth working', (): void => {
  it('should be worked out once a turn, and again as what’s on it or known changes', async (): Promise<void> => {
    const { at, found, game, learn, player } = await play(),
      work = new LandWork(game),
      tile = at(2, 2),
      names = (): string | null =>
        work.best(tile, player)?.[0].improvement.name ?? null;

    learn(player, 'Agriculture', 'Pottery');
    found(player, 2, 3);

    const first = work.best(tile, player),
      known = names();

    expect(first).to.not.equal(null);
    expect(work.best(tile, player)).to.equal(first);

    // The same again, but thought about afresh.
    game.turn.increment();
    expect(work.best(tile, player)).to.not.equal(first);
    expect(names()).to.equal(known);

    const built = new first![0].improvement(tile, game.rules);

    game.tileImprovements.register(built);
    expect(names()).to.not.equal(known);
    game.tileImprovements.unregister(built);
    expect(names()).to.equal(known);

    const before = work.best(tile, player);

    learn(player, 'AnimalHusbandry');

    const learnt = work.best(tile, player);

    expect(learnt).to.not.equal(before);
    game
      .extension(playerCivics)
      .forPlayer(
        player,
        civicsOf(player, game).map(({ key }) => key)
      )
      .change(['CasteSystem'], 0, 0);

    const changed = work.best(tile, player);

    expect(changed).to.not.equal(learnt);
    game.extension(tileOwners).release(tile);
    expect(work.best(tile, player)).to.not.equal(changed);
  });
});
