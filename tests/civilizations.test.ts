import '../index';
import * as Civilizations from '../civilizations/Civilizations';
import * as Leaders from '../civilizations/Leaders';
import {
  Archer,
  Axeman,
  Maceman,
  Rifleman,
  Settlers,
  Warrior,
  Workers,
} from '../unit/Units';
import { Deity } from '../difficulty/Difficulties';
import {
  addCivilizations,
  civilizationOf,
  civilizationTable,
} from '../civilizations/civilizationTable';
import { addLeaders, leaderTable } from '../civilizations/leaderTable';
import City from '@civ-clone/core-city/City';
import { Culture, Trade } from '../city/Yields';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Client from '@civ-clone/core-client/Client';
import { Coast, Grassland } from '../world/Terrains';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Granary, Monument } from '../buildings/Buildings';
import { Colossus, GreatLibrary } from '../buildings/Wonders';
import Leader from '@civ-clone/core-civilization/Leader';
import LevelThreshold from '@civ-clone/base-unit-experience/Rules/LevelThreshold';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Unit from '@civ-clone/core-unit/Unit';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { getRules as spawn } from '../player/Rules/Player/spawn';
import { healthOf } from '../health/lib/health';
import { leaders } from '../tables/leaders';
import { moodOf } from '../happiness/lib/mood';
import { percentOf, productionModifiers } from '../city/lib/modifiers';
import { play as playOn } from './lib/play';
import { promotionEntriesOf } from '../promotions/promotionTable';
import { register } from '../civilizations/registerRules';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { traits } from '../tables/traits';

/** A game whose first player is led by somebody with only `names`. */
const play = async (...names: string[]) => {
  class Led extends Leader {}

  addLeaders([{ leader: Led as any, traits: names }]);

  const played = await playOn(1, (x) =>
      x > 6 ? new Coast() : new Grassland()
    ),
    { game, player } = played;

  player.civilization().setLeader(new (Led as any)());
  game.clients.register(new Client(player));

  return {
    ...played,
    faster: (city: City, Item: unknown): number =>
      percentOf(productionModifiers(city, Item as any, game)) - 100,
    knows: (unit: Unit): string[] =>
      promotionEntriesOf(unit, game).map(({ key }) => key),
    of: (causes: [number, string][], ...sources: string[]): number =>
      causes
        .filter(([, source]) => sources.includes(source))
        .reduce((total, [amount]) => total + amount, 0),
  };
};

describe('civilizations', (): void => {
  it('should be all 34, each with its own leaders', (): void => {
    const all = Object.values(Civilizations);

    expect(civilizationTable.length).to.equal(34);
    expect(new Set(civilizationTable.map((each) => each.civilization))).to.eql(
      new Set(all)
    );
    expect(leaderTable.length).to.equal(52);
    expect(new Set(leaderTable.map(({ leader }) => leader))).to.eql(
      new Set(Object.values(Leaders))
    );
    civilizationTable.forEach(({ civilization, entry, leaders: theirs }) => {
      expect(theirs.length, entry.key).to.equal(
        Object.keys(entry.leaders).length
      );
      theirs.forEach(({ leader }) =>
        expect(
          (leader as any).civilization() === civilization,
          leader.name
        ).to.equal(true)
      );
    });
    leaderTable.forEach(({ traits: theirs }) =>
      expect(theirs.length).to.equal(2)
    );
  });

  it('should be there to choose from', (): void => {
    const game = new Game();

    register(game);
    expect(game.civilizations.entries().length).to.equal(34);
    expect(game.leaders.entries().length).to.equal(52);
  });

  it('should know what they know from the start, and the difficulty’s', async (): Promise<void> => {
    const { at, game, player, rival } = await play(),
      known = (by: Player): string[] =>
        game.playerResearch
          .getByPlayer(by)
          .complete()
          .map(({ constructor }) => constructor.name)
          .sort();

    // A person has nothing more, however hard the game.
    game.rules.register(...spawn(game));
    game.difficulty.set(Deity);
    game.rules.process(Spawn, player, at(1, 1));
    expect(known(player)).to.eql(['Fishing', 'Mining']);
    game.rules.process(Spawn, rival, at(5, 5));
    expect(known(rival)).to.eql([
      'Agriculture',
      'Archery',
      'Hunting',
      'Mysticism',
      'TheWheel',
    ]);
  });

  it('should have what the rules are told of one from elsewhere', async (): Promise<void> => {
    class Elsewhere extends Civilization {}

    const { game } = await play(),
      player = new Player(game.rules);

    player.setCivilization(new Elsewhere());
    expect(civilizationOf(player)).to.equal(null);
    addCivilizations([[Elsewhere, { freeTechs: { Mining: 1 } }]]);
    expect(civilizationOf(player)!.freeTechs).to.eql({ Mining: 1 });
  });
});

