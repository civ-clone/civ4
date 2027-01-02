import '../projects/registerLayouts';
import {
  ApolloProgramme,
  Internet,
  ManhattanProject,
  StrategicDefenceInitiative,
} from '../projects/Projects';
import {
  SpaceshipCasing,
  SpaceshipCockpit,
  SpaceshipDockingBay,
  SpaceshipEngine,
  SpaceshipLifeSupport,
  SpaceshipStasisChamber,
  SpaceshipThrusters,
} from '@civ-clone/base-spaceship/lib/Parts';
import { yearOf } from '../game-year/lib/calendar';
import { canFly, chanceOf, flightTurns, shipFor } from '../projects/lib/ship';
import { internetScore } from '../computer-player/lib/internetWorth';
import { isPart, partTable, projectTable } from '../projects/projectTable';
import { percentOf, productionModifiers } from '../city/lib/modifiers';
import BuildCost from '@civ-clone/core-city-build/Rules/BuildCost';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import ComputerLaunch from '@civ-clone/base-spaceship/lib/Rules/ComputerLaunch';
import ComputerSpaceshipPart from '@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Laboratory, Palace } from '../buildings/Buildings';
import LaunchSpaceship from '@civ-clone/base-player-action-launch-spaceship/LaunchSpaceship';
import Part from '@civ-clone/core-spaceship/Part';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { SpaceElevator } from '../buildings/Wonders';
import { Deity } from '../difficulty/Difficulties';
import { advanceOf } from '../science/advanceTable';
import { expect } from 'chai';
import { play as playOn } from './lib/play';
import { projectsDone } from '../projects/ProjectRegistry';
import { register as registerGameEnd } from '../game-end/registerRules';
import { reload } from './lib/reload';
import { Grassland } from '../world/Terrains';

const needed: (typeof Part)[] = [
    SpaceshipCockpit,
    SpaceshipLifeSupport,
    SpaceshipStasisChamber,
    SpaceshipDockingBay,
    SpaceshipEngine,
    SpaceshipCasing,
    SpaceshipThrusters,
  ],
  times = (count: number, PartType: typeof Part): (typeof Part)[] =>
    Array.from({ length: count }, () => PartType),
  spaceAdvances = partTable.map(({ entry }) => entry.techPrereq);

const play = async () => {
  const world = await playOn(1, () => new Grassland()),
    { game, player, rival, found, learn, turn } = world,
    capital = found(player, 2, 2),
    other = found(player, 6, 2),
    theirs = found(rival, 4, 5),
    /** `city` finishes `Item`, having all it takes but for a turn's production. */
    finish = (city: City, Item: unknown): void => {
      const build = game.cityBuilds.getByCity(city);

      build.build(Item as any);
      build.progress().set(build.cost().value());
      build.check();
    },
    fly = (by: Player, ...parts: (typeof Part)[]) => {
      const ship = shipFor(by, game);

      parts.forEach((PartType) => ship.add(new PartType(capital, game.rules)));

      return ship;
    };

  // Large enough to be taken, and not razed.
  [capital, other].forEach((city) =>
    times(4, Part).forEach(() => game.cityGrowth.getByCity(city).grow())
  );
  game.clients.register(new Client(player), new Client(rival));
  registerGameEnd(game);

  return {
    ...world,
    capital,
    other,
    theirs,
    finish,
    fly,
    turn,
    learn,
    building: (city: City): unknown =>
      game.cityBuilds.getByCity(city).building()?.item() ?? null,
    done: (Type: any, by: Player | null = null): number =>
      game.extension(projectsDone).count(Type, by),
    end: (turns: number): void => {
      for (let count = 0; count < turns; count++) {
        game.rules.process(End, game.turn);
        game.turn.increment();
      }
    },
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
  };
};

