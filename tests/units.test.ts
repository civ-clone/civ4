import '../index';
import * as Promotions from '../promotions/Promotions';
import * as Units from '../unit/Units';
import {
  CombatIPromotion,
  CoverPromotion,
  FlankingIPromotion,
  MarchPromotion,
  MedicIPromotion,
  MoralePromotion,
} from '../promotions/Promotions';
import { Grassland, Ocean } from '../world/Terrains';
import { Forest, Hill, River } from '../world/TerrainFeatures';
import { battleExperience } from '../promotions/Rules/experience';
import { defenceModifiers, modified, totalOf } from '../unit/lib/modifiers';
import {
  experienceDependencies,
  experienceOf,
  gainExperience,
  levelsOwed,
} from '@civ-clone/base-unit-experience/experience';
import { fight, termsOf } from '../unit/lib/battle';
import {
  promotionEntriesOf,
  promotionTable,
} from '../promotions/promotionTable';
import { unitEntry, unitTable } from '../unit/unitTable';
import Action from '@civ-clone/core-unit/Action';
import { Attack as AttackAction } from '@civ-clone/library-unit/Actions';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { Fort } from '../improvements/TileImprovements';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { collateralDamage, strikeAround } from '../unit/lib/strikeAround';
import { createRng } from '@civ-clone/core-random/Rng';
import { expect } from 'chai';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { healRate } from '../unit/Rules/Unit/healing';
import { promote, promotionChoices } from '@civ-clone/base-unit-action-promote';
import { register as registerPromotions } from '../promotions/registerRules';
import { register as registerUnits } from '../unit/registerRules';
import { register as registerWorld } from '../world/registerRules';
import { strength } from '@civ-clone/core-unit/strength';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { units } from '../tables/units';
import { winsOverBarbarians } from '../unit/lib/winsOverBarbarians';
import { firstStrikes, withdrawal } from '../unit/lib/battle';

const {
  Archer,
  Axeman,
  BallistaElephant,
  Catapult,

  Chariot,
  Destroyer,
  Galley,
  HorseArcher,
  MachineGun,
  Pikeman,
  Spearman,
  Swordman,
  Tank,
  Warrior,
  Wolf,
  Workers,
} = Units as unknown as { [name: string]: typeof Unit };

// Grassland, with the sea down its last column.
const play = async (seed = 1) => {
  class Plain extends Generator {
    constructor() {
      super(7, 9);
    }

    generate(): Promise<Terrain[]> {
      return Promise.resolve(
        Array(63)
          .fill(0)
          .map((_, index) => (index % 9 === 8 ? new Ocean() : new Grassland()))
      );
    }
  }

  const game = new Game({ rng: createRng(seed) });

  registerPromotions(game);
  registerUnits(game);
  registerWorld(game);

  const world = new World(new Plain(), new Game().rules, game.landMasses);

  await world.build();

  const [player, rival, barbarians] = [0, 1, 2].map((index) => {
    const player = new Player(game.rules);

    if (index === 2) {
      player.setCivilization(new Barbarian());
    }

    game.players.register(player);
    game.playerResearch.register(
      new PlayerResearch(player, game.advances, game.rules)
    );

    return player;
  });

  return {
    game,
    player,
    rival,
    barbarians,
    at: (x: number, y: number): Tile => world.get(x, y),
    place: (UnitType: typeof Unit, by: Player, x: number, y: number): Unit =>
      new (UnitType as unknown as new (...args: unknown[]) => Unit)(
        null,
        by,
        world.get(x, y),
        game.rules,
        game.transports
      ),
    promote: (unit: Unit, ...types: (typeof Promotion)[]): void =>
      types.forEach((type) =>
        grantPromotion(unit, type, 'choice', {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        })
      ),
    attack: (unit: Unit, to: Tile): void =>
      new AttackAction(
        unit.tile(),
        to,
        unit,
        game.rules,
        game.units,
        game.rng
      ).perform(),
    xp: (unit: Unit): number =>
      experienceOf(unit, experienceDependencies(game)),
  };
};

