import { AdoptReligion } from '../religion/PlayerActions';
import {
  Buddhism,
  Christianity,
  Judaism,
} from '@civ-clone/base-religion-world/Religions';
import {
  BuddhistMissionary,
  ChristianMissionary,
  Galley,
  Warrior,
} from '../unit/Units';
import {
  BuddhistMonastery,
  BuddhistTemple,
  BuddhistStupa,
  Mahabodhi,
  SistineChapel,
} from '../buildings/Buildings';
import { Culture, Gold } from '../city/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import { adoptReligion, religionsToAdopt } from '../religion/lib/convert';
import {
  citiesWith,
  religionsIn,
  stateReligionOf,
} from '../religion/lib/religions';
import { giveReligion, spreadChance } from '../religion/lib/spread';
import { percentOf, productionModifiers } from '../city/lib/modifiers';
import { religionCalled, religionTable } from '../religion/religionTable';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import { Coast, Grassland } from '../world/Terrains';
import Leader from '@civ-clone/core-civilization/Leader';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../world/Yields';
import { Road } from '../improvements/TileImprovements';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import { TileOwner } from '@civ-clone/core-territory/TileOwner';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import { Aztec } from '../civilizations/Civilizations';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { Disembark, Move } from '@civ-clone/library-unit/Actions';
import { RightOfPassageTerm } from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { builtBys } from '../culture/BuiltBy';
import { register as registerPassage } from '@civ-clone/base-deal-term-right-of-passage/registerRules';
import { addLeaders } from '../civilizations/leaderTable';
import { anarchyFor } from '../civics/lib/civics';
import { angerOf, moodOf } from '../happiness/lib/mood';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { foundReligion, foundForgotten } from '../religion/lib/found';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { play as playOn, withRules } from './lib/play';
import { playerReligions } from '../religion/PlayerReligion';
import { pullOf } from '../culture/lib/revolt';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { resettle } from '../civics/lib/revolution';
import { save } from '@civ-clone/core-save-game/save';

const buddhism = religionCalled('Buddhism'),
  christianity = religionCalled('Christianity'),
  judaism = religionCalled('Judaism');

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
    has: (city: City): string[] =>
      religionsIn(city, game).map(({ entry }) => entry.key),
    /** Makes `religion` the state's, with nothing to wait for. */
    convert: (by: Player, known: typeof buddhism | null): void => {
      game
        .extension(playerReligions)
        .forPlayer(by)
        .change(
          known === null
            ? null
            : game.extension(foundedReligions).byReligion(known.religion),
          0
        );
      resettle(by, game);
    },
    nextTurn: (by: Player = player): void => {
      game.turn.increment();
      game.rules.process(TurnStart, by);
    },
    mood: (city: City, source: string): number =>
      moodOf(city, game)
        .filter(([, name]) => name === source)
        .reduce((total, [amount]) => total + amount, 0),
    offered: (Type: any): any[] =>
      player.actions().filter((action: any) => action instanceof Type),
    may: (city: City, Item: unknown): boolean =>
      game.cityBuilds
        .getByCity(city)
        .available()
        .some((each: any) => each.item() === Item),
    spreads: (unit: any): any[] =>
      unit
        .actions(unit.tile(), unit.tile())
        .filter((action: any) => action instanceof SpreadReligion),
  };
};

describe('founding a religion', (): void => {
  it('should be for the first to learn what it comes of, in a city other than the capital if they can', async (): Promise<void> => {
    const { game, has, learn, player, rival, town } = await play(),
      capital = town(player, 1, 1, 5),
      other = town(player, 5, 3, 2);

    town(rival, 1, 5);
    learn(player, 'Meditation');

    const founded = game.extension(foundedReligions).byReligion(Buddhism)!;

    expect([
      founded.founder() === player,
      founded.holyCity() === other,
      has(other),
      has(capital),
    ]).to.eql([true, true, ['Buddhism'], []]);

    learn(rival, 'Meditation');
    expect(
      game
        .extension(foundedReligions)
        .filter((each) => each.religion() === Buddhism).length
    ).to.equal(1);
  });

  it('should bring a Missionary with the later ones', async (): Promise<void> => {
    const { game, learn, player, town } = await play(),
      here = (): string[] =>
        game.units
          .getByPlayer(player)
          .map((unit: any) => unit.constructor.name);

    town(player, 1, 1);
    learn(player, 'Meditation');
    expect(here()).to.eql([]);
    learn(player, 'Theology');
    expect(here()).to.eql(['ChristianMissionary']);
  });

  it('should wait for somebody with a city to found it in', async (): Promise<void> => {
    const { game, learn, player, town } = await play();

    learn(player, 'Meditation');
    expect(game.extension(foundedReligions).length).to.equal(0);
    town(player, 1, 1);

    while (game.turn.value() <= 5) {
      foundForgotten(game);
      game.turn.increment();
    }

    expect(game.extension(foundedReligions).length).to.equal(0);
    foundForgotten(game);
    expect(
      game
        .extension(foundedReligions)
        .entries()
        .map((each) => each.religion().name)
    ).to.eql(['Buddhism']);
  });
});

