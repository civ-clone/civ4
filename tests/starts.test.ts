import { Chieftain, Deity } from '../difficulty/Difficulties';
import { Cottage, Town } from '../improvements/TileImprovements';
import { Desert, Grassland, Ocean } from '../world/Terrains';
import { Scout, Settlers, Warrior } from '../unit/Units';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Client from '@civ-clone/core-client/Client';
import { Contact } from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import EngineStart from '@civ-clone/core-engine/Rules/Start';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import { Gold } from '../city/Yields';
import { Hill } from '../world/TerrainFeatures';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import PillagedBy from '@civ-clone/base-unit-action-pillage/Rules/PillagedBy';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import World from '@civ-clone/core-world/World';
import { apart } from '../world/lib/apart';
import { civilizationTable } from '../civilizations/civilizationTable';
import { createRng } from '@civ-clone/core-random/Rng';
import { expect } from 'chai';
import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import PlayerCivics, { playerCivics } from '../civics/PlayerCivics';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { improvements } from '../tables/improvements';
import { knownAdvance } from '../science/advanceTable';
import { outcomeOf } from '../villages/Rules/GoodyHut/action';
import { play, withRules } from './lib/play';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { register as registerPlayer } from '../player/registerRules';
import { registerEvents } from '../player/registerEvents';
import { registerEvents as registerTurnEvents } from '@civ-clone/core-turn-based-game/registerEvents';
import { startingAdvances, startingUnits } from '../player/lib/starting';
import { startTileFor } from '../world/lib/startTiles';

const names = (types: { name: string }[]): string[] =>
  types.map(({ name }) => name);