describe('units', (): void => {
  it('should have a class for every unit there is, but for those whose own rules are still to come', (): void => {
    const waiting = units.filter(
      ({ key }) => !unitTable.some(({ entry }) => entry.key === key)
    );

    expect(
      waiting.every(
        ({ key }) =>
          /Executive\d*$|Missionary$/.test(key) || key.startsWith('Great')
      ),
      waiting.map(({ key }) => key).join()
    ).to.equal(true);
    expect(unitTable).lengthOf(units.length - waiting.length);
    expect(new Set(unitTable.map(({ unit }) => unit)).size).to.equal(
      unitTable.length
    );
    // None that nothing says anything of.
    expect(Object.keys(Units)).lengthOf(unitTable.length);
  });

  it('should have one strength, to attack and to defend at', async (): Promise<void> => {
    const { place, player } = await play(),
      stats = (UnitType: typeof Unit): number[] => {
        const unit = place(UnitType, player, 2, 2);

        return [
          unit.attack().value(),
          unit.defence().value(),
          unit.movement().value(),
          unit.visibility().value(),
          unit.hitPoints()[1],
        ];
      };

    expect(stats(Axeman)).to.eql([5, 5, 1, 1, 100]);
    expect(stats(HorseArcher)).to.eql([6, 6, 2, 1, 100]);
    expect(stats(Workers)).to.eql([0, 0, 2, 1, 100]);
    // It only defends.
    expect(stats(MachineGun)).to.eql([0, 18, 1, 1, 100]);
  });
});

describe('strength', (): void => {
  it('should count everything that helps or hinders for the defender, added together', async (): Promise<void> => {
    const { at, game, place, player, promote, rival } = await play(),
      archer = place(Archer, rival, 3, 2),
      axeman = place(Axeman, player, 2, 2),
      names = (): { [name: string]: number } =>
        Object.fromEntries(defenceModifiers(archer, axeman, game));

    expect(names()).to.eql({});

    game.terrainFeatures.register(
      new Hill(at(3, 2).terrain()),
      new Forest(at(3, 2).terrain())
    );

    // A hill's 25% and an Archer's own on one.
    const bonus = totalOf(defenceModifiers(archer, axeman, game));

    expect(bonus).to.equal(50 + 25 + 25);

    const [attack, defence] = strength(axeman, archer, game.rules);

    expect([attack.value(), defence.value()]).to.eql([5, 6]);

    // What an attacker is good at takes from the other, but its own strength is its own.
    promote(axeman, CombatIPromotion, CoverPromotion);
    expect(totalOf(defenceModifiers(archer, axeman, game))).to.equal(75);
    expect(strength(axeman, archer, game.rules)[0].value()).to.equal(5.5);

    // Hurt, each fights at what's left of it.
    axeman.setDamage(50);
    archer.setDamage(20);
    expect(
      strength(axeman, archer, game.rules).map((side) => side.value())
    ).to.eql([2.75, 3 * 1.75 * 0.8]);
  });

  it('should divide by what takes from it, so that there is always some left', (): void => {
    expect(modified(10, 50)).to.equal(15);
    expect(modified(10, -100)).to.equal(5);
    expect(modified(10, -300)).to.equal(2.5);
  });

  it('should have units good against some of the others', async (): Promise<void> => {
    const { game, place, player, rival } = await play(),
      total = (Defender: typeof Unit, Attacker: typeof Unit): number =>
        totalOf(
          defenceModifiers(
            place(Defender, rival, 3, 2),
            place(Attacker, player, 2, 2),
            game
          )
        );

    expect(total(Spearman, HorseArcher)).to.equal(100);
    expect(total(HorseArcher, Spearman)).to.equal(-100);
    // Both are: an Axeman is good against Melee, and both are that.
    expect(total(Axeman, Axeman)).to.equal(0);
    // A Chariot only when it's the one that attacks.
    expect(total(Axeman, Chariot)).to.equal(-100);
    expect(total(Chariot, Axeman)).to.equal(0);
  });

  it('should be harder to attack over a river, or out of a ship', async (): Promise<void> => {
    const { game, place, player, promote, rival } = await play(),
      defender = place(Axeman, rival, 7, 2),
      marine = place(Axeman, player, 8, 2),
      total = (): number => totalOf(defenceModifiers(defender, marine, game));

    expect(total()).to.equal(50);
    promote(marine, Promotions.AmphibiousPromotion);
    expect(total()).to.equal(0);
  });

  it('should dig in by five in a hundred each turn it does nothing, up to five', async (): Promise<void> => {
    const { at, game, place, player } = await play(),
      unit = place(Axeman, player, 2, 2),
      dugIn = (): number => totalOf(defenceModifiers(unit, null, game)),
      pass = (): void => {
        game.turn.increment();
      };

    expect(dugIn()).to.equal(0);
    pass();
    expect(dugIn()).to.equal(5);
    Array(6).fill(0).forEach(pass);
    expect(dugIn()).to.equal(25);

    // Told to, it's no worse for it.
    game.rules.process(Moved, unit, new Action(at(2, 2), at(2, 2), unit));
    expect(dugIn()).to.equal(25);

    game.rules.process(Moved, unit, new Action(at(2, 2), at(3, 2), unit));
    expect(dugIn()).to.equal(0);
    pass();
    // It moved the turn before, so this is the first it has done nothing in.
    expect(dugIn()).to.equal(0);
    pass();
    expect(dugIn()).to.equal(5);

    unit.destroy();
    expect(
      game.strategyNotes.entries().filter((note) => /still/.test(note.key()))
    ).to.eql([]);
  });
});