describe('projects', (): void => {
  it('should be all there are, with the parts of a ship apart', (): void => {
    expect(projectTable.map(({ item }) => item)).to.eql([
      ManhattanProject,
      Internet,
      StrategicDefenceInitiative,
      ApolloProgramme,
    ]);
    expect(
      partTable.map(({ item, least, limit }) => [item, least, limit])
    ).to.eql([
      [SpaceshipCockpit, 1, 1],
      [SpaceshipLifeSupport, 1, 1],
      [SpaceshipStasisChamber, 1, 1],
      [SpaceshipDockingBay, 1, 1],
      [SpaceshipEngine, 1, 2],
      [SpaceshipCasing, 1, 5],
      [SpaceshipThrusters, 1, 5],
    ]);
    expect(partTable.every(isPart)).to.equal(true);
  });

  it('should be carried out by whoever has what it takes, and nobody for the barbarians', async (): Promise<void> => {
    const { barbarians, builds, capital, found, learn, player } = await play();

    expect(builds(capital)).not.to.include('ApolloProgramme');
    learn(player, 'Rocketry', 'Fission', 'Laser');
    expect(builds(capital)).to.include('ApolloProgramme');
    expect(builds(capital)).to.include('ManhattanProject');
    // Nobody has anything to be guarded from.
    expect(builds(capital)).not.to.include('StrategicDefenceInitiative');

    learn(barbarians, 'Rocketry');
    expect(builds(found(barbarians, 8, 6))).not.to.include('ApolloProgramme');
  });

  it('should be one of each to a player, and one of some to the world', async (): Promise<void> => {
    const {
      building,
      builds,
      capital,
      done,
      finish,
      game,
      learn,
      other,
      player,
      rival,
      theirs,
      turn,
    } = await play();

    learn(player, 'Rocketry', 'Computers');
    learn(rival, 'Rocketry', 'Computers');

    // One city of a player's at a time.
    game.cityBuilds.getByCity(other).build(ApolloProgramme as any);
    expect(builds(capital)).not.to.include('ApolloProgramme');
    finish(other, ApolloProgramme);
    expect([done(ApolloProgramme), done(ApolloProgramme, player)]).to.eql([
      1, 1,
    ]);
    expect(builds(capital)).not.to.include('ApolloProgramme');
    expect(builds(theirs)).to.include('ApolloProgramme');

    // What somebody else has done is dropped before a turn's production goes into it.
    game.cityBuilds.getByCity(theirs).build(Internet as any);
    finish(capital, Internet);
    expect(building(theirs)).to.equal(Internet);

    const progress = (): number =>
        game.cityBuilds.getByCity(theirs).progress().value(),
      before = progress();

    turn(theirs);
    expect(progress()).to.equal(before);
    expect(building(theirs)).to.equal(null);
    expect(game.cityBuilds.getByCity(theirs).cleared()!.reason).to.equal(
      'unavailable'
    );
    expect(builds(theirs)).not.to.include('Internet');
  });

  it('should be told of', async (): Promise<void> => {
    const { capital, finish, game, learn, player } = await play(),
      told: unknown[] = [];

    game.engine.on(
      'project:completed' as any,
      (project: ApolloProgramme, city: City) =>
        told.push([project.constructor, project.player(), city])
    );
    learn(player, 'Rocketry');
    finish(capital, ApolloProgramme);

    expect(told.length).to.equal(1);
    expect((told[0] as unknown[])[0]).to.equal(ApolloProgramme);
    expect((told[0] as unknown[])[1] === player).to.equal(true);
    expect((told[0] as unknown[])[2] === capital).to.equal(true);
  });

  it('should be told of as a ship leaves', async (): Promise<void> => {
    const { capital, finish, fly, game, learn, player } = await play(),
      told: unknown[][] = [];

    game.engine.on('player:spaceship:launched' as any, (...args: unknown[]) =>
      told.push(args)
    );
    learn(player, 'Rocketry', ...spaceAdvances);
    finish(capital, ApolloProgramme);

    const ship = fly(player, ...needed),
      turns = flightTurns(ship);

    ship.launch();
    ship.launch();

    expect(told.length).to.equal(1);
    expect(told[0]![0] === player).to.equal(true);
    expect(told[0]![1]).to.equal(yearOf(game.turn.value() + turns));
    expect(told[0]![2]).to.equal(turns);
  });

  it('should be cheaper for computer players, by the level', async (): Promise<void> => {
    const { capital, game, learn, player, rival, theirs } = await play(),
      costIn = (city: City, Item: unknown): number =>
        game.cityBuilds
          .getByCity(city)
          .getAvailable(Item as any)
          .cost()
          .value();

    game.difficulty.set(Deity);
    learn(player, 'Rocketry');
    learn(rival, 'Rocketry');
    expect(costIn(capital, ApolloProgramme)).to.equal(1600);

    game.clients.unregister(
      game.clients.entries().find((client) => client.player() === rival)!
    );
    // 60% of it there, and three quarters of that in an age as late as this.
    expect(costIn(theirs, ApolloProgramme)).to.equal(720);
  });

  it('should go quicker with what they’re made of, and a part with a Laboratory', async (): Promise<void> => {
    const { capital, game, learn, other, player } = await play(),
      percent = (Item: unknown): number =>
        percentOf(productionModifiers(capital, Item as any, game));

    learn(player, 'Superconductors', 'Robotics', 'Satellites');

    const before = percent(SpaceshipEngine);

    new Laboratory(capital, game.rules);

    expect(percent(SpaceshipEngine) - before).to.equal(50);
    expect(percent(ApolloProgramme)).to.equal(before);

    // Wherever it stands.
    new SpaceElevator(other, game.rules);
    expect(percent(SpaceshipEngine) - before).to.equal(100);
    expect(percent(ApolloProgramme)).to.equal(before);
  });
});

