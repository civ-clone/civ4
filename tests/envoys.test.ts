import '../index';
import SpokenFor from '../great-people/Rules/SpokenFor';
import HurryWithGreatEngineers from '@civ-clone/base-strategy-great-person/Strategies/HurryWithGreatEngineers';
import { choose } from '../great-people/lib/goldenAge';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Founders from '../computer-player/Strategies/Founders';
import { costsOf } from '../treasury/lib/costs';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Courthouse } from '../buildings/Buildings';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Strategy from '@civ-clone/core-strategy/Strategy';
import StrategyAIClient from '@civ-clone/core-strategy-ai-client/StrategyAIClient';
import { branchCost } from '../corporations/lib/upkeep';
import { register as registerPlayer } from '../player/registerRules';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { Iron } from '../resources/Resources';
import {
  GreatArtist,
  GreatEngineer,
  GreatMerchant,
  GreatProphet,
  Warrior,
} from '../unit/Units';
import {
  BuddhistMissionary,
  CreateConExecutive,
  MiningIncExecutive,
} from '../unit/NewUnits';
import { giveReligion } from '../religion/lib/spread';
import {
  RESERVE,
  RESERVE_PER_CITY,
} from '../computer-player/Rules/Player/ruling';
import { openBordersBetween } from '../diplomacy/Rules/Player/openBorders';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import {
  branchGain,
  branchWorth,
  branchesToCome,
  paidFromAbroad,
} from '../computer-player/lib/branches';
import {
  corporationsIn,
  madeIn,
  openIn,
  suppliesIn,
} from '../corporations/lib/corporations';
import { foundedCorporations } from '../corporations/FoundedCorporation';
import { foundReligion } from '../religion/lib/found';
import { religionsIn } from '../religion/lib/religions';
import City from '@civ-clone/core-city/City';
import { Gold } from '../city/Yields';
import { Road } from '../improvements/TileImprovements';
import { Grassland, Ocean } from '../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';
import { unitsWanted } from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import { buildingCalled, knownBuilding } from '../buildings/buildingTable';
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
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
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

/** Has somebody else see to what cities build, and what's researched. */
class Chores extends Strategy {
  handles(action: PlayerAction): boolean {
    return !(action.value() instanceof Unit);
  }

  attempt(action: PlayerAction): boolean {
    const build = action.value() as unknown as CityBuild | PlayerResearch,
      [first] = (build?.available?.() ?? []) as any[];

    if (first === undefined) {
      return false;
    }

    if (build instanceof CityBuild) {
      build.build(
        build
          .available()
          .find((each) => each.item().name === 'Workers')
          ?.item() ?? first.item()
      );
    } else {
      (build as PlayerResearch).research(first);
    }

    return true;
  }
}

/** The computer player takes `count` whole turns. */
const turns = async (
  { game, player }: Awaited<ReturnType<typeof play>>,
  count: number
): Promise<void> => {
  if (game.clients.length === 0) {
    registerPlayer(game);
    game.strategies.register(new Chores(game.rules));
    game.clients.register(
      new StrategyAIClient(player, game.strategies, game.rng)
    );
  }

  for (let turn = 0; turn < count; turn++) {
    game.units.getByPlayer(player).forEach((unit): void => {
      unit.moves().set(2);
      unit.setActive(true);
    });
    await game.clients.getByPlayer(player).takeTurn();
    game.turn.increment();
  }
};