describe('battles', (): void => {
  it('should be fought a round at a time by the odds of the two strengths', (): void => {
    const side = (strength: number) => ({
        strength,
        firepower: strength,
        hitPoints: 100,
        firstStrikes: 0,
      }),
      terms = termsOf(side(6), side(4));

    // 20 × (4 + 5) / (6 + 5), and the other way about.
    expect(terms).to.eql({
      defenderOdds: 400,
      attackerDamage: 16,
      defenderDamage: 24,
    });

    const random = createRng(1);
    let won = 0;

    for (let battle = 0; battle < 4000; battle++) {
      const { ended } = fight(side(6), side(4), random);

      won += ended === 'attacker' ? 1 : 0;
    }

    // Five wins of a round before seven losses, each three times in five.
    expect(won / 4000).within(0.87, 0.93);
  });

  it('should have whoever strikes first lose nothing in those rounds', (): void => {
    const side = (firstStrikes: number) => ({
        strength: 5,
        firepower: 5,
        hitPoints: 100,
        firstStrikes,
      }),
      lostWith = (strikes: number): number => {
        const random = createRng(3);
        let lost = 0;

        for (let battle = 0; battle < 2000; battle++) {
          lost +=
            fight(side(strikes), side(0), random).ended === 'defender' ? 1 : 0;
        }

        return lost / 2000;
      };

    expect(lostWith(0)).within(0.45, 0.55);
    expect(lostWith(3)).below(lostWith(0) - 0.15);
  });

  it('should have an attacker get away, or go no further than it can hurt', async (): Promise<void> => {
    const { at, attack, game, place, player, promote, rival, xp } = await play(
      4
    );
    let away = 0,
      lost = 0;

    for (let battle = 0; battle < 200; battle++) {
      const rider = place(HorseArcher, player, 2, 2),
        spearman = place(Spearman, rival, 3, 2);

      promote(rider, FlankingIPromotion);
      expect(withdrawal(rider, game)).to.equal(20 + 10);
      attack(rider, at(3, 2));

      if (rider.destroyed()) {
        lost++;
      } else if (!spearman.destroyed()) {
        away++;
        expect(xp(rider)).to.equal(1);
        expect(rider.tile()).to.equal(at(2, 2));
        expect(rider.moves().value()).to.equal(1);
      }

      [rider, spearman].forEach((unit) => unit.destroy());
    }

    expect(away / (away + lost)).within(0.2, 0.4);

    // A Catapult stops when its target is down to a quarter.
    const catapult = place(Catapult, player, 2, 2),
      target = place(Warrior, rival, 3, 2);

    catapult.moves().set(1);
    attack(catapult, at(3, 2));
    expect([target.destroyed(), target.damage()]).to.eql([
      false,
      unitEntry(catapult)!.combatLimit,
    ]);
    expect(xp(catapult)).to.equal(1);
  });

  it('should have the one who’d do best against this attacker defend', async (): Promise<void> => {
    const { at, attack, place, player, rival } = await play(),
      axeman = place(Axeman, rival, 3, 2),
      spearman = place(Spearman, rival, 3, 2),
      rider = place(HorseArcher, player, 2, 2);

    attack(rider, at(3, 2));
    expect(axeman.damage()).to.equal(0);
    expect(
      spearman.damage() > 0 || rider.damage() > 0 || rider.destroyed()
    ).to.equal(true);
  });

  it('should have shells hurt the others there, but only so much, and the strongest least', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play(),
      catapult = place(Catapult, player, 2, 2),
      others = Array(8)
        .fill(0)
        .map(() => place(Axeman, rival, 3, 2));

    expect(collateralDamage(catapult, place(Warrior, rival, 5, 5), game)).above(
      collateralDamage(catapult, others[0], game)
    );

    attack(catapult, at(3, 2));
    // One that defended, and six more.
    expect(others.filter((unit) => unit.damage() > 0)).lengthOf.within(6, 7);

    others[7].setDamage(80);
    expect(collateralDamage(catapult, others[7], game)).to.equal(80);
  });

  it('should have horsemen ride down the guns of those they beat', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play();
    let struck = 0;

    for (let battle = 0; battle < 40; battle++) {
      const rider = place(HorseArcher, player, 2, 2),
        guard = place(Swordman, rival, 3, 2),
        gun = place(Catapult, rival, 3, 2);

      guard.setDamage(10);
      attack(rider, at(3, 2));
      struck += gun.damage() > 0 ? 1 : 0;
      [rider, guard, gun].forEach((unit) => unit.destroy());
    }

    expect(struck).above(5);

    // Not in a city.
    game.cities.register(new City(rival, at(3, 2), 'City', game.rules));

    for (let battle = 0; battle < 20; battle++) {
      const rider = place(HorseArcher, player, 2, 2),
        guard = place(Swordman, rival, 3, 2),
        gun = place(Catapult, rival, 3, 2);

      attack(rider, at(3, 2));
      expect(gun.damage()).to.equal(0);
      [rider, guard, gun].forEach((unit) => unit.destroy());
    }
  });

  it('should let a player win the first few battles with barbarians', async (): Promise<void> => {
    const { at, attack, barbarians, game, place, player } = await play();

    game.clients.register(new Client(player));

    const free = 2;
    let won = 0;

    for (let battle = 0; battle < 30; battle++) {
      const warrior = place(Warrior, player, 2, 2),
        barbarian = place(Axeman, barbarians, 3, 2);

      if (winsOverBarbarians(player, game) >= free) {
        break;
      }

      attack(warrior, at(3, 2));
      won += barbarian.destroyed() ? 1 : 0;
      [warrior, barbarian].forEach((unit) => unit.destroy());
    }

    expect(winsOverBarbarians(player, game)).to.equal(won);
    expect(won).above(1);
  });

  it('should let them off lightly when they’re attacked too', async (): Promise<void> => {
    let won = 0;

    for (let seed = 1; seed <= 20; seed++) {
      const { at, attack, barbarians, game, place, player } = await play(seed);

      game.clients.register(new Client(player));

      const warrior = place(Warrior, player, 3, 2);

      attack(place(Axeman, barbarians, 2, 2), at(3, 2));
      won += warrior.destroyed() ? 0 : 1;
    }

    // Without it, an Axeman beats a Warrior nearly every time.
    expect(won).above(12);
  });
});