describe('the Internet', (): void => {
  it('should bring what two others its player has met know, and go on doing so', async (): Promise<void> => {
    const { capital, finish, game, learn, player, rival } = await play(),
      third = new Player(game.rules),
      knows = (advance: string): boolean =>
        game.playerResearch.getByPlayer(player).completed(advanceOf(advance));

    third.setCivilization(new (rival.civilization().constructor as any)());
    game.players.register(third);
    learn(player, 'Computers');
    learn(rival, 'Astronomy', 'Banking');
    learn(third, 'Astronomy');
    game.interactions.register(new Contact(player, rival, game.rules));
    finish(capital, Internet);

    // One of the two is a stranger.
    expect(knows('Astronomy')).to.equal(false);

    game.interactions.register(new Contact(player, third, game.rules));
    game.rules.process(TurnStart, player);
    expect(knows('Astronomy')).to.equal(true);

    learn(third, 'Banking');

    expect(knows('Banking')).to.equal(true);

    learn(rival, 'Chemistry');
    expect(knows('Chemistry')).to.equal(false);
    learn(third, 'Chemistry');
    expect(knows('Chemistry')).to.equal(true);
  });

  it('should bring all of it at once', async (): Promise<void> => {
    const { capital, finish, game, learn, player, rival } = await play(),
      third = new Player(game.rules);

    third.setCivilization(new (rival.civilization().constructor as any)());
    game.players.register(third);
    learn(player, 'Computers');
    [rival, third].forEach((by) => {
      game.interactions.register(new Contact(player, by, game.rules));
      learn(by, 'Astronomy', 'Banking');
    });

    const research = game.playerResearch.getByPlayer(player);

    expect(research.completed(advanceOf('Astronomy'))).to.equal(false);
    finish(capital, Internet);
    expect(
      ['Astronomy', 'Banking'].map((key) => research.completed(advanceOf(key)))
    ).to.eql([true, true]);
  });
});

