import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { RightOfPassageTerm } from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { cityWorks } from '../city/CityWorks';
import underWay from '../unit/Rules/Player/under-way';
import {
  AdoptCivics,
  CompleteProduction,
  DraftCitizen,
  HurryWithCitizens,
} from '../civics/PlayerActions';
import { CristoRedentor, Kremlin, Pyramids } from '../buildings/Wonders';
import { Road, Town, Workshop } from '../improvements/TileImprovements';
import { Gold, Production, Research, Trade } from '../city/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import { Grassland } from '../world/Terrains';
import { Infantry, Musketman, Rifleman, Warrior, Workers } from '../unit/Units';
import {
  Barracks,
  Forge,
  Granary,
  Library,
  MassTransit,
} from '../buildings/Buildings';
import {
  adoptCivics,
  anarchyToAdopt,
  civicsToAdopt,
  resettle,
} from '../civics/lib/revolution';
import { anarchyFor, civicsOf } from '../civics/lib/civics';
import {
  citizensToHurry,
  goldToHurry,
  hurryWithCitizens,
} from '../civics/lib/hurry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import Leader from '@civ-clone/core-civilization/Leader';
import { Merchant, Scientist } from '../city/Specialists';
import Player from '@civ-clone/core-player/Player';
import { TileOwner } from '@civ-clone/core-territory/TileOwner';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { addLeaders } from '../civilizations/leaderTable';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { civicUpkeep } from '../civics/lib/upkeep';
import { UNIT_UPKEEP, costsOf } from '../treasury/lib/costs';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { draft } from '../civics/lib/draft';
import { expect } from 'chai';
import { healthOf } from '../health/lib/health';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { improvementAdds } from '../improvements/Rules/Tile/yield';
import { inDisorder } from '../city/lib/inDisorder';
import { knownImprovement } from '../improvements/improvementTable';
import { maintenanceOf } from '../treasury/lib/maintenance';
import { angerOf, moodOf } from '../happiness/lib/mood';
import { percentOf, productionModifiers } from '../city/lib/modifiers';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import { play as playOn, withRules } from './lib/play';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { settle } from '../happiness/lib/settle';
import { roomFor } from '../city/lib/specialists';
import { routesIn, routesOf } from '../trade/lib/routes';
import { save } from '@civ-clone/core-save-game/save';
import { specialistTable } from '../city/specialistTable';
import { workRateOf } from '../unit/lib/work';

const play = async (...names: string[]) => {
  class Led extends Leader {}

  addLeaders([{ leader: Led as any, traits: names }]);

  const played = await playOn(1, () => new Grassland()),
    { found, game, player } = played;

  player.civilization().setLeader(new (Led as any)());
  game.clients.register(new Client(player));

  return {
    ...played,
    build: (city: City, ...types: unknown[]): void =>
      types.forEach((Type) => {
        new (Type as typeof CityImprovement)(city, game.rules);
      }),
    town: (by: Player, x: number, y: number, size = 1): City => {
      const city = found(by, x, y);

      for (let people = 1; people < size; people++) {
        game.cityGrowth.getByCity(city).grow();
      }

      return city;
    },
    /** Has `by` govern by `civics`, whatever they know, and with nothing to wait for. */
    govern: (by: Player, ...civics: string[]): void => {
      const registry = game.extension(playerCivics),
        own = registry.getByPlayer(by) ?? new PlayerCivics(by, []);

      if (!registry.includes(own)) {
        registry.register(own);
      }

      own.change(civics, 0, 0);
      resettle(by, game);
    },
    has: (by: Player): string[] => civicsOf(by, game).map(({ key }) => key),
    offers: (): string[] => civicsToAdopt(player, game).map(({ key }) => key),
    nextTurn: (by: Player = player): void => {
      game.turn.increment();
      game.rules.process(TurnStart, by);
    },
    begin: (city: City, Item: unknown, done = 0): any => {
      const cityBuild = game.cityBuilds.getByCity(city);

      cityBuild.build(Item as any);
      cityBuild.add(new Production(done));

      return cityBuild;
    },
    mood: (city: City, source: string): number =>
      moodOf(city, game)
        .filter(([, name]) => name === source)
        .reduce((total, [amount]) => total + amount, 0),
    offered: (Type: any): any[] =>
      player.actions().filter((action: any) => action instanceof Type),
  };
};