describe('who defends', (): void => {
  it('should be a ship, not who it carries, and the one with the least aboard', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play(),
      destroyer = place(Destroyer, player, 8, 1),
      full = place(Galley, rival, 8, 2) as unknown as NavalTransport,
      empty = place(Galley, rival, 8, 2),
      tank = place(Tank, rival, 8, 2);

    full.stow(tank, tank.tile());
    attack(destroyer, at(8, 2));
    expect([tank.damage(), full.damage(), empty.destroyed()]).to.eql([
      0,
      0,
      true,
    ]);

    // Shells fall on none of those aboard either.
    const gun = place(Catapult, player, 7, 2);

    place(Galley, rival, 8, 2);
    attack(gun, at(8, 2));
    expect(tank.damage()).to.equal(0);

    attack(place(Destroyer, player, 8, 1), at(8, 2));
    attack(place(Destroyer, player, 8, 1), at(8, 2));
    expect([(full as Unit).destroyed(), tank.destroyed()]).to.eql([true, true]);
    expect(
      game.units.getByTile(at(8, 2)).filter((unit) => unit.player() === rival)
    ).to.eql([]);
  });

  it('should be someone the attacker can still hurt, if there is', async (): Promise<void> => {
    const { at, attack, place, player, rival } = await play(),
      tank = place(Tank, rival, 3, 2),
      warrior = place(Warrior, rival, 3, 2),
      catapult = place(Catapult, player, 2, 2);

    // As far as a Catapult can hurt anybody.
    tank.setDamage(unitEntry(catapult)!.combatLimit!);
    attack(catapult, at(3, 2));
    expect(warrior.damage()).to.equal(unitEntry(catapult)!.combatLimit);
  });

  it('should be who the attacker goes for, but not in a city', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play(),
      hurt = (): string[] => {
        const ballista = place(BallistaElephant, player, 2, 2),
          units = [HorseArcher, Pikeman].map((type) =>
            place(type, rival, 3, 2)
          );

        attack(ballista, at(3, 2));

        const met = units
          .filter((unit) => unit.damage() > 0 || unit.destroyed())
          .map(({ constructor }) => constructor.name);

        [ballista, ...units].forEach((unit) => unit.destroy());

        return met;
      },
      times = (): string[] => [...new Set(Array(10).fill(0).flatMap(hurt))];

    expect(times()).to.eql(['HorseArcher']);
    game.cities.register(new City(rival, at(3, 2), 'City', game.rules));
    expect(times()).to.eql(['Pikeman']);
  });

  it('should be those ashore in a city, and never a ship in port', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play();

    game.cities.register(new City(rival, at(3, 2), 'City', game.rules));

    const ship = place(Destroyer, rival, 3, 2),
      warrior = place(Warrior, rival, 3, 2);

    attack(place(Tank, player, 2, 2), at(3, 2));
    expect([ship.damage(), warrior.destroyed()]).to.eql([0, true]);
  });

  it('should be an enemy, not somebody at peace with the attacker', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play(),
      friend = new Player(game.rules);

    game.players.register(friend);
    game.interactions.register(new Peace(player, friend, game.rules));

    const tank = place(Tank, friend, 3, 2),
      warrior = place(Warrior, rival, 3, 2);

    attack(place(Swordman, player, 2, 2), at(3, 2));
    expect(tank.damage()).to.equal(0);
    expect(warrior.destroyed() || warrior.damage() > 0).to.equal(true);
  });

  it('should have no luck against barbarians with no strength to fight them', async (): Promise<void> => {
    for (let seed = 1; seed <= 10; seed++) {
      const { at, attack, barbarians, game, place, player } = await play(seed),
        workers = place(Workers, player, 3, 2);

      game.clients.register(new Client(player));
      attack(place(Axeman, barbarians, 2, 2), at(3, 2));
      expect(workers.destroyed()).to.equal(true);
    }
  });

  it('should be over at once between two that can’t fight', async (): Promise<void> => {
    const { at, attack, place, player, rival } = await play(),
      worker = place(Workers, player, 2, 2);

    place(Workers, rival, 3, 2);
    attack(worker, at(3, 2));
    expect(worker.destroyed()).to.equal(true);
  });
});