describe('spreading a religion', (): void => {
  it('should be by trade, and likelier the nearer and with a shrine', async (): Promise<void> => {
    const { at, build, game, has, player, town } = await play(),
      holy = town(player, 1, 1),
      near = town(player, 3, 1),
      far = town(player, 5, 3);

    foundReligion(player, buddhism, game);

    // Whichever of them it was founded in.
    const founded = game.extension(foundedReligions).entries()[0],
      from = founded.holyCity(),
      others = [holy, near, far].filter((city) => city !== from);

    expect(others.map((city) => spreadChance(city, buddhism, game))).to.eql([
      0, 0,
    ]);

    for (let x = 0; x < 9; x++) {
      for (let y = 0; y < 7; y++) {
        new Road(at(x, y), game.rules);
      }
    }

    const [first, second] = others.map((city) =>
      spreadChance(city, buddhism, game)
    );

    expect(Math.min(first, second)).to.be.greaterThan(0);
    build(from, Mahabodhi);
    expect(spreadChance(others[0], buddhism, game)).to.be.closeTo(first * 2, 1);

    (game as any).rng = Object.assign(() => 0, game.rng);
    game.rules.process(TurnStart, player);
    expect(others.map(has)).to.eql([['Buddhism'], ['Buddhism']]);
  });

  it('should only come by itself to a city that has none, and under Theocracy only if it’s the state’s', async (): Promise<void> => {
    const { at, convert, game, govern, has, player, rival, town } =
        await play(),
      home = town(player, 1, 1);

    town(rival, 5, 3);
    foundReligion(player, buddhism, game);
    foundReligion(rival, judaism, game);
    expect(has(home)).to.eql(['Buddhism']);

    for (let x = 0; x < 9; x++) {
      for (let y = 0; y < 7; y++) {
        new Road(at(x, y), game.rules);
      }
    }

    (game as any).rng = Object.assign(() => 0, game.rng);
    game.rules.process(TurnStart, player);
    expect(has(home)).to.eql(['Buddhism']);

    govern(player, 'Theocracy');
    convert(player, buddhism);

    const other = town(player, 3, 3);

    game.rules.process(TurnStart, player);
    expect(has(other)).to.eql(['Buddhism']);
  });

  it('should be what Missionaries are for, who are spent by it', async (): Promise<void> => {
    const { game, govern, has, place, player, rival, spreads, town } =
        await play(),
      holy = town(player, 1, 1),
      theirs = town(rival, 5, 3);

    foundReligion(player, buddhism, game);
    foundReligion(rival, judaism, game);

    const idle = place(BuddhistMissionary, player, 1, 1),
      sent = place(BuddhistMissionary, player, 5, 3);

    expect([spreads(idle).length, spreads(sent).length]).to.eql([0, 1]);
    expect(has(holy)).to.eql(['Buddhism']);

    govern(rival, 'Theocracy');
    expect(spreads(sent)).to.eql([]);
    govern(rival);

    (game as any).rng = Object.assign(() => 0.999, game.rng);
    spreads(sent)[0].perform();
    expect([has(theirs), sent.destroyed()]).to.eql([['Judaism'], true]);

    const another = place(BuddhistMissionary, player, 5, 3);

    (game as any).rng = Object.assign(() => 0.5, game.rng);
    spreads(another)[0].perform();
    expect([has(theirs).sort(), another.destroyed()]).to.eql([
      ['Buddhism', 'Judaism'],
      true,
    ]);
  });

  it('should take them into a city that’s opened to them, by land or from a ship, in nobody’s way there', async (): Promise<void> => {
    const { at, game, has, nextTurn, place, player, rival, spreads, town } =
        await play(),
      orders = (unit: any, x: number, y: number): string[] =>
        unit
          .actions(at(x, y), unit.tile())
          .map((action: any) => action.sourceClass().name);

    registerPassage(game);
    town(player, 1, 1);

    const theirs = town(rival, 5, 3);

    foundReligion(player, buddhism, game);
    place(Warrior, rival, 5, 3);
    game.interactions.register(new Peace(player, rival, game.rules));

    const sent = place(BuddhistMissionary, player, 4, 3),
      soldier = place(Warrior, player, 4, 3);

    expect(orders(sent, 5, 3)).not.to.include('Move');

    game
      .extension(agreements)
      .register(
        new Agreement(
          rival,
          player,
          [new RightOfPassageTerm(rival, player)],
          20,
          1
        )
      );
    expect(orders(soldier, 5, 3)).not.to.include('Move');
    expect(orders(sent, 5, 3)).to.include('Move');

    sent
      .actions(at(5, 3), sent.tile())
      .find((action: any) => action instanceof Move)!
      .perform();
    expect(sent.tile() === theirs.tile()).to.equal(true);
    // It keeps nobody out of their own city, and leaves it again.
    expect(orders(place(Warrior, rival, 6, 3), 5, 3)).to.include('Move');
    sent.moves().set(1);
    expect(orders(sent, 4, 4)).to.include('Move');
    expect(has(theirs)).to.eql([]);
    spreads(sent)[0].perform();
    expect(has(theirs)).to.eql(['Buddhism']);

    // War sends them out of it.
    const caught = place(BuddhistMissionary, player, 5, 3);

    game.interactions
      .filter((each) => each instanceof Peace)
      .forEach((each) => game.interactions.unregister(each));
    game.interactions.register(new War(player, rival, game.rules));
    nextTurn(rival);
    expect(caught.destroyed() || caught.tile() !== theirs.tile()).to.equal(
      true
    );
  });

  it('should put a guest out of a city that’s razed, who’d be in everybody’s way', async (): Promise<void> => {
    const { at, game, place, player, rival, town } = await play(),
      third = new Player(game.rules);

    third.setCivilization(new Aztec());
    game.players.register(third);
    game.playerResearch.register(
      new PlayerResearch(third, game.advances, game.rules)
    );
    town(player, 1, 1);

    const theirs = town(rival, 5, 3),
      guest = place(BuddhistMissionary, player, 5, 3),
      soldier = place(Warrior, third, 4, 3);

    [rival, third].forEach((other) =>
      game.interactions.register(new Peace(player, other, game.rules))
    );
    soldier
      .actions(at(5, 3), soldier.tile())
      .find((action: any) => /^CaptureCity$/.test(action.sourceClass().name))!
      .perform();
    expect([
      theirs.destroyed(),
      soldier.tile() === at(5, 3),
      guest.destroyed() || guest.tile() !== at(5, 3),
    ]).to.eql([true, true, true]);
  });

  it('should take them ashore into an opened city from a ship', async (): Promise<void> => {
    const { at, found, game, place, player, rival } = await playOn(1, (x) =>
        x === 8 ? new Coast() : new Grassland()
      ),
      galley = place(Galley, player, 8, 2) as any,
      sent = place(BuddhistMissionary, player, 8, 2),
      ashore = () =>
        sent
          .actions(at(7, 2), sent.tile())
          .find((action: any) => action instanceof Disembark);

    registerPassage(game);
    found(rival, 7, 2);
    place(Warrior, rival, 7, 2);
    galley.stow(sent, sent.tile());
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(ashore() === undefined).to.equal(true);
    game
      .extension(agreements)
      .register(
        new Agreement(
          rival,
          player,
          [new RightOfPassageTerm(rival, player)],
          20,
          1
        )
      );
    ashore()!.perform();
    expect([sent.tile() === at(7, 2), game.transports.hasUnit(sent)]).to.eql([
      true,
      false,
    ]);
  });
});