describe('civics', (): void => {
  it('should be the first of each kind until another is learnt', async (): Promise<void> => {
    const { has, learn, offers, player } = await play();

    expect(has(player)).to.eql([
      'Despotism',
      'Barbarism',
      'Tribalism',
      'Decentralization',
      'Paganism',
    ]);
    expect(offers()).to.eql([]);
    learn(player, 'Monarchy', 'BronzeWorking');
    expect(offers()).to.eql(['HereditaryRule', 'Slavery']);
  });

  it('should all of a kind be open to whoever has the wonder for it', async (): Promise<void> => {
    const { build, offers, player, town } = await play();

    build(town(player, 1, 1), Pyramids);
    expect(offers()).to.eql([
      'HereditaryRule',
      'Representation',
      'PoliceState',
      'UniversalSuffrage',
    ]);
  });

  it('should take a turn of Anarchy, when the cities do nothing and nothing is paid', async (): Promise<void> => {
    const { game, has, learn, makes, nextTurn, offered, player, town } =
        await play(),
      city = town(player, 1, 1, 3);

    town(player, 5, 3, 3);
    learn(player, 'Monarchy', 'BronzeWorking');

    const [action] = offered(AdoptCivics);

    expect(action.value()).to.eql(['HereditaryRule', 'Slavery']);
    expect(anarchyToAdopt(player, ['HereditaryRule'], game)).to.equal(1);
    expect(adoptCivics(player, ['HereditaryRule'], game)).to.equal(true);
    expect(has(player)[0]).to.equal('HereditaryRule');
    expect([
      anarchyFor(player, game),
      inDisorder(city, [], game),
      makes(city, Research),
      costsOf(player, game),
    ]).to.eql([1, true, 0, []]);

    nextTurn();
    expect([
      anarchyFor(player, game),
      inDisorder(city, [], game),
      makes(city, Research) > 0,
    ]).to.eql([0, false, true]);
  });

  it('should be held to for a while before the next revolution', async (): Promise<void> => {
    const { game, learn, nextTurn, offers, player, town } = await play();

    town(player, 1, 1);
    learn(player, 'Monarchy', 'BronzeWorking');
    adoptCivics(player, ['HereditaryRule'], game);

    // Five turns, and the one of Anarchy.
    for (let turn = 0; turn < 5; turn++) {
      nextTurn();
      expect(offers()).to.eql([]);
    }

    nextTurn();
    expect(offers()).to.eql(['Despotism', 'Slavery']);
  });

  it('should change one of each kind at a time, and only to what’s known', async (): Promise<void> => {
    const { game, learn, player } = await play();

    learn(player, 'Monarchy', 'BronzeWorking', 'Feudalism');
    expect([
      adoptCivics(player, [], game),
      adoptCivics(player, ['Slavery', 'Serfdom'], game),
      adoptCivics(player, ['HereditaryRule', 'PoliceState'], game),
      adoptCivics(player, ['Despotism'], game),
      adoptCivics(player, ['HereditaryRule', 'Slavery'], game),
    ]).to.eql([false, false, false, false, true]);
  });

  it('should take no Anarchy of a Spiritual leader, nor of who has Cristo Redentor', async (): Promise<void> => {
    const spiritual = await play('Spiritual'),
      other = await play();

    [spiritual, other].forEach(({ learn, player, town }) => {
      learn(player, 'Monarchy');
      town(player, 1, 1);
    });
    other.build(other.game.cities.entries()[0], CristoRedentor);

    [spiritual, other].forEach(({ game, player }) =>
      expect(anarchyToAdopt(player, ['HereditaryRule'], game)).to.equal(0)
    );

    adoptCivics(spiritual.player, ['HereditaryRule'], spiritual.game);
    adoptCivics(other.player, ['HereditaryRule'], other.game);
    expect(
      [spiritual, other].map(({ game, player }) =>
        game.extension(playerCivics).getByPlayer(player)!.settling()
      )
    ).to.eql([5, 1]);
  });

  it('should give way to the first of its kind once the wonder that showed how is lost', async (): Promise<void> => {
    const { build, game, has, learn, nextTurn, player, rival, town } =
        await play(),
      city = town(player, 1, 1, 3);

    town(player, 5, 3);
    learn(player, 'BronzeWorking');
    build(city, Pyramids);
    adoptCivics(player, ['Representation', 'Slavery'], game);
    nextTurn();

    const settling = (): number =>
      game.extension(playerCivics).getByPlayer(player)!.settling();

    nextTurn();
    expect(has(player).slice(0, 1)).to.eql(['Representation']);
    city.capture(rival);

    const before = settling();

    nextTurn();
    expect([
      has(player).includes('Despotism'),
      has(player).includes('Slavery'),
      anarchyFor(player, game),
      settling(),
    ]).to.eql([true, true, 0, before - 1]);
  });

  it('should cost by how many people and cities there are, and half as much for the Organized', async (): Promise<void> => {
    const costs = await Promise.all(
      [[], ['Organized']].map(async (names) => {
        const { game, govern, player, town } = await play(...names);

        [1, 3, 5].forEach((y) => town(player, 1, y, 20));
        govern(player, 'PoliceState', 'Vassalage', 'Slavery');

        return civicUpkeep(player, game);
      })
    );

    expect(costs[0]).to.be.greaterThan(3);
    expect(costs[1]).to.be.lessThan(costs[0]);
    expect(costs[1]).to.be.greaterThan(0);
  });
});