describe('leaders', (): void => {
  it('should build some things sooner', async (): Promise<void> => {
    const { faster, found, player } = await play('Expansive', 'Industrious'),
      city = found(player, 2, 2);

    expect(
      [Granary, Workers, GreatLibrary, Settlers, Monument].map((Item) =>
        faster(city, Item)
      )
    ).to.eql([100, 25, 50, 0, 0]);
  });

  it('should have healthier and happier cities', async (): Promise<void> => {
    const { found, game, of, player } = await play('Expansive', 'Charismatic'),
      city = found(player, 2, 2);

    expect(of(healthOf(city, game) as any, 'Expansive')).to.equal(2);
    expect(of(moodOf(city, game), 'Charismatic', 'Monument')).to.equal(1);
    new (Monument as any)(city, game.rules);
    expect(of(moodOf(city, game), 'Charismatic', 'Monument')).to.equal(2);
  });

  it('should have culture from a Creative one, and more from good land from a Financial one', async (): Promise<void> => {
    const { at, found, game, makes, player } = await play(
        'Creative',
        'Financial'
      ),
      city = found(player, 2, 2),
      made = (yields: Yield[]): number => reduceYield(yields, Trade),
      [poor, rich] = [at(3, 3), at(7, 3)].map((tile) =>
        made(tile.yields(player))
      );

    expect([poor, rich]).to.eql([0, 3]);
    // And as much from its Palace.
    expect(makes(city, Culture)).to.equal(2 + 2);
    // Once for the land, with what a city there adds to it and without.
    expect(made(city.tileYields(at(7, 3)))).to.equal(3);
    new (Colossus as any)(city, game.rules);
    expect(made(city.tileYields(at(7, 3)))).to.equal(4);

    game.rules.register(
      new CivilDisorder('test:disorder', new Effect((): boolean => true))
    );
    expect(makes(city, Culture)).to.equal(0);
    // And nobody else does.
    expect(made(at(7, 3).yields(null))).to.equal(2);
    expect(game.cities.length).to.equal(1);
  });

  it('should teach their soldiers', async (): Promise<void> => {
    const { knows, place, player, rival } = await play(
      'Aggressive',
      'Protective'
    );

    expect(knows(place(Axeman, player, 2, 2))).to.eql(['CombatI']);
    expect(knows(place(Archer, player, 2, 2)).sort()).to.eql([
      'CityGarrisonI',
      'DrillI',
    ]);
    expect(knows(place(Workers, player, 2, 2))).to.eql([]);
    expect(knows(place(Axeman, rival, 3, 3))).to.eql([]);
  });

  it('should have nothing more to teach those who upgrade', async (): Promise<void> => {
    const { game, knows, place, player } = await play(
        'Protective',
        'Aggressive'
      ),
      unit = place(Rifleman, player, 2, 2);

    game.unitImprovements.unregister(...game.unitImprovements.getByUnit(unit));
    expect(knows(unit)).to.eql([]);
    game.rules.process(Upgraded, unit, Maceman);
    expect(knows(unit)).to.eql([]);
  });

  it('should be as good at it as the original’s', (): void => {
    const traitsFor = (leader: unknown): string[] =>
      leaderTable
        .find((known) => known.leader === leader)!
        .traits.slice()
        .sort();

    expect(traitsFor(Leaders.MahatmaGandhi)).to.eql([
      'Philosophical',
      'Spiritual',
    ]);
    expect(traitsFor(Leaders.WinstonChurchill)).to.eql([
      'Charismatic',
      'Protective',
    ]);
  });

  it('should have units that learn sooner under a Charismatic one', async (): Promise<void> => {
    const { game, place, player, rival } = await play('Charismatic'),
      needs = (unit: Unit): number[] =>
        [1, 2, 3, 4, 5].map(
          (level) => game.rules.process(LevelThreshold, unit, level)[0]!
        );

    expect(needs(place(Warrior, player, 2, 2))).to.eql([2, 4, 8, 13, 20]);
    expect(needs(place(Warrior, rival, 3, 3))).to.eql([2, 5, 10, 17, 26]);
  });

  it('should each have traits the table has', (): void => {
    const keys = traits.map(({ key }) => key);

    leaders.forEach((entry) =>
      expect(keys).to.include.members(Object.keys(entry.traits ?? {}))
    );
  });
});