describe('computer players with something to spread', (): void => {
  it('should found a corporation with a great person, where it will do well', async (): Promise<void> => {
    const { at, cities, game, lay, place, player } = await play(),
      engineer = place(GreatEngineer, player, 2, 1),
      begin = async (): Promise<void> => {
        engineer.moves().set(1);
        await new Founders(game).attempt(new BeforeTurn(player, player));
      };

    // There's nowhere to, and then there is.
    await begin();
    expect(engineer.destroyed()).to.equal(false);
    lay(cities[0], cities[1]);

    // A third of the way to what it takes: one that does well in one city isn't worth them.
    await begin();
    expect(engineer.tile() === at(2, 1)).to.equal(true);
    engineer.moves().set(1);
    expect(branchWorth(cities[0], mining, game, true)).to.equal(2);
    new Road(at(2, 1), game.rules);
    game.turn.increment();
    expect(branchWorth(cities[0], mining, game, true)).to.equal(4);

    for (let turn = 0; turn < 4 && !engineer.destroyed(); turn++) {
      await begin();
    }

    expect(
      cities.slice(0, 2).some((city) => corporationsIn(city, game).length > 0)
    ).to.equal(true);
  });

  it('should have who can found one do that before they’re used for anything else', async (): Promise<void> => {
    const played = await play(),
      { builds, cities, found, game, lay, learn, place, player, rival } =
        played,
      more = found(player, 1, 4),
      engineer = place(GreatEngineer, player, 1, 4),
      merchant = place(GreatMerchant, player, 1, 4);

    learn(
      player,
      ...['Agriculture', 'Alphabet', 'BronzeWorking', 'Currency', 'Masonry'],
      ...['Medicine', 'Mysticism', 'Refrigeration']
    );
    learn(rival, 'Agriculture', 'Currency');
    lay(cities[0], cities[1], more);
    registerDiplomacy(game);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    openBordersBetween(player, rival, game);
    // There's a Wonder to hurry.
    expect(builds(cities[0])).to.include('Stonehenge');

    await turns(played, 6);
    expect(engineer.destroyed()).to.equal(true);
    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(false);

    // And a city to trade with, once there's nothing to found.
    expect(merchant.destroyed()).to.equal(true);
  });

  it('should have only one of two found it, and go on with the turn', async (): Promise<void> => {
    const played = await play(),
      { cities, found, game, lay, place, player } = played,
      engineers = [0, 1].map(() => place(GreatEngineer, player, 1, 1));

    lay(cities[0], cities[1], found(player, 1, 4));
    await turns(played, 1);
    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(false);
    expect(engineers[0].destroyed()).to.equal(true);
  });

  it('should have nobody’s golden age take who’s on their way to found one', async (): Promise<void> => {
    const played = await play(),
      { cities, found, game, lay, place, player } = played;

    lay(cities[0], cities[1], found(player, 1, 4));

    // A second one takes two.
    place(GreatArtist, player, 1, 1);
    await turns(played, 1);

    const engineer = place(GreatEngineer, player, 6, 1),
      artist = place(GreatArtist, player, 1, 1);

    await turns(played, 1);
    expect(engineer.destroyed()).to.equal(false);
    expect(engineer.tile().x()).to.be.lessThan(6);
    await turns(played, 3);
    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(false);
    expect(artist.player() === player).to.equal(true);
  });

  it('should stand down who’s no longer needed once somebody else has founded it', async (): Promise<void> => {
    const played = await play(),
      { cities, found, game, lay, place, player } = played;

    lay(cities[0], cities[1], found(player, 1, 4));
    // The first golden age takes only one of them.
    place(GreatArtist, player, 1, 1);
    await turns(played, 1);

    const first = place(GreatEngineer, player, 1, 1),
      second = place(GreatEngineer, player, 1, 1);

    // Asked of both, before either has done anything.
    [first, second].forEach((engineer) =>
      expect(game.rules.process(SpokenFor, engineer)).to.include(true)
    );
    await turns(played, 1);

    const left = [first, second].filter((engineer) => !engineer.destroyed());

    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(false);
    expect(left.length).to.equal(1);
    // Given something else to do, and not left as they were for the turn to wait on.
    expect(left[0]!.moves().value()).to.equal(0);
  });

  it('should look over who else is needed once a turn at most, and not at all without enough of them', async (): Promise<void> => {
    const played = await play(),
      { game, learn, place, player } = played,
      looked: Unit[] = [],
      original = HurryWithGreatEngineers.prototype.wants;

    // The first takes one and the next two, of different kinds.
    place(GreatArtist, player, 1, 1);
    await turns(played, 1);

    const artist = place(GreatArtist, player, 1, 1);

    HurryWithGreatEngineers.prototype.wants = function (unit: Unit): boolean {
      looked.push(unit);

      return original.call(this, unit);
    };

    try {
      const { length } = looked;

      choose(game)(artist, 2, () => true);
      expect(looked.length).to.equal(length);

      const engineer = place(GreatEngineer, player, 6, 1),
        ofEngineer = (): number =>
          looked.filter((unit) => unit === engineer).length;

      // Three kinds are wanted and there are two.
      choose(game)(artist, 3, () => true);
      expect(ofEngineer()).to.equal(0);
      choose(game)(artist, 2, () => true);
      choose(game)(artist, 2, () => true);
      expect(ofEngineer()).to.equal(1);
      game.turn.increment();
      choose(game)(artist, 2, () => true);
      expect(ofEngineer()).to.equal(2);
      learn(player, 'Banking');
      choose(game)(artist, 2, () => true);
      expect(ofEngineer()).to.equal(3);
    } finally {
      HurryWithGreatEngineers.prototype.wants = original;
    }
  });

  it('should keep to where they set out for, where the way to each of two leads by the other', async (): Promise<void> => {
    const isRoad = (x: number, y: number): boolean =>
        y === 3 ||
        (y === 1 && x >= 2) ||
        (y === 5 && x <= 6) ||
        (x === 8 && y > 0 && y < 4) ||
        (x === 0 && y > 2 && y < 6),
      played = await playOn(
        1,
        (x, y) => (isRoad(x, y) ? new Grassland() : new Ocean()),
        { columns: 10, rows: 7 }
      ),
      { at, found, game, learn, place, player } = played,
      cities = [found(player, 2, 1), found(player, 6, 5)];

    register(game);
    learn(player, 'Corporation', 'IronWorking', 'Mining', 'Railroad');

    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 9; x++) {
        if (isRoad(x, y)) {
          game.tileImprovements.register(new Road(at(x, y), game.rules));
        }
      }
    }

    cities.forEach((city) =>
      game.terrainFeatures.register(new Iron(city.tile().terrain()))
    );
    game.turn.increment();
    place(GreatEngineer, player, 4, 3);
    await turns({ ...played, cities } as never, 8);
    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(false);
  });

  it('should reckon a branch as what it really costs, and leave alone one that loses', async (): Promise<void> => {
    const { cities, game, headquarters, lay, player } = await play(),
      [home, other] = cities,
      paid = (): number =>
        costsOf(player, game).reduce((total, { value }) => total - value, 0),
      gains = branchWorth;

    lay(home, other);
    headquarters(home);
    game.turn.set(400);

    for (let size = 1; size < 20; size++) {
      game.cityGrowth.getByCity(other).grow();
    }

    const before = paid(),
      made = suppliesIn(other, mining, game),
      worth = gains(other, mining, game);

    openIn(other, mining, game);

    const cost = paid() - before;

    expect(made).to.be.greaterThan(0);
    expect(
      madeIn(other, mining, game).production * 1.5 +
        mining.headquarterCommerces.gold -
        worth
    ).to.be.closeTo(cost, 1.5);
  });

  it('should found one where it does well, and not where they happen to be', async (): Promise<void> => {
    const played = await play(),
      { at, cities, found, game, lay, place, player } = played,
      big = found(player, 1, 4),
      more = [found(player, 3, 3), found(player, 5, 2)];

    lay(...cities.slice(0, 2), big, ...more);

    for (let size = 1; size < 20; size++) {
      game.cityGrowth.getByCity(big).grow();
    }

    expect(branchGain(player, big, mining, game, true)).to.be.lessThan(0);
    place(GreatEngineer, player, 1, 4);
    await turns(played, 6);

    const seat = game
      .extension(foundedCorporations)
      .called('MiningInc')
      ?.headquarters();

    expect(seat === null || seat === undefined).to.equal(false);
    expect(seat === big).to.equal(false);
    expect(corporationsIn(big, game)).to.eql([]);
    expect(at(1, 4) === big.tile()).to.equal(true);
  });

  it('should have a Great Prophet put up a shrine where its religion began', async (): Promise<void> => {
    const played = await play(),
      { cities, found, game, place, player } = played,
      all = [
        ...cities,
        found(player, 1, 4),
        found(player, 3, 4),
        found(player, 5, 2),
      ];

    foundReligion(player, buddhism, game);
    all
      .filter((city) => religionsIn(city, game).length === 0)
      .forEach((city) => giveReligion(city, buddhism, game));
    place(GreatProphet, player, 5, 2);
    await turns(played, 8);
    expect(
      all.filter((city) =>
        game.cityImprovements
          .getByCity(city)
          .some(
            (building) =>
              knownBuilding(building)?.entry.globalReligionCommerce !==
              undefined
          )
      ).length
    ).to.equal(1);
  });

  it('should give up founding one where they can’t get there', async (): Promise<void> => {
    const played = await play(),
      { barbarians, cities, found, game, lay, place, player } = played,
      engineer = place(GreatEngineer, player, 6, 1),
      spent: number[] = [];

    lay(cities[0], cities[1], found(player, 1, 4));
    // Somebody it won't go by stands where it has to.
    [0, 1, 2].forEach((y) => place(Warrior, barbarians, 4, y));

    for (let turn = 0; turn < 12 && !engineer.destroyed(); turn++) {
      await turns(played, 1);
      spent.push(engineer.tile().x());
    }

    expect(engineer.destroyed()).to.equal(true);
    expect(spent.length).to.be.lessThan(12);
    expect(
      game.extension(foundedCorporations).called('MiningInc') === null
    ).to.equal(true);
  });

  it('should not change one for a rival, and back again', async (): Promise<void> => {
    const {
        cities,
        found,
        game,
        gold,
        headquarters,
        lay,
        learn,
        luck,
        order,
        place,
        player,
        wanted,
      } = await play(),
      [home, other, theirs] = cities,
      third = found(player, 1, 4),
      creative = corporationCalled('CreativeConstructions'),
      opened: string[] = [];

    learn(player, 'BronzeWorking', 'Combustion');
    lay(home, other, third);
    headquarters(home);
    new (buildingCalled(creative.key).building as any)(other, game.rules);
    gold(100000);
    luck(0);
    (game.engine as any).on('corporation:spread', (city: City) =>
      opened.push(city.name())
    );

    for (let turn = 0; turn < 20; turn++) {
      [MiningIncExecutive, CreateConExecutive]
        .filter((Type) => wanted(home, Type).length > 0)
        .forEach((Type) => place(Type, player, 1, 1));

      for (const unit of [...game.units.getByPlayer(player)]) {
        unit.moves().set(2);
        await order(unit);
      }

      game.turn.increment();
    }

    expect(opened).to.eql([third.name()]);

    const [one] = corporationsIn(third, game),
      rival = one === mining ? creative : mining;

    expect(branchGain(player, third, rival, game)).to.equal(
      branchWorth(third, rival, game) - branchWorth(third, one, game)
    );
    // None can where a rival's run from, nor with nothing to work with.
    expect(branchGain(player, other, mining, game)).to.equal(0);
    expect(branchGain(player, theirs, mining, game)).to.equal(0);
  });

  it('should reckon with what a Courthouse saves on one', async (): Promise<void> => {
    const { cities, game, headquarters, lay, player } = await play(),
      [home, other] = cities;

    lay(home, other);
    headquarters(home);

    const before = branchGain(player, other, mining, game);

    new Courthouse(other, game.rules);
    expect(branchGain(player, other, mining, game) - before).to.be.closeTo(
      branchCost(other, mining, game) / 200,
      0.01
    );
  });

  it('should send Executives abroad late in a game, when everything costs more', async (): Promise<void> => {
    const { cities, game, gold, headquarters, lay, player, rival } =
        await play(),
      [home, other, theirs] = cities;

    lay(home, other, theirs);
    headquarters(home);
    openIn(other, mining, game);
    registerDiplomacy(game);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    openBordersBetween(player, rival, game);
    gold(5000);
    game.turn.set(400);
    expect(openingCost(player, theirs, mining, game)).to.be.greaterThan(160);
    expect(
      missionsFrom(home.tile(), player, unitEntry(MiningIncExecutive)!, game)
        .length
    ).to.equal(1);
  });

  it('should send Executives to their own cities, and then to friends', async (): Promise<void> => {
    const {
        cities,
        game,
        gold,
        headquarters,
        lay,
        luck,
        order,
        place,
        player,
        rival,
        wanted,
      } = await play(),
      [home, other, theirs] = cities,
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

    // They keep something back.
    gold(cost + RESERVE + 2 * RESERVE_PER_CITY - 1);
    expect(targets().length).to.equal(0);
    gold(cost + RESERVE + 2 * RESERVE_PER_CITY);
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
    gold(500);
    expect(targets().length).to.equal(0);
    registerDiplomacy(game);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    openBordersBetween(player, rival, game);
    expect(targets().length).to.equal(1);
    expect(targets()[0] === theirs).to.equal(true);

    luck(0);

    const abroad = place(MiningIncExecutive, player, 5, 5);

    for (let turn = 0; turn < 4 && !abroad.destroyed(); turn++) {
      abroad.moves().set(1);
      await order(abroad);
    }

    expect(corporationsIn(theirs, game)).to.eql([mining]);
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
    const { cities, game, luck, order, place, player, wanted } = await play(),
      [home, other] = cities;

    foundReligion(player, buddhism, game);
    luck(0);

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
    expect(religionsIn(without, game)).to.eql([buddhism]);
    expect(wanted(holy, BuddhistMissionary)).to.eql([]);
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