describe('a spaceship', (): void => {
  it('should be built by whoever has the Apollo Programme, up to what it has room for', async (): Promise<void> => {
    const {
        builds,
        capital,
        finish,
        game,
        learn,
        other,
        player,
        rival,
        theirs,
      } = await play(),
      parts = (city: City): string[] =>
        builds(city)
          .filter((name) => name.startsWith('Spaceship'))
          .sort();

    learn(player, 'Rocketry', ...spaceAdvances);
    learn(rival, 'Rocketry', ...spaceAdvances);
    expect(parts(capital)).to.eql([]);

    finish(capital, ApolloProgramme);
    expect(parts(capital).length).to.equal(7);
    expect(parts(theirs)).to.eql([]);

    finish(capital, SpaceshipEngine);
    expect(parts(capital)).to.include('SpaceshipEngine');
    game.cityBuilds.getByCity(other).build(SpaceshipEngine as any);
    expect(parts(capital)).not.to.include('SpaceshipEngine');
    finish(other, SpaceshipEngine);
    expect(parts(other)).not.to.include('SpaceshipEngine');
    expect(
      game.spaceships.getActiveByPlayer(player)!.activeParts().length
    ).to.equal(2);
  });

  it('should leave with one of each, and be surer and quicker with more', async (): Promise<void> => {
    const { fly, player } = await play(),
      leaves = (): boolean =>
        player.actions().some((action) => action instanceof LaunchSpaceship);

    const ship = fly(player, ...needed.slice(1));

    expect([canFly(ship), chanceOf(ship), leaves()]).to.eql([false, 0, false]);

    fly(player, SpaceshipCockpit);
    // Four casings short, an engine and four thrusters.
    expect([canFly(ship), chanceOf(ship), leaves()]).to.eql([true, 20, true]);
    expect(ship.chanceOfSuccess()).to.equal(0.2);
    expect(flightTurns(ship)).to.equal(20);

    fly(player, ...times(4, SpaceshipCasing), SpaceshipEngine);
    expect([chanceOf(ship), flightTurns(ship)]).to.eql([100, 18]);

    fly(player, ...times(4, SpaceshipThrusters));
    expect(flightTurns(ship)).to.equal(10);
  });

  it('should win the game for whoever’s arrives', async (): Promise<void> => {
    const { builds, end, finish, fly, game, learn, luck, player, capital } =
      await play();

    learn(player, 'Rocketry', ...spaceAdvances);
    finish(capital, ApolloProgramme);
    luck(0.9);

    const ship = fly(
      player,
      ...needed,
      ...times(4, SpaceshipCasing),
      SpaceshipEngine
    );

    game.cityBuilds.getByCity(capital).build(SpaceshipThrusters as any);
    expect(ship.launch()).to.equal(true);

    // Nothing more goes on it.
    expect(builds(capital)).not.to.include('SpaceshipThrusters');

    end(17);
    expect([ship.successful(), game.gameResult.get()]).to.eql([null, null]);
    end(1);
    expect(ship.successful()).to.equal(true);
    expect(game.gameResult.get()!.reason()).to.equal('spaceship');
    expect(game.gameResult.get()!.winner() === player).to.equal(true);

    // Nor is there another to build, should the game go on.
    expect(
      builds(capital).filter((name) => name.startsWith('Spaceship'))
    ).to.eql([]);
  });

  it('should be lost on the way as often as it’s short of casings, and begun again', async (): Promise<void> => {
    for (const [value, arrives] of [
      [0.19, true],
      [0.2, false],
    ] as [number, boolean][]) {
      const { capital, end, finish, fly, game, learn, luck, player } =
        await play();

      learn(player, 'Rocketry', ...spaceAdvances);
      finish(capital, ApolloProgramme);
      luck(value);

      const ship = fly(player, ...needed);

      ship.launch();
      end(20);

      expect(ship.successful()).to.equal(arrives);
      expect(game.gameResult.get() !== null).to.equal(arrives);

      if (!arrives) {
        const next = game.spaceships.getActiveByPlayer(player)!;

        expect(next === ship).to.equal(false);
        expect(next.activeParts().length).to.equal(0);
      }
    }
  });

  it('should be lost with the capital once it has left, and not before', async (): Promise<void> => {
    for (const isFlying of [true, false]) {
      const { capital, finish, fly, game, learn, other, player, rival } =
        await play();

      expect(
        game.cityImprovements
          .getByCity(capital)
          .some((building) => building instanceof Palace)
      ).to.equal(true);

      learn(player, 'Rocketry', ...spaceAdvances);
      finish(capital, ApolloProgramme);

      const ship = fly(player, ...needed);

      if (isFlying) {
        ship.launch();
      }

      other.capture(rival);
      expect(ship.successful()).to.equal(null);
      other.capture(player);

      capital.capture(rival);
      expect(ship.successful()).to.equal(isFlying ? false : null);
      expect(
        game.spaceships.getActiveByPlayer(player)!.activeParts().length
      ).to.equal(isFlying ? 0 : needed.length);
    }
  });

  it('should be begun again by whoever has a city again', async (): Promise<void> => {
    const { capital, finish, fly, game, learn, other, player, rival } =
      await play();

    learn(player, 'Rocketry', ...spaceAdvances);
    finish(capital, ApolloProgramme);
    fly(player, ...needed).launch();
    other.capture(rival);
    capital.destroy();

    expect(game.spaceships.getActiveByPlayer(player)).to.equal(null);
    game.rules.process(TurnStart, player);
    expect(game.spaceships.getActiveByPlayer(player)).to.equal(null);

    other.capture(player);
    game.rules.process(TurnStart, player);
    expect(game.spaceships.getActiveByPlayer(player)).not.to.equal(null);
  });

  it('should be there when a game is loaded', async (): Promise<void> => {
    const { capital, end, finish, fly, game, learn, player } = await play();

    learn(player, 'Rocketry', ...spaceAdvances);
    finish(capital, ApolloProgramme);
    fly(player, ...needed, ...times(4, SpaceshipCasing)).launch();
    end(5);

    const loaded = reload(game, registerGameEnd),
      [person] = loaded.players.entries(),
      ship = loaded.spaceships.getActiveByPlayer(person)!;

    expect(
      loaded.extension(projectsDone).count(ApolloProgramme, person)
    ).to.equal(1);
    expect(ship.activeParts().length).to.equal(11);

    const due = flightTurns(ship) - 5;

    for (let turn = 0; turn < due; turn++) {
      expect(ship.successful()).to.equal(null);
      loaded.rules.process(End, loaded.turn);
      loaded.turn.increment();
    }

    expect(ship.successful()).to.equal(true);
  });
});