describe('the religion of a state', (): void => {
  it('should be any in its cities, for a turn of Anarchy, and held to for a while', async (): Promise<void> => {
    const { game, offered, nextTurn, player, rival, town } = await play();

    town(player, 1, 1);
    town(rival, 5, 3);
    expect(offered(AdoptReligion)).to.eql([]);
    foundReligion(player, buddhism, game);
    foundReligion(rival, judaism, game);

    const [action, ...rest] = offered(AdoptReligion);

    expect([rest.length, action.value().religion() === Buddhism]).to.eql([
      0,
      true,
    ]);
    expect(
      adoptReligion(
        player,
        game.extension(foundedReligions).byReligion(Judaism),
        game
      )
    ).to.equal(false);
    expect(adoptReligion(player, action.value(), game)).to.equal(true);
    expect([
      anarchyFor(player, game),
      stateReligionOf(player, game) === buddhism,
    ]).to.eql([1, true]);

    for (let turn = 0; turn < 5; turn++) {
      nextTurn();
      expect(religionsToAdopt(player, game)).to.eql([]);
    }

    nextTurn();
    expect(religionsToAdopt(player, game)).to.eql([null]);
  });

  it('should be none at all under Free Religion, and back again after', async (): Promise<void> => {
    const { convert, game, govern, mood, player, town } = await play(),
      city = town(player, 1, 1);

    foundReligion(player, buddhism, game);
    foundReligion(player, judaism, game);
    convert(player, buddhism);
    expect([mood(city, 'Buddhism'), mood(city, 'Judaism')]).to.eql([1, 0]);
    govern(player, 'FreeReligion');
    expect(stateReligionOf(player, game)).to.equal(null);
    expect([mood(city, 'Buddhism'), mood(city, 'Judaism')]).to.eql([1, 1]);
    govern(player);
    expect(stateReligionOf(player, game) === buddhism).to.equal(true);
  });

  it('should bring culture, with more where it was founded, and its shrine gold from all over the world', async (): Promise<void> => {
    const { build, convert, game, makes, player, rival, town } = await play(),
      city = town(player, 1, 1),
      other = town(rival, 5, 3),
      before = makes(city, Culture);

    foundReligion(player, buddhism, game);
    expect(makes(city, Culture) - before).to.equal(5);
    foundReligion(rival, judaism, game);
    giveReligion(city, judaism, game);
    expect(makes(city, Culture) - before).to.equal(6);
    convert(player, judaism);
    expect(makes(city, Culture) - before).to.equal(1);

    const gold = makes(city, Gold);

    giveReligion(other, buddhism, game);
    build(city, Mahabodhi);
    expect(citiesWith(buddhism, game)).to.equal(2);
    expect(makes(city, Gold) - gold).to.equal(2);
  });

  it('should have the Sistine Chapel’s culture from its buildings twice over once they’re old, and none from a shrine that was taken', async (): Promise<void> => {
    const { build, convert, game, makes, player, rival, town } = await play(),
      city = town(player, 1, 1),
      made = (Type: unknown): number => {
        const before = makes(city, Culture);

        build(city, Type);

        return makes(city, Culture) - before;
      },
      builders = game.extension(builtBys),
      of = (Type: unknown): CityImprovement =>
        game.cityImprovements
          .getByCity(city)
          .find((each) => each instanceof (Type as any))!;

    foundReligion(player, buddhism, game);
    convert(player, buddhism);
    build(city, BuddhistTemple, Mahabodhi);

    // Five for each.
    expect(made(SistineChapel)).to.be.at.least(10);

    const now = makes(city, Culture),
      temple = of(BuddhistTemple),
      shrine = of(Mahabodhi);

    builders.forget(shrine);
    builders.record(shrine, rival, game.year.value());
    // Its own four and the Chapel's five.
    expect(now - makes(city, Culture)).to.equal(9);

    const before = makes(city, Culture);

    builders.forget(temple);
    builders.record(temple, player, game.year.value() - 1000);
    // Its own one and the Chapel's five again.
    expect(makes(city, Culture) - before).to.equal(6);
  });

  it('should have its buildings please people more, and go up faster where it’s organized', async (): Promise<void> => {
    const { build, convert, game, govern, makes, mood, player, town } =
        await play(),
      city = town(player, 1, 1);

    foundReligion(player, buddhism, game);
    build(city, BuddhistStupa);
    expect(mood(city, 'BuddhistStupa')).to.equal(0);
    convert(player, buddhism);
    expect(mood(city, 'BuddhistStupa')).to.equal(2);

    const culture = makes(city, Culture);

    build(city, SistineChapel);
    // Five for the Stupa, half as much again for having it, and the Chapel's own.
    expect(makes(city, Culture) - culture).to.be.greaterThan(5);

    const percent = (): number =>
        percentOf(productionModifiers(city, BuddhistTemple as any, game)),
      plain = percent();

    govern(player, 'OrganizedReligion');
    expect(percent() - plain).to.equal(25);
  });

  it('should trouble those who fight others of it, and draw cities to it', async (): Promise<void> => {
    const { convert, game, player, rival, town } = await play(),
      city = town(player, 1, 1, 4),
      theirs = town(rival, 5, 3),
      anger = (): number =>
        angerOf(city, game)
          .filter(([, name]) => name === 'religious-war')
          .reduce((total, [amount]) => total + amount, 0),
      pull = pullOf(city, rival, game);

    foundReligion(rival, buddhism, game);
    giveReligion(city, buddhism, game);
    convert(rival, buddhism);

    const peace = new Peace(player, rival, game.rules);

    game.interactions.register(peace);
    expect(pullOf(city, rival, game)).to.equal(pull * 2);
    convert(player, buddhism);
    expect(pullOf(city, rival, game)).to.equal(pull);
    expect(anger()).to.equal(0);
    game.interactions.unregister(peace);
    // One of the world's two cities.
    expect(anger()).to.equal(400);
    expect(theirs.destroyed()).to.equal(false);
  });
});