describe('forts', (): void => {
  it('should be as good as a city to whoever they’re for', async (): Promise<void> => {
    const { at, game, place, player, rival } = await play(),
      archer = place(Archer, player, 3, 2),
      swordman = place(Swordman, rival, 2, 2),
      names = (): { [name: string]: number } =>
        Object.fromEntries(defenceModifiers(archer, swordman, game));

    game.tileImprovements.register(new Fort(at(3, 2), game.rules));
    // An Archer's 50% in a city, and a Swordsman's 10% against one.
    expect(names()).to.eql({ Built: 25, City: 50, CityAttack: -10 });
    expect(healRate(archer, game)).to.equal(20);

    // On a rival's land it's theirs.
    const city = new City(rival, at(5, 2), 'City', game.rules);

    game.cities.register(city);
    game.extension(tileOwners).claim(at(3, 2), city);
    expect(names()).to.eql({});
  });
});

describe('strikes around', (): void => {
  it('should hit enemies only', async (): Promise<void> => {
    const { at, attack, game, place, player, rival } = await play(),
      friend = new Player(game.rules),
      target = place(Axeman, rival, 3, 2),
      others = [place(Warrior, player, 3, 2), place(Warrior, friend, 3, 2)];

    game.players.register(friend);
    game.interactions.register(new Peace(player, friend, game.rules));
    strikeAround(
      place(Catapult, player, 2, 2),
      target,
      {
        attackerLost: 0,
        defenderLost: 0,
        attackerDamage: 20,
        defenderDamage: 20,
        defenderOdds: 500,
        ended: 'defender',
      },
      () => 0.5,
      game
    );
    expect(others.map((unit) => unit.damage())).to.eql([0, 0]);
  });

  it('should have horsemen finish off a gun that’s nearly gone', async (): Promise<void> => {
    const { place, player, rival, game } = await play(),
      gun = place(Catapult, rival, 3, 2);

    gun.setDamage(95);
    strikeAround(
      place(HorseArcher, player, 2, 2),
      place(Swordman, rival, 3, 2),
      {
        attackerLost: 0,
        defenderLost: 100,
        attackerDamage: 20,
        defenderDamage: 20,
        defenderOdds: 100,
        ended: 'attacker',
      },
      () => 0.99,
      game
    );
    expect(gun.destroyed()).to.equal(true);
  });
});

