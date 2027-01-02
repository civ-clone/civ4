import WorkedTile from '@civ-clone/core-city/WorkedTile';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import { Uranium } from '../resources/Resources';
import { Farm } from '../improvements/TileImprovements';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import UnitsWanted from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import { setRemembered } from '@civ-clone/base-attitude';
import {
  ManhattanProject,
  StrategicDefenceInitiative,
} from '../projects/Projects';
import { Nuclear, TacticalNuclear, Warrior, Workers } from '../unit/Units';
import {
  blastTiles,
  chanceOfStopping,
  mayStrike,
  strikeTargets,
} from '../nuclear/lib/weapons';
import { harmAt, targetFor } from '../computer-player/lib/nuclear';
import { BombShelters, NuclearPlant } from '../buildings/Buildings';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import { Fallout } from '../world/TerrainFeatures';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import { NuclearWeapons } from '../computer-player/Strategies/NuclearWeapons';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { explode } from '../nuclear/lib/explode';
import { play as playOn } from './lib/play';
import { register as registerComputerPlayer } from '../computer-player/registerRules';
import { projectsDone } from '../projects/ProjectRegistry';
import { warWeariness } from '../war-weariness/WarWeariness';

const play = async () => {
  const world = await playOn(1, undefined, { columns: 13, rows: 9 }),
    { at, game, player, rival, found, place } = world,
    told: string[] = [],
    home = found(player, 1, 4),
    city = found(rival, 7, 4);

  for (let person = 0; person < 9; person++) {
    game.cityGrowth.getByCity(city).grow();
  }

  // They've met, and there's no peace between them.
  game.interactions.register(new Contact(player, rival, game.rules));
  [
    'unit:nuclear-stopped',
    'unit:nuclear-detonation',
    'city:nuclear-meltdown',
  ].forEach((event) => game.engine.on(event as any, () => told.push(event)));

  return {
    ...world,
    city,
    home,
    told,
    learnAll: (by: Player): void =>
      game.advances
        .entries()
        .forEach((advance) =>
          game.playerResearch.getByPlayer(by).addAdvance(advance as any)
        ),
    /** Puts `Feature` under `of`, which holds its tile. */
    lay: (Feature: any, of: City): void => {
      game.extension(tileOwners).claim(of.tile(), of);
      game.terrainFeatures.register(new Feature(of.tile().terrain()));
      game.turn.increment();
    },
    size: (of: City): number => game.cityGrowth.getByCity(of).size(),
    done: (by: Player, Type: any): void =>
      game.extension(projectsDone).register(new Type(by)),
    /** Every throw gives `value`, or the last of `more` once they've each been thrown. */
    luck: (value: number, ...more: number[]): void => {
      const values = [value, ...more];

      (game as any).rng = Object.assign(
        () => (values.length > 1 ? values.shift()! : values[0]),
        game.rng
      );
    },
    send: (unit: Unit, to: Tile): boolean => {
      const action = unit
        .actions(to)
        .find((each) => each instanceof NuclearAttack);

      action?.perform();

      return action !== undefined;
    },
    missile: (x = 1, y = 4): Unit =>
      place(TacticalNuclear as any, player, x, y),
    rocket: (): Unit => place(Nuclear as any, player, 1, 4),
    isPoisoned: (tile: Tile): boolean =>
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => feature instanceof Fallout),
    at,
  };
};