describe('what a religion builds', (): void => {
  it('should need the religion, and its sort’s advance', async (): Promise<void> => {
    const { game, learn, may, player, town } = await play(),
      city = town(player, 1, 1);

    learn(player, 'Priesthood');
    expect(may(city, BuddhistTemple)).to.equal(false);
    foundReligion(player, buddhism, game);
    expect([may(city, BuddhistTemple), may(city, BuddhistMonastery)]).to.eql([
      true,
      false,
    ]);
    learn(player, 'Meditation');
    expect(may(city, BuddhistMonastery)).to.equal(true);
    learn(player, 'ScientificMethod');
    expect(may(city, BuddhistMonastery)).to.equal(false);
  });

  it('should be Missionaries from a Monastery, or anywhere where it’s organized, and three at most', async (): Promise<void> => {
    const { build, game, govern, may, place, player, town } = await play(),
      city = town(player, 1, 1);

    foundReligion(player, buddhism, game);
    expect(may(city, BuddhistMissionary)).to.equal(false);
    govern(player, 'OrganizedReligion');
    expect([
      may(city, BuddhistMissionary),
      may(city, ChristianMissionary),
    ]).to.eql([true, false]);
    govern(player);
    build(city, BuddhistMonastery);
    expect(may(city, BuddhistMissionary)).to.equal(true);

    const other = town(player, 5, 3);

    // Those another city has been asked for count as well.
    [1, 2].forEach(() => place(BuddhistMissionary, player, 1, 1));
    expect(may(city, BuddhistMissionary)).to.equal(true);
    game.cityBuilds.getByCity(other).build(Warrior as any);
    build(other, BuddhistMonastery);
    giveReligion(other, buddhism, game);
    game.cityBuilds.getByCity(other).enqueue(BuddhistMissionary as any);
    expect(may(city, BuddhistMissionary)).to.equal(false);
  });

  it('should go up twice as fast for a Spiritual leader, if it’s a Temple', async (): Promise<void> => {
    const { game, player, town } = await play('Spiritual'),
      city = town(player, 1, 1),
      percent = (Item: unknown): number =>
        percentOf(productionModifiers(city, Item as any, game));

    expect(percent(BuddhistTemple) - percent(BuddhistMonastery)).to.equal(100);
  });
});

describe('a saved game', (): void => {
  it('should keep who founded what, where it is and whose state it is', async (): Promise<void> => {
    const { convert, game, player, rival, town } = await play(),
      city = town(player, 1, 1),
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

    town(rival, 5, 3);
    foundReligion(player, buddhism, game);
    convert(player, buddhism);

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

    const [again] = loaded.players.entries(),
      there = loaded.cities.filter((each) => each.name() === city.name())[0];

    expect([
      stateReligionOf(again, loaded) === buddhism,
      religionsIn(there, loaded).map(({ entry }) => entry.key),
      loaded.extension(foundedReligions).entries()[0].holyCity() === there,
    ]).to.eql([true, ['Buddhism'], true]);
  });
});