describe('what an attack is up against', (): void => {
  it('should be the level a player is at, with beasts and barbarians', async (): Promise<void> => {
    const { barbarians, game, place, player } = await play(),
      warrior = place(Warrior, player, 2, 2),
      axeman = place(Axeman, barbarians, 3, 2),
      level = (defender: Unit, attacker: Unit): number =>
        totalOf(
          defenceModifiers(defender, attacker, game).filter(
            ([name]) => name === 'Level'
          )
        );

    game.clients.register(new Client(player));
    // They're the weaker for it, whichever of them attacks.
    expect(level(axeman, warrior)).below(0);
    expect(level(warrior, axeman)).to.equal(-level(axeman, warrior));
  });

  it('should be a river, for all but those used to one, and what’s good against cities', async (): Promise<void> => {
    const { at, game, place, player, promote, rival } = await play(),
      defender = place(Warrior, rival, 3, 2),
      axeman = place(Axeman, player, 2, 2),
      names = (): { [name: string]: number } =>
        Object.fromEntries(
          defenceModifiers(defender, axeman, game).filter(([name]) =>
            /River|City/.test(name)
          )
        );

    game.terrainFeatures.register(new River(at(2, 2).terrain(), ['e']));
    expect(names()).to.eql({ River: 25 });
    promote(axeman, Promotions.AmphibiousPromotion);
    expect(names()).to.eql({});

    game.cities.register(new City(rival, at(3, 2), 'City', game.rules));
    promote(axeman, Promotions.CityRaiderIPromotion);
    expect(names()).to.eql({ City: 25, CityAttack: -20 });
  });

  it('should be nobody who strikes first, for those nobody does against', async (): Promise<void> => {
    const { game, place, player, rival } = await play(),
      archer = place(Archer, player, 2, 2),
      rider = place(HorseArcher, rival, 3, 2);

    expect(firstStrikes(archer, rider, game)).to.eql([0, 0]);
    expect(firstStrikes(archer, place(Axeman, rival, 3, 2), game)).to.eql([
      1, 0,
    ]);
  });

  it('should leave no way back to a ship', async (): Promise<void> => {
    const { game, place, player } = await play();

    expect(withdrawal(place(HorseArcher, player, 2, 2), game)).to.equal(20);
    expect(withdrawal(place(HorseArcher, player, 8, 2), game)).to.equal(0);
  });
});