describe('what civics do', (): void => {
  it('should please people with guards, or in the largest cities', async (): Promise<void> => {
    const { game, govern, mood, place, player, town } = await play(),
      cities = [1, 3, 5].flatMap((y) =>
        [1, 5].map((x) => town(player, x, y, 2))
      );

    place(Warrior, player, 1, 1);
    place(Warrior, player, 1, 1);
    place(Workers, player, 1, 1);
    govern(player, 'HereditaryRule');
    expect(mood(cities[0], 'HereditaryRule')).to.equal(2);

    govern(player, 'Representation');
    // A small world has room for four, the oldest of those as large.
    game.cityGrowth.getByCity(cities[5]).grow();
    expect(cities.map((city) => mood(city, 'Representation'))).to.eql([
      3, 3, 3, 0, 0, 3,
    ]);
  });

  it('should please people with what’s built, and keep them healthy', async (): Promise<void> => {
    const { build, game, govern, mood, player, town } = await play(),
      city = town(player, 1, 1),
      health = (source: string): number =>
        healthOf(city, game)
          .filter(([, name]) => name === source)
          .reduce((total, [amount]) => total + amount, 0);

    build(city, Barracks);
    govern(player, 'Nationhood', 'Environmentalism');
    expect(mood(city, 'Nationhood')).to.equal(2);
    expect(health('Environmentalism')).to.equal(6);
    build(city, MassTransit);
    expect(health('Environmentalism')).to.equal(8);
  });

  it('should add to what the capital makes, and to what soldiers take to train', async (): Promise<void> => {
    const { game, govern, makes, player, town } = await play(),
      capital = town(player, 1, 1, 3),
      other = town(player, 5, 3, 3),
      percent = (city: City, Item: unknown): number =>
        percentOf(productionModifiers(city, Item as any, game)),
      trade = makes(capital, Trade);

    govern(player, 'Bureaucracy');
    expect([percent(capital, Granary), percent(other, Granary)]).to.eql([
      150, 100,
    ]);
    expect(makes(capital, Trade)).to.equal(Math.floor(trade * 1.5));
    govern(player, 'PoliceState', 'StateProperty');
    expect([percent(other, Warrior), percent(other, Workers)]).to.eql([
      135, 110,
    ]);
  });

  it('should add to what improvements make', async (): Promise<void> => {
    const { at, game, govern, player } = await play(),
      adds = (Improvement: any, kind: string): number =>
        (
          improvementAdds(
            game,
            at(3, 3),
            knownImprovement(Improvement) as any,
            player
          ) as any
        )[kind] ?? 0,
      before = [adds(Town, 'production'), adds(Workshop, 'food')];

    govern(player, 'UniversalSuffrage', 'StateProperty');
    expect([
      adds(Town, 'production') - before[0],
      adds(Workshop, 'food') - before[1],
    ]).to.eql([1, 1]);
  });

  it('should have workers work faster, and each specialist bring research', async (): Promise<void> => {
    const { game, govern, makes, place, player, town } = await play(),
      city = town(player, 1, 1, 4),
      workers = place(Workers, player, 1, 1),
      merchant = specialistTable.find(
        ({ specialist }) => specialist === Merchant
      )!,
      rate = workRateOf(workers, game);

    govern(player, 'Serfdom');
    expect(workRateOf(workers, game)).to.equal(rate * 1.5);

    expect(roomFor(city, merchant, game)).to.equal(0);
    govern(player, 'CasteSystem');
    expect(roomFor(city, merchant, game)).to.equal(Infinity);

    // Two kinds of them, each bringing as much.
    game.specialists.register(new Merchant(city), new Scientist(city));

    const before = makes(city, Research);

    // Without anybody being sent back to work for it.
    game
      .extension(playerCivics)
      .getByPlayer(player)!
      .change(['CasteSystem', 'Representation'], 0, 0);
    expect(makes(city, Research) - before).to.equal(
      3 * game.specialists.getByCity(city).length
    );
  });

  it('should change what’s traded, and what keeping cities costs', async (): Promise<void> => {
    const { game, govern, player, town } = await play();

    town(player, 1, 1, 5);

    const far = town(player, 5, 3, 5),
      routes = routesIn(far, game),
      upkeep = maintenanceOf(far, game);

    govern(player, 'FreeMarket');
    expect(routesIn(far, game)).to.equal(routes + 1);
    govern(player, 'StateProperty');
    expect(maintenanceOf(far, game)).to.be.lessThan(upkeep);
  });

  it('should keep trade at home under Mercantilism', async (): Promise<void> => {
    const { at, game, govern, player, rival, town } = await play(),
      city = town(player, 1, 1, 5),
      theirs = town(rival, 5, 3, 5),
      abroad = (): number =>
        routesOf(city, game).filter((link) => link.city === theirs).length;

    game.interactions.register(new Peace(player, rival, game.rules));
    [
      [player, rival],
      [rival, player],
    ].forEach(([from, to]) =>
      game
        .extension(agreements)
        .register(
          new Agreement(from, to, [new RightOfPassageTerm(from, to)], 20, 1)
        )
    );

    for (let x = 0; x < 9; x++) {
      for (let y = 0; y < 7; y++) {
        new Road(at(x, y), game.rules);
      }
    }

    expect(abroad()).to.equal(1);
    govern(rival, 'Mercantilism');
    expect(abroad()).to.equal(0);
    govern(rival);
    expect(abroad()).to.equal(1);
    govern(player, 'Mercantilism');
    expect(abroad()).to.equal(0);
  });

  it('should teach those trained, and have soldiers paid', async (): Promise<void> => {
    const { begin, game, govern, place, player, town, turn, xp } = await play(),
      city = town(player, 1, 1);

    govern(player, 'Vassalage');
    begin(city, Warrior, 15);
    turn(city);

    const made = game.units.getByPlayer(player).pop()!;

    expect(xp(made)).to.equal(2);

    const supply = (): number =>
      costsOf(player, game)
        .filter(({ source }) => source === UNIT_UPKEEP)
        .reduce((total, { value }) => total + value, 0);

    for (let extra = 0; extra < 40; extra++) {
      place(Warrior, player, 1, 1);
    }

    govern(player);

    const before = supply();

    govern(player, 'Pacifism');
    expect(supply()).to.be.lessThan(before);
    govern(player, 'Vassalage');
    expect(supply()).to.be.greaterThan(before);
  });

  it('should anger those who’d have what others have', async (): Promise<void> => {
    const { game, govern, player, rival, town } = await play(),
      city = town(player, 1, 1, 4),
      anger = (): number =>
        angerOf(city, game)
          .filter(([, name]) => name === 'Emancipation')
          .reduce((total, [amount]) => total + amount, 0);

    town(rival, 6, 3);
    expect(anger()).to.equal(0);
    govern(rival, 'Emancipation');
    expect(anger()).to.equal(400);
    govern(player, 'Emancipation');
    expect(anger()).to.equal(0);
  });
});