describe('a computer player’s ship', (): void => {
  it('should have what it can’t go without, then what makes it surer, then quicker', async (): Promise<void> => {
    const { fly, game, player } = await play(),
      all = partTable.map(({ item }) => item),
      ship = fly(player),
      next = (
        available: (typeof Part)[] = all,
        building: (typeof Part)[] = []
      ): typeof Part | null =>
        game.rules.process(
          ComputerSpaceshipPart,
          ship,
          available,
          building
        )[0]!;

    expect(next()).to.equal(SpaceshipDockingBay);
    expect(next(all, [SpaceshipDockingBay])).to.equal(SpaceshipEngine);
    fly(player, ...needed);
    expect(next()).to.equal(SpaceshipCasing);
    expect(next([SpaceshipThrusters, SpaceshipEngine])).to.equal(
      SpaceshipEngine
    );
    expect(next([])).to.equal(null);
  });

  it('should go once it’s sure to arrive, or while it might yet beat somebody', async (): Promise<void> => {
    const { fly, game, player, rival } = await play(),
      ship = fly(player, ...needed),
      goes = (): boolean =>
        game.rules.process(ComputerLaunch, ship)[0] as boolean;

    expect(goes()).to.equal(false);

    // Somebody's on the way, but it isn't sure they'll arrive.
    const theirs = fly(rival, ...needed, SpaceshipEngine);

    theirs.launch();
    expect(goes()).to.equal(true);

    theirs.lose();
    expect(goes()).to.equal(false);

    // Nor does one that's slower still make it worth the risk.
    fly(player, SpaceshipThrusters);

    const slower = fly(rival, ...needed);

    slower.launch();
    expect(goes()).to.equal(false);
    slower.lose();
    fly(player, ...times(4, SpaceshipCasing));
    expect(goes()).to.equal(true);

    // Nor is there any racing one that's sure to be there first, but one only as quick is no reason to stay.
    const sure = fly(rival, ...needed, ...times(4, SpaceshipCasing));

    fly(rival, SpaceshipThrusters);
    sure.launch();
    expect(goes()).to.equal(true);
    sure.lose();
    fly(
      rival,
      ...needed,
      SpaceshipEngine,
      SpaceshipThrusters,
      ...times(4, SpaceshipCasing)
    ).launch();
    expect(goes()).to.equal(false);
  });
});

describe('the Internet, for a computer player', (): void => {
  it('should be wanted for what it would bring', async (): Promise<void> => {
    const { capital, game, learn, player, rival } = await play(),
      third = new Player(game.rules),
      wanted = (): number => internetScore(capital.player(), game);

    third.setCivilization(new (rival.civilization().constructor as any)());
    game.players.register(third);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Contact(player, third, game.rules)
    );

    const before = wanted();

    expect(before).to.be.greaterThan(0);
    learn(rival, 'Astronomy', 'Banking');
    expect(wanted()).to.equal(before);
    learn(third, 'Astronomy', 'Banking');
    expect(wanted()).to.be.greaterThan(before);
    learn(player, 'Astronomy', 'Banking');
    expect(wanted()).to.equal(before);
  });
});