describe('nuclear weapons', (): void => {
  it('should wait for the Manhattan Project, and then be for everybody', async (): Promise<void> => {
    const { builds, city, done, game, home, lay, learnAll, player, rival } =
        await play(),
      waiting = ['Nuclear', 'TacticalNuclear', 'BombShelters'];

    [player, rival].forEach(learnAll);

    expect(builds(home)).to.include('ManhattanProject');
    expect(builds(home)).not.to.include('StrategicDefenceInitiative');
    waiting.forEach((name) => expect(builds(city)).not.to.include(name));

    done(player, ManhattanProject);

    expect(builds(home)).not.to.include('ManhattanProject');
    expect(builds(city)).to.include('StrategicDefenceInitiative');
    expect(builds(city)).to.include('BombShelters');

    // They take uranium, which only one of them has.
    lay(Uranium, city);
    expect(builds(city)).to.include.members(['Nuclear', 'TacticalNuclear']);
    expect(builds(home)).not.to.include('Nuclear');
  });

  it('should go off some way away, as far as they go, and only among enemies', async (): Promise<void> => {
    const {
        at,
        barbarians,
        game,
        missile,
        place,
        player,
        rival,
        rocket,
        world,
      } = await play(),
      tactical = missile(4, 4),
      far = rocket(),
      may = (unit: Unit, x: number, y: number): boolean =>
        mayStrike(unit, at(x, y), game);

    expect(blastTiles(at(7, 4), 1)).to.have.length(9);
    expect(blastTiles(at(7, 4), 2)).to.have.length(25);
    expect(blastTiles(at(7, 4), 0)).to.eql([at(7, 4)]);

    // The city is three away. Next to it is as good a place, and next to the missile isn't.
    expect(may(tactical, 7, 4)).to.equal(true);
    expect(may(tactical, 8, 4)).to.equal(true);
    expect(may(tactical, 5, 4)).to.equal(false);
    expect(may(far, 7, 4)).to.equal(true);

    // Nobody's there.
    expect(may(far, 11, 0)).to.equal(false);

    const near = place(Warrior as any, barbarians, 11, 0);

    expect(may(far, 11, 0)).to.equal(true);
    expect(may(tactical, 11, 0)).to.equal(false);
    near.destroy();

    // Its own people may be caught in it, but nobody it's at peace with.
    place(Warrior as any, player, 6, 4);
    expect(may(far, 7, 4)).to.equal(true);

    // Not those who can't fight, either.
    const friend = place(Workers as any, rival, 11, 0);

    game.interactions.register(new Peace(player, rival, game.rules));
    place(Warrior as any, barbarians, 11, 1);
    expect(may(far, 11, 0)).to.equal(false);
    friend.destroy();
    expect(may(far, 11, 0)).to.equal(true);
    game.units.getByTile(at(11, 1)).forEach((unit) => unit.destroy());
    expect(may(far, 11, 0)).to.equal(false);
    expect(world.entries()).to.have.length(117);
  });

  it('should go by what its player knows', async (): Promise<void> => {
    const { at, barbarians, game, place, player, rival, rocket, world } =
        await play(),
      far = rocket(),
      known = game.playerWorlds.getByPlayer(player),
      reached = (): string[] =>
        strikeTargets(far, game)
          .map((tile) => `${tile.x()},${tile.y()}`)
          .sort();

    // All about the city, and everything else of theirs.
    expect(reached()).to.include.members(['7,4', '6,3', '8,5']);
    expect(reached()).not.to.include('1,4');
    expect(reached().every((each) => each !== '11,0')).to.equal(true);

    game.interactions.register(new Peace(player, rival, game.rules));
    expect(reached()).to.eql([]);

    // Somebody at peace out where it has never been isn't given away.
    place(Warrior as any, barbarians, 10, 0);
    place(Workers as any, rival, 11, 1);
    expect(mayStrike(far, at(10, 0), game)).to.equal(false);
    game.playerWorlds.unregister(known);

    const less = new PlayerWorld(player, world, game.rules);

    less.register(...world.entries().filter((tile) => tile !== at(11, 1)));
    game.playerWorlds.register(less);
    expect(mayStrike(far, at(10, 0), game)).to.equal(true);
  });

  it('should be for nobody it has never met', async (): Promise<void> => {
    const { at, game, player, rival, rocket } = await play(),
      far = rocket();

    expect(mayStrike(far, at(7, 4), game)).to.equal(true);
    game.interactions.unregister(
      ...game.interactions.getByPlayers(player, rival)
    );
    expect(mayStrike(far, at(7, 4), game)).to.equal(false);
    expect(strikeTargets(far, game)).to.eql([]);
  });

  it('should spoil the land, and wear down whoever is there', async (): Promise<void> => {
    const {
        at,
        city,
        game,
        isPoisoned,
        luck,
        place,
        rival,
        rocket,
        send,
        size,
      } = await play(),
      guard = place(Warrior as any, rival, 7, 4),
      weapon = rocket();

    luck(0);
    expect(send(weapon, at(7, 4))).to.equal(true);
    expect(weapon.destroyed()).to.equal(true);
    // 30 of each 100 at the least, of both.
    expect(guard.damage()).to.equal(30);
    expect(size(city)).to.equal(7);
    expect(isPoisoned(at(6, 4))).to.equal(true);
    expect(isPoisoned(at(7, 4))).to.equal(false);
    expect(isPoisoned(at(4, 4))).to.equal(false);

    luck(0.999);
    explode(at(7, 4), 1, null, game);
    expect(guard.destroyed()).to.equal(true);
    expect(isPoisoned(at(8, 3))).to.equal(true);
  });

  it('should have whoever worked the land it spoils look for better', async (): Promise<void> => {
    const { at, game, home, luck } = await play(),
      worked = (): boolean => game.workedTiles.tileIsWorked(at(2, 4));

    game.extension(tileOwners).claim(at(2, 4), home);
    game.extension(tileOwners).claim(at(1, 3), home);
    game.workedTiles
      .getByCity(home)
      .filter((each) => each.tile() !== home.tile())
      .forEach((each) => game.workedTiles.unregister(each));
    game.workedTiles.register(new WorkedTile(at(2, 4), home));
    expect(worked()).to.equal(true);

    luck(0);
    explode(at(3, 4), 1, null, game);
    expect(worked()).to.equal(false);
    // Its one citizen's, and the city's own.
    expect(game.workedTiles.getByCity(home)).to.have.length(2);
  });

  it('should do half as much to a city with Bomb Shelters, and never take its last', async (): Promise<void> => {
    const { at, city, game, luck, place, rival, size } = await play(),
      guard = place(Warrior as any, rival, 7, 4),
      shelters = new BombShelters(city, game.rules);

    game.cityImprovements.register(shelters as any);
    luck(0);
    explode(at(7, 4), 1, null, game);
    expect(guard.damage()).to.equal(15);
    expect(size(city)).to.equal(9);
    // They come through it themselves.
    expect(
      game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof BombShelters)
    ).to.equal(true);

    luck(0.999);

    for (let count = 0; count < 20; count++) {
      explode(at(7, 4), 1, null, game);
    }

    // Two of them are as safe as they can be.
    expect(size(city)).to.equal(2);

    shelters.destroy();
    explode(at(7, 4), 1, null, game);
    explode(at(7, 4), 1, null, game);
    expect(size(city)).to.equal(1);
    expect(city.destroyed()).to.equal(false);
  });

  it('should be stopped by whoever has the defence for it, a tactical one half as often', async (): Promise<void> => {
    const {
        at,
        done,
        game,
        isPoisoned,
        luck,
        missile,
        player,
        rival,
        rocket,
        send,
        told,
      } = await play(),
      far = rocket(),
      near = missile(4, 4);

    expect(chanceOfStopping(far, [rival], game)).to.equal(0);
    done(player, StrategicDefenceInitiative);
    expect(chanceOfStopping(far, [rival], game)).to.equal(0);
    done(rival, StrategicDefenceInitiative);
    expect(chanceOfStopping(far, [rival], game)).to.equal(75);
    expect(chanceOfStopping(near, [rival], game)).to.equal(37);

    luck(0.7);
    send(far, at(7, 4));
    expect(told).to.eql(['unit:nuclear-stopped']);
    expect(far.destroyed()).to.equal(true);
    expect(isPoisoned(at(6, 4))).to.equal(false);

    send(near, at(7, 4));
    expect(told).to.eql(['unit:nuclear-stopped', 'unit:nuclear-detonation']);
  });

  it('should tire its own people four times as much as those it hits', async (): Promise<void> => {
    const { at, game, luck, player, rival, rocket, send } = await play(),
      weariness = (by: Player, of: Player): number =>
        game.extension(warWeariness).between(by, of).points();

    luck(0.9);
    send(rocket(), at(7, 4));
    expect(weariness(rival, player)).to.equal(300);
    expect(weariness(player, rival)).to.equal(1200);
  });

  it('should be how a Nuclear Plant may end, if hardly ever', async (): Promise<void> => {
    const { city, game, luck, rival, size, told } = await play(),
      hasPlant = (): boolean =>
        game.cityImprovements
          .getByCity(city)
          .some((building) => building instanceof NuclearPlant),
      begin = (): void =>
        (game.rules.get(TurnStart) as any)
          .filter(
            (rule: any) =>
              rule.id() === 'civ4-nuclear:player/turn-start/meltdown'
          )
          .forEach((rule: any) => rule.process(rival));

    game.cityImprovements.register(new NuclearPlant(city, game.rules) as any);
    luck(0.001);
    begin();
    expect([hasPlant(), told.length]).to.eql([true, 0]);

    // Nothing else there is lost.
    luck(0.0004, 0.9);
    begin();
    expect(hasPlant()).to.equal(false);
    expect(told).to.eql(['city:nuclear-meltdown']);
    expect(size(city)).to.equal(4);
  });

  it('should be sent by a computer player where they do the most harm', async (): Promise<void> => {
    const { at, game, home, missile, place, player, luck } = await play(),
      near = missile(4, 4),
      order = (unit: Unit): boolean => {
        const strategy = new NuclearWeapons(game),
          action = new PlayerAction(player, unit);

        return strategy.handles(action) && strategy.attempt(action);
      };

    luck(0.5);
    expect(harmAt(at(7, 4), 1, player, game)).to.be.at.least(100);
    // Its own there count against it.
    const before = harmAt(at(7, 4), 1, player, game);

    place(Warrior as any, player, 6, 4);
    expect(harmAt(at(7, 4), 1, player, game)).to.equal(before - 15);

    // And more so its own land.
    const edge = at(10, 1),
      spoilt = harmAt(edge, 1, player, game);

    game.extension(tileOwners).claim(edge, home);
    game.tileImprovements.register(new Farm(edge, game.rules) as any);
    expect(harmAt(edge, 1, player, game)).to.equal(spoilt - 20);

    expect(targetFor(near, game)).not.to.equal(null);
    expect(order(near)).to.equal(true);
    expect(near.destroyed()).to.equal(true);

    // With nothing in reach, it's kept.
    const kept = missile(1, 4);

    expect(targetFor(kept, game)).to.equal(null);
    order(kept);
    expect(kept.destroyed()).to.equal(false);

    // Nobody decides for a person.
    const mine = missile(4, 4);

    game.clients.register(new Client(player));
    expect(order(mine)).to.equal(false);
    expect(mine.destroyed()).to.equal(false);
  });

  it('should be for the largest cities of whoever a leader can’t abide, where they go anywhere', async (): Promise<void> => {
    const { at, found, game, luck, player, rival, rocket } = await play(),
      far = rocket(),
      small = found(rival, 7, 7);

    luck(0.5);
    expect(targetFor(far, game)).to.equal(null);

    setRemembered(game, player, rival, 'DeclaredWar', 50);
    expect(targetFor(far, game)).to.equal(at(7, 4));
    expect(mayStrike(far, small.tile(), game)).to.equal(true);
  });

  it('should be made in peace, up to so many, and what lets everybody have them hardly ever', async (): Promise<void> => {
    const { done, game, home, lay, learnAll, luck, player, rival, rocket } =
        await play(),
      offers = [{ unit: Nuclear, cost: 500 }],
      wanted = (): any[] =>
        (game.rules.get(UnitsWanted) as any[])
          .filter((rule) => rule.id().endsWith('/nuclear-weapons'))
          .filter((rule) => rule.validate(home, offers))
          .map((rule) => rule.process(home, offers))
          .filter((want) => want !== null),
      worth = (item: unknown): number =>
        (game.rules.get(BuildPriority) as any[])
          .filter((rule) =>
            rule.validate(game.cityBuilds.getByCity(home), item)
          )
          .map((rule) =>
            rule.process(game.cityBuilds.getByCity(home), item)
          )[0];

    registerComputerPlayer(game);
    luck(0);
    // They're at war.
    expect(wanted()).to.eql([]);

    game.interactions.register(new Peace(player, rival, game.rules));
    game.turn.increment();
    expect(wanted().map(({ have, wanted }) => [have, wanted])).to.eql([[0, 3]]);
    // What's being made counts.
    learnAll(player);
    done(rival, ManhattanProject);
    lay(Uranium, home);
    game.cityBuilds.getByCity(home).build(Nuclear as any);
    expect(wanted().map(({ have }) => have)).to.eql([1]);
    game.cityBuilds.getByCity(home).build(Workers as any);
    rocket();
    expect(wanted().map(({ have, wanted }) => [have, wanted])).to.eql([[1, 3]]);
    expect(worth(ManhattanProject)).to.be.above(0);
    expect(worth(StrategicDefenceInitiative)).to.be.above(0);

    // Less likely, the more there are.
    luck(0, 0.7);
    expect(wanted()).to.eql([]);

    luck(0.5);
    expect(wanted()).to.eql([]);
    expect(worth(ManhattanProject)).to.be.below(0);
    expect(worth(StrategicDefenceInitiative)).to.be.above(0);
  });
});