describe('experience', (): void => {
  it('should be more the stronger who was beaten, and from one to ten', async (): Promise<void> => {
    const { place, player } = await play(),
      axeman = place(Axeman, player, 2, 2);

    // 4 for whoever attacks it, and 2 for whoever it attacks.
    expect(battleExperience(axeman, false, 5, 5)).to.equal(4);
    expect(battleExperience(axeman, true, 5, 5)).to.equal(2);
    expect(battleExperience(axeman, false, 7.5, 5)).to.equal(6);
    expect(battleExperience(axeman, false, 1, 20)).to.equal(1);
    expect(battleExperience(axeman, false, 50, 5)).to.equal(10);
  });

  it('should bring a promotion at 2, 5, 10 and 17, of those that follow from what the unit has', async (): Promise<void> => {
    const { game, place, player, promote } = await play(),
      unit = place(Axeman, player, 2, 2),
      dependencies = experienceDependencies(game),
      owed = (): number => levelsOwed(unit, dependencies),
      offered = (): string[] =>
        promotionChoices(unit, game).map(({ name }) =>
          name.replace('Promotion', '')
        );

    gainExperience(unit, 1, 'battle', dependencies);
    expect(owed()).to.equal(0);
    [1, 3, 5, 7].forEach((amount, index) => {
      gainExperience(unit, amount, 'battle', dependencies);
      expect(owed()).to.equal(index + 1);
    });

    expect(offered()).to.eql(['CombatI', 'WoodsmanI', 'CityRaiderI']);

    promote(unit, CombatIPromotion);
    expect(offered()).to.include('CombatII').and.not.to.include('CombatI');
    // Once their advance is known.
    expect(offered()).to.include('Cover').and.not.to.include('Pinch');
  });

  it('should be little from beasts, and not much more from barbarians', async (): Promise<void> => {
    const { at, attack, barbarians, game, place, player, xp } = await play(),
      dependencies = experienceDependencies(game),
      beats = (Loser: typeof Unit, before: number): number => {
        for (;;) {
          const unit = place(Axeman, player, 2, 2),
            other = place(Loser, barbarians, 3, 2);

          other.setDamage(60);
          gainExperience(unit, before, 'battle', dependencies);
          attack(unit, at(3, 2));

          const gained = xp(unit) - before,
            won = !unit.destroyed();

          [unit, other].forEach((unit) => unit.destroy());

          if (won) {
            return gained;
          }
        }
      };

    expect(beats(Wolf, 0)).to.equal(1);
    expect(beats(Wolf, 5)).to.equal(0);
    expect(beats(Warrior, 9)).to.equal(1);
    expect(beats(Warrior, 10)).to.equal(0);
  });
});