describe('starting a game', function (): void {
  this.timeout(60000);

  /** A whole game, with `players` of them, of which one's a person, that stops once it's had `turns`. */
  const run = async (seed: number, players: number, turns: number) => {
    const game = new Game({ rng: createRng(seed) }),
      order: string[][] = [],
      failed: string[] = [],
      { error } = console,
      took = async (player: Player): Promise<void> => {
        if (game.turn.value() > turns) {
          enough();

          // Whoever's turn it is once the game has had enough of them never ends it.
          return new Promise(() => {});
        }

        (order[game.turn.value() - 1] ??= []).push(
          player.civilization().sourceClass().name
        );
      };
    let enough = (): void => {};

    class Idle extends AIClient {
      async takeTurn(): Promise<void> {
        return took(this.player());
      }
    }

    class Person extends Client {
      async takeTurn(): Promise<void> {
        return took(this.player());
      }
    }

    game.pathFinders.register(BasePathFinder);
    withRules(game);
    registerDiplomacy(game);
    registerPlayer(game);
    registerTurnEvents(game);
    registerEvents(game);

    civilizationTable.slice(0, players + 3).forEach((known): void => {
      game.civilizations.register(known.civilization);
      game.leaders.register(...known.leaders.map(({ leader }) => leader));
    });

    Object.entries({ height: 40, width: 64 }).forEach(([name, value]) =>
      game.engine.setOption(name, value)
    );

    for (let index = 0; index < players; index++) {
      const player = new Player(game.rules);

      game.players.register(player);
      game.clients.register(
        new (index === 0 ? Person : Idle)(player, game.rng)
      );
    }

    console.error = (...args: unknown[]): void => {
      failed.push(
        ...args.map((arg) => (arg instanceof Error ? arg.stack! : String(arg)))
      );
    };

    try {
      await new Promise<void>((resolve, reject): void => {
        enough = resolve;
        setTimeout(() => reject(new Error(failed[0] ?? 'It stopped.')), 50000);
        game.rules.process(EngineStart);
      });
    } finally {
      console.error = error;
    }

    return { failed, game, order };
  };

  it('should seat everybody, with what they begin with, and give them turns', async (): Promise<void> => {
    const { failed, game, order } = await run(3, 4, 5);

    expect(failed).to.eql([]);
    expect(order.slice(0, 5).map((each) => each.length)).to.eql([
      4, 4, 4, 4, 4,
    ]);
    expect(new Set(order.slice(0, 5).map((each) => each.join())).size).to.equal(
      1
    );

    const starts = game.players.entries().map((player) => {
      const units = game.units.getByPlayer(player);

      expect(names(units.map(({ constructor }) => constructor))).to.include(
        'Settlers'
      );
      expect(units.length).to.equal(2);
      expect(
        game.playerResearch.getByPlayer(player).complete().length
      ).to.be.greaterThan(1);

      return units[0].tile();
    });

    starts.forEach((tile, index): void => {
      expect(game.goodyHuts.getByTile(tile) === null).to.equal(true);
      starts
        .slice(index + 1)
        .forEach((other) =>
          expect(apart(tile, other).distance).to.be.at.least(8)
        );
    });
    expect(game.goodyHuts.entries().length).to.be.greaterThan(5);
  });

  it('should be the same again from the same seed', async (): Promise<void> => {
    const where = async (): Promise<string> => {
      const { game } = await run(8, 3, 1);

      return [
        ...game.units.entries().map((unit) => unit.tile()),
        ...game.goodyHuts.entries().map((hut) => hut.tile()),
      ]
        .map((tile) => `${tile.x()},${tile.y()}`)
        .join(' ');
    };

    expect(await where()).to.equal(await where());
  });

  it('should be with what one’s civilization knows, and more for computer players at the harder levels', async (): Promise<void> => {
    const { game, player, rival } = await play();

    game.clients.register(new Client(player));
    game.difficulty.set(Chieftain);
    // Romans know Fishing and Mining, and somebody who can't hunt has a Warrior to look round.
    expect(names(startingAdvances(player, game))).to.include.members([
      'Fishing',
      'Mining',
    ]);
    expect(names(startingUnits(player, game))).to.eql(['Settlers', 'Warrior']);

    game.difficulty.set(Deity);
    expect(names(startingAdvances(player, game)).sort()).to.eql([
      'Fishing',
      'Mining',
    ]);

    const theirs = names(startingUnits(rival, game));

    expect(names(startingAdvances(rival, game)).length).to.be.greaterThan(2);
    expect(theirs.filter((name) => name === 'Settlers')).lengthOf(2);
    expect(theirs).to.include('Workers');
  });

  it('should be with a Scout for those who hunt', async (): Promise<void> => {
    const { game, learn, player } = await play();

    game.clients.register(new Client(player));
    learn(player, 'Hunting');
    expect(names(startingUnits(player, game))).to.eql(['Settlers', 'Scout']);
  });

  it('should be on good land, away from others and off villages', async (): Promise<void> => {
    const { at, game } = await play(1, (x, y) =>
        x === 4 || y === 6 ? new Ocean() : new Grassland()
      ),
      world = at(0, 0).map() as World,
      first = startTileFor(world, [], game)!,
      second = startTileFor(world, [first], game)!;

    expect(apart(first, second).distance).to.be.greaterThan(2);
    game.goodyHuts.register(new GoodyHut(first, game.rules));
    expect(startTileFor(world, [], game) === first).to.equal(false);
    expect(startTileFor(world, world.entries(), game)).to.equal(undefined);
  });

  it('should be on poor land once there’s no good left', async (): Promise<void> => {
    const { at, game } = await play(1, (x, y) =>
        x === 4 && y === 3 ? new Grassland() : new Desert()
      ),
      world = at(0, 0).map() as World,
      first = startTileFor(world, [], game)!,
      second = startTileFor(world, [first], game);

    expect(first === at(4, 3)).to.equal(true);
    expect(second?.terrain() instanceof Desert).to.equal(true);
  });
});

describe('meeting somebody', (): void => {
  const meeting = async (...args: Parameters<typeof play>) => {
    const world = await play(...args);

    registerDiplomacy(world.game);

    return {
      ...world,
      met: (): boolean =>
        world.game.interactions
          .getByPlayers(world.player, world.rival)
          .some((each) => each instanceof Contact),
    };
  };

  it('should be by coming where they can see, and in peace', async (): Promise<void> => {
    const { game, met, place, player, rival } = await meeting();

    place(Warrior, player, 1, 3);
    place(Warrior, rival, 4, 3);
    expect(met()).to.equal(false);
    place(Warrior, rival, 2, 3);
    expect(met()).to.equal(true);
    expect(
      game.interactions
        .getByPlayers(player, rival)
        .filter((each) => each instanceof Peace && (each as Peace).active())
    ).lengthOf(1);
  });

  it('should be by seeing land of theirs, and further from a hill', async (): Promise<void> => {
    const { at, found, game, met, place, player, rival } = await meeting();

    found(rival, 5, 3);
    place(Warrior, player, 2, 3);
    expect(met()).to.equal(false);
    game.terrainFeatures.register(new Hill(at(2, 2).terrain()));

    const up = place(Warrior, player, 2, 2);

    expect(up.visibility().value()).to.equal(2);
    expect(met()).to.equal(true);
  });

  it('should be nobody’s with barbarians', async (): Promise<void> => {
    const { barbarians, game, place, player } = await meeting();

    place(Warrior, player, 1, 3);
    place(Warrior, barbarians, 2, 3);
    expect(game.interactions.entries()).lengthOf(0);
  });
});