describe('spending a city’s people', (): void => {
  const angerAt = (city: City, game: Game, kind: string): number =>
    angerOf(city, game)
      .filter(([, name]) => name === kind)
      .reduce((total, [amount]) => total + amount, 0);

  it('should finish what it builds, and be held against its player for ten turns', async (): Promise<void> => {
    const {
        begin,
        game,
        govern,
        learn,
        nextTurn,
        offered,
        place,
        player,
        town,
      } = await play(),
      city = town(player, 1, 1, 4);

    place(Warrior, player, 1, 1);
    settle(city, game);
    learn(player, 'Pottery');

    // 30 a head: 60 less the 10 it has takes two, with ten left over.
    const cityBuild = begin(city, Granary, 10);

    expect(citizensToHurry(city, game)).to.equal(null);
    govern(player, 'Slavery');
    expect(citizensToHurry(city, game)).to.equal(2);

    const [action] = offered(HurryWithCitizens);

    expect([action.value() === city, action.citizens()]).to.eql([true, 2]);
    expect(hurryWithCitizens(city, game)).to.equal(true);
    expect([
      cityBuild.remaining(),
      game.cityGrowth.getByCity(city).size(),
      game.extension(cityStrains).getByCity(city)!.hurried(),
      angerAt(city, game, 'hurried'),
    ]).to.eql([-10, 2, 10, 501]);

    for (let turn = 0; turn < 10; turn++) {
      nextTurn();
    }

    expect(angerAt(city, game, 'hurried')).to.equal(0);
  });

  it('should be as much work as more than it makes saves', async (): Promise<void> => {
    const { begin, build, game, govern, learn, place, player, town } =
        await play(),
      city = town(player, 1, 1, 12);

    place(Warrior, player, 1, 1);
    learn(player, 'Writing');
    govern(player, 'Slavery');
    build(city, Forge);

    const cityBuild = begin(city, Library, 1),
      percent = percentOf(productionModifiers(city, Library as any, game));

    cityBuild.progress().set(cityBuild.cost()!.value() - 33);
    expect([percent, citizensToHurry(city, game)]).to.eql([125, 1]);
    cityBuild.progress().set(cityBuild.cost()!.value() - 75);
    // 75 times 75, over the 93 it would make of them, is just over what two bring.
    expect(citizensToHurry(city, game)).to.equal(3);
  });

  it('should not be for nothing if the city turns to something else first', async (): Promise<void> => {
    const { begin, game, govern, learn, player, town, turn } = await play(),
      city = town(player, 1, 1, 8),
      purse = game.playerTreasuries.getByPlayerAndType(player, Gold),
      barracks = (): void => {
        game.cityBuilds.getByCity(city).build(Barracks as any);
        turn(city);
        game.cityBuilds.getByCity(city).build(Granary as any);
      };

    learn(player, 'Pottery');
    govern(player, 'Slavery');

    const cityBuild = begin(city, Granary, 10);

    hurryWithCitizens(city, game);

    const done = cityBuild.progress().value();

    barracks();
    expect(cityBuild.progress().value()).to.equal(done);

    game
      .extension(cityWorks)
      .forCity(city)
      .forget(Granary as any);
    cityBuild.progress().set(10);
    govern(player, 'UniversalSuffrage');
    purse.add(new Gold(500));
    purse.buy(city);
    barracks();
    expect(cityBuild.remaining()).to.equal(0);
  });

  it('should go to what has outdone the unit it was spent on', async (): Promise<void> => {
    const { begin, game, govern, learn, player, town } = await play(),
      city = town(player, 1, 1, 12);

    learn(player, 'Gunpowder');
    govern(player, 'Slavery');

    const cityBuild = begin(city, Musketman, 20);

    expect(hurryWithCitizens(city, game)).to.equal(true);

    const done = cityBuild.progress().value();

    learn(player, 'Rifling');
    underWay(game)
      .filter((rule) => rule.id()!.includes('under-way'))
      .forEach((rule) => rule.process(player));
    expect([
      (cityBuild.building()?.item() as any) === Rifleman,
      cityBuild.progress().value(),
    ]).to.eql([true, done]);
  });

  it('should be over with once the city is somebody else’s, but a person given it', async (): Promise<void> => {
    const { game, player, rival, town } = await play(),
      taken = town(player, 1, 1, 4),
      given = town(rival, 5, 3, 4),
      hurried = (city: City): number =>
        game.extension(cityStrains).getByCity(city)?.hurried() ?? 0;

    [taken, given].forEach((city) =>
      game.extension(cityStrains).forCity(city).hurry(10)
    );
    taken.capture(rival);
    given.transfer(player);
    expect([taken, given].map(hurried)).to.eql([0, 10]);
  });

  it('should take more for what’s only just begun, and never more than half of them', async (): Promise<void> => {
    const { begin, game, govern, learn, player, town } = await play(),
      city = town(player, 1, 1, 6);

    govern(player, 'Slavery');
    learn(player, 'Pottery');
    begin(city, Granary);
    expect(citizensToHurry(city, game)).to.equal(3);
    game.cityGrowth.getByCity(city).shrink();
    expect(citizensToHurry(city, game)).to.equal(null);
  });

  it('should be done with gold instead under another civic, for less with the Kremlin', async (): Promise<void> => {
    const { begin, build, game, govern, learn, offered, player, town } =
        await play(),
      city = town(player, 1, 1, 4),
      purse = game.playerTreasuries.getByPlayerAndType(player, Gold);

    learn(player, 'Pottery');

    const cityBuild = begin(city, Granary, 10);

    govern(player, 'UniversalSuffrage');
    purse.add(new Gold(149 - purse.value()));
    expect(offered(CompleteProduction)).to.eql([]);
    purse.add(new Gold(1));
    expect(offered(CompleteProduction).length).to.equal(1);
    purse.buy(city);
    expect([purse.value(), cityBuild.remaining()]).to.eql([0, 0]);

    begin(city, Barracks, 10);
    build(city, Kremlin);
    // 40 left, at three gold each, less a third.
    expect(goldToHurry(cityBuild, game)).to.be.lessThan(120);
  });

  it('should make soldiers of them, one a city a turn and so many in all', async (): Promise<void> => {
    const { game, govern, learn, nextTurn, offered, place, player, town } =
        await play(),
      cities = [1, 3, 5].map((y) => town(player, 1, y, 9));

    cities.forEach((city) => {
      place(Warrior, player, city.tile().x(), city.tile().y());
      game.extension(cultureOnTiles).add(city.tile(), player, 10);
      settle(city, game);
    });
    learn(player, 'AssemblyLine', 'Rifling', 'Nationalism');
    expect(offered(DraftCitizen)).to.eql([]);
    govern(player, 'Nationhood');

    // Three, less half in the smallest of worlds.
    const [action] = offered(DraftCitizen);

    expect(action.unit() === Infantry).to.equal(true);

    const unit = draft(cities[0], game)!;

    expect([
      unit instanceof Infantry,
      unit.moves().value(),
      game.cityGrowth.getByCity(cities[0]).size(),
      angerAt(cities[0], game, 'drafted') > 0,
      draft(cities[0], game),
      draft(cities[1], game),
    ]).to.eql([true, 0, 7, true, null, null]);
    nextTurn();
    expect(draft(cities[1], game) instanceof Infantry).to.equal(true);
  });
});