describe('promotions', (): void => {
  it('should be all of them, and offered only to those they’re for', async (): Promise<void> => {
    const { game, place, player } = await play();

    expect(promotionTable).lengthOf(54);
    expect(Object.keys(Promotions)).lengthOf(54);

    promotionTable.forEach(({ advance }) => {
      if (advance) {
        game.playerResearch.getByPlayer(player).addAdvance(advance);
      }
    });

    const choices = (UnitType: typeof Unit): (typeof Promotion)[] =>
      promotionChoices(place(UnitType, player, 2, 2), game);

    expect(choices(Workers)).to.eql([]);
    expect(choices(Catapult)).to.include(Promotions.BarrageIPromotion);
    expect(choices(Axeman)).not.to.include(Promotions.BarrageIPromotion);
    // Only those that are any use to it.
    [
      Promotions.CityRaiderIPromotion,
      Promotions.BarrageIPromotion,
      Promotions.AmphibiousPromotion,
    ].forEach((promotion) => {
      expect(choices(MachineGun)).not.to.include(promotion);
    });
    expect(choices(Destroyer)).not.to.include(Promotions.BarrageIPromotion);
    expect(
      unitTable
        .filter(({ unit }) =>
          choices(unit).includes(Promotions.InterceptionIPromotion)
        )
        .map(({ entry }) => entry.key)
    ).to.eql(['AntiTank', 'SAMInfantry', 'MobileSAM', 'MechanizedInfantry']);
    // Only a Great General brings it.
    expect(choices(Axeman)).not.to.include(Promotions.LeadByWarlordPromotion);
  });

  it('should half mend whoever takes one', async (): Promise<void> => {
    const { game, place, player } = await play(),
      unit = place(Axeman, player, 2, 2);

    unit.setDamage(61);
    gainExperience(unit, 2, 'battle', experienceDependencies(game));
    promote(unit, CombatIPromotion, game);
    expect(unit.damage()).to.equal(31);
  });

  it('should be had from the start by units that have them', async (): Promise<void> => {
    const { game, place, player } = await play(),
      had = (key: string): string[] =>
        promotionEntriesOf(
          place(
            unitTable.find(({ entry }) => entry.key === key)!.unit,
            player,
            2,
            2
          ),
          game
        ).map((entry) => entry.key);

    expect(had('GallicWarrior')).to.eql(['GuerillaI']);
    expect(had('Swordsman')).to.eql([]);
  });

  it('should have a unit go further, and heal more', async (): Promise<void> => {
    const { at, game, place, player, promote, rival } = await play(),
      unit = place(Axeman, player, 2, 2),
      rest = (): void => {
        game.turn.increment();
        game.rules.process(TurnStart, player);
      };

    promote(unit, MoralePromotion);
    expect(unit.movement().value()).to.equal(2);

    // Nobody's land, a rival's, its own, and its own city.
    expect(healRate(unit, game)).to.equal(10);

    const theirs = new City(rival, at(6, 6), 'City', game.rules),
      ours = new City(player, at(4, 2), 'City', game.rules),
      owners = game.extension(tileOwners);

    game.cities.register(theirs, ours);
    owners.claim(at(2, 2), theirs);
    expect(healRate(unit, game)).to.equal(5);
    owners.release(at(2, 2));
    owners.claim(at(2, 2), ours);
    expect(healRate(unit, game)).to.equal(15);
    expect(healRate(place(Axeman, player, 4, 2), game)).to.equal(20);

    // The best medic counts, and no other.
    const medic = place(Axeman, player, 2, 2);

    promote(medic, MedicIPromotion);
    promote(place(Axeman, player, 2, 2), MedicIPromotion);
    expect(healRate(unit, game)).to.equal(25);

    // One beside counts once it's learned to.
    const beside = place(Axeman, player, 2, 3);

    promote(beside, MedicIPromotion, Promotions.MedicIIPromotion);
    expect(healRate(unit, game)).to.equal(25);
    game.units
      .getByTile(at(2, 2))
      .filter((other) => other !== unit)
      .forEach((other) => other.destroy());
    expect(healRate(unit, game)).to.equal(15 + 10);

    unit.setDamage(60);
    rest();
    expect(unit.damage()).to.equal(35);

    const moves = (): void => {
      game.rules.process(Moved, unit, new Action(at(2, 2), at(2, 3), unit));
    };

    moves();
    rest();
    expect(unit.damage()).to.equal(35);

    promote(unit, MarchPromotion);
    moves();
    rest();
    expect(unit.damage()).to.equal(10);
  });
});