describe('a village', (): void => {
  const village = async () => {
    const world = await play(),
      { at, game, place, player } = world,
      hut = (x: number, y: number): GoodyHut => {
        const hut = new GoodyHut(at(x, y), game.rules);

        game.goodyHuts.register(hut);

        return hut;
      },
      told: string[] = [];

    game.clients.register(new Client(player));
    game.turn.set(1);
    game.engine.on('goody-hut:action-performed', (_: unknown, action: any) =>
      told.push(outcomeOf(action)!)
    );

    return {
      ...world,
      hut,
      told,
      offers: (unit: Unit, x = 4, y = 3): string[] =>
        new GoodyHut(at(x, y), game.rules)
          .actions(unit)
          .map((action) => outcomeOf(action)!),
      perform: (unit: Unit, key: string, x = 4, y = 3): void =>
        new GoodyHut(at(x, y), game.rules)
          .actions(unit)
          .find((action) => outcomeOf(action) === key)!
          .perform(),
      gold: (): number =>
        game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
      walk: (unit: Unit, x: number, y: number): void =>
        unit
          .actions(at(x, y), unit.tile())
          .find((action) => action.sourceClass().name === 'Move')!
          .perform(),
      scout: (x = 3, y = 3): Unit => place(Scout, player, x, y),
    };
  };

  it('should be opened by whoever comes, and be gone', async (): Promise<void> => {
    const { game, hut, scout, told, walk } = await village(),
      unit = scout();

    hut(4, 3);
    walk(unit, 4, 3);
    expect(told).lengthOf(1);
    expect(game.goodyHuts.entries()).lengthOf(0);
  });

  it('should be left alone by barbarians', async (): Promise<void> => {
    const { barbarians, game, hut, place, told, walk } = await village();

    hut(4, 3);
    walk(place(Warrior, barbarians, 3, 3), 4, 3);
    expect(told).to.eql([]);
    expect(game.goodyHuts.entries()).lengthOf(1);
  });

  it('should have for a unit what it could do with', async (): Promise<void> => {
    const { found, game, offers, place, player, scout } = await village(),
      unit = scout(),
      warrior = place(Warrior, player, 3, 3);

    expect(offers(unit).sort()).to.eql([
      'HighGold',
      'LowGold',
      'Map',
      'Scout',
      'Settler',
      'Tech',
      'Worker',
    ]);

    game.turn.set(21);
    unit.setDamage(60);
    expect(offers(unit)).to.include.members([
      'Experience',
      'Healing',
      'Warrior',
    ]);

    // Nobody's ambushed who hasn't a city, or has one and it's near, or is a Scout.
    expect(offers(warrior)).not.to.include('BarbariansWeak');
    found(player, 1, 3);
    expect(offers(warrior)).not.to.include('BarbariansWeak');
    found(player, 6, 5);
    expect(offers(warrior)).to.include.members([
      'BarbariansStrong',
      'BarbariansWeak',
    ]);
    expect(offers(unit)).not.to.include('BarbariansWeak');
  });

  it('should give gold, somebody to join, a lesson, healing or an advance', async (): Promise<void> => {
    const { game, gold, perform, player, scout } = await village(),
      unit = scout(),
      before = gold(),
      known = game.playerResearch.getByPlayer(player).complete().length;

    game.turn.set(21);
    perform(unit, 'LowGold');
    expect(gold() - before).to.be.within(20, 60);

    perform(unit, 'Settler');
    expect(
      game.units
        .getByTile(unit.tile())
        .filter((each) => each instanceof Settlers)
    ).lengthOf(1);

    perform(unit, 'Experience');
    expect(experienceOf(unit, experienceDependencies(game))).to.equal(5);

    unit.setDamage(70);
    perform(unit, 'Healing');
    expect(unit.damage()).to.equal(0);

    perform(unit, 'Tech');

    const learnt = game.playerResearch.getByPlayer(player).complete();

    expect(learnt).lengthOf(known + 1);
    expect(
      knownAdvance(learnt[learnt.length - 1].constructor as any)!.entry
        .goodyTech
    ).to.equal(true);
  });

  it('should show land nobody’s seen', async (): Promise<void> => {
    const { at, game, perform, player, scout } = await village(),
      unit = scout(),
      seen = new PlayerWorld(player, at(0, 0).map() as World, game.rules);

    // All that's been seen.
    seen.register(...at(3, 3).getSurroundingArea(1).entries());
    game.playerWorlds.unregister(game.playerWorlds.getByPlayer(player));
    game.playerWorlds.register(seen);

    const before = seen.entries().length;

    perform(unit, 'Map');
    expect(seen.entries().length).to.be.greaterThan(before);
  });

  it('should have no fewer than so many come out to fight', async (): Promise<void> => {
    const { at, barbarians, found, game, perform, place, player } =
        await village(),
      warrior = place(Warrior, player, 4, 3);

    found(player, 1, 1);
    // The first place any would come out to.
    found(player, 4, 2);
    (game as any).rng = Object.assign(() => 0.99, game.rng);
    perform(warrior, 'BarbariansStrong');

    // None of them in the city.
    expect(game.units.getByTile(at(4, 2))).lengthOf(0);

    const raiders = game.units.getByPlayer(barbarians);

    expect(raiders).lengthOf(2);
    raiders.forEach((raider) =>
      expect(apart(raider.tile(), at(4, 3)).across).to.equal(1)
    );
  });
});