describe('a saved game', (): void => {
  it('should keep who governs how, and for how long there’s Anarchy', async (): Promise<void> => {
    const { game, govern, has, player, town } = await play(),
      known = (each: Game): Game => {
        (Object.keys(DISPOSITIONS) as (keyof typeof DISPOSITIONS)[])
          .filter((name) => DISPOSITIONS[name] === 'classes')
          .forEach((name) => {
            const registry = (each as any)[name],
              all = (defaultGame as any)[name]?.entries() ?? [];

            registry?.register?.(
              ...all.filter((entry: unknown) => !registry.includes(entry))
            );
          });
        each.classes.register(
          Gold,
          Grassland,
          Road,
          TileOwner,
          player.civilization().leader()!.constructor as any
        );
        registerClasses(each);

        return each;
      },
      loaded = withRules(new Game());

    const city = town(player, 1, 1, 4);

    govern(player, 'HereditaryRule');
    game.extension(cityStrains).forCity(city).hurry(10);
    game.extension(playerCivics).getByPlayer(player)!.change(has(player), 1, 6);

    [game, loaded].forEach((each) =>
      each.engine.registerPlugins({ '@civ-clone/civ4': '0.1.0' } as any)
    );

    const saved = JSON.parse(JSON.stringify(save(known(game))));

    loaded.civilizations.register(
      ...game.players.map(
        (each: Player) => each.civilization().constructor as any
      )
    );
    hydrate(saved, known(loaded));

    const [again] = loaded.players.entries();

    expect(civicsOf(again, loaded).map(({ key }) => key)).to.eql(has(player));
    expect([
      anarchyFor(again, loaded),
      loaded.extension(playerCivics).getByPlayer(again)!.settling(),
      loaded.extension(cityStrains).entries()[0].hurried(),
    ]).to.eql([1, 6, 10]);
  });
});