describe('a Cottage', (): void => {
  const farmed = async () => {
    const world = await play(),
      { at, found, game, player } = world,
      city = found(player, 2, 3),
      tile = at(3, 3);

    game.workedTiles.unregister(...game.workedTiles.getByCity(city));
    new Cottage(tile, game.rules);

    return {
      ...world,
      tile,
      work: (): void => {
        game.workedTiles.register(new WorkedTile(tile, city));
      },
      pass: (turns: number): void => {
        for (let turn = 0; turn < turns; turn++) {
          game.rules.process(End, game.turn);
        }
      },
      there: (on: Tile = tile): string[] =>
        names(
          game.tileImprovements
            .getByTile(on)
            .map(({ constructor }) => constructor)
            .filter(({ name }) => name !== 'Road')
        ),
    };
  };

  it('should grow while it’s worked, a step at a time', async (): Promise<void> => {
    const { pass, there, work } = await farmed();

    pass(20);
    expect(there()).to.eql(['Cottage']);
    work();
    pass(9);
    expect(there()).to.eql(['Cottage']);
    pass(1);
    expect(there()).to.eql(['Hamlet']);
    pass(19);
    expect(there()).to.eql(['Hamlet']);
    pass(1);
    expect(there()).to.eql(['Village']);
    pass(40);
    expect(there()).to.eql(['Town']);
    pass(100);
    expect(there()).to.eql(['Town']);
  });

  it('should grow twice as fast where everybody’s free', async (): Promise<void> => {
    const { game, pass, player, there, work } = await farmed(),
      civics = new PlayerCivics(player, []);

    game.extension(playerCivics).register(civics);
    civics.change(['Emancipation'], 0, 0);
    work();
    pass(4);
    expect(there()).to.eql(['Cottage']);
    pass(1);
    expect(there()).to.eql(['Hamlet']);
  });

  it('should give gold to whoever pillages it, if it isn’t theirs', async (): Promise<void> => {
    const { game, place, player, rival, tile } = await farmed(),
      most = improvements.find(({ key }) => key === 'Town')!.pillageGold!,
      gold = (of: Player): number =>
        game.playerTreasuries.getByPlayerAndType(of, Gold).value(),
      pillage = (by: Player, what: TileImprovement): number => {
        const before = gold(by);

        game.rules.process(PillagedBy, place(Warrior, by, 3, 3), tile, what);

        return gold(by) - before;
      },
      town = new Town(tile, game.rules);

    (game as any).rng = Object.assign(() => 0.999, game.rng);
    expect(holderOf(tile) === player).to.equal(true);
    expect(pillage(rival, town)).to.equal(2 * (most - 1));
    expect(pillage(player, town)).to.equal(0);
  });
});
