import {
  Academy,
  GreatLibrary,
  GreatWall,
  Mahabodhi,
  MausoleumOfMaussollos,
  NationalPark,
  Oracle,
  Parthenon,
  Pyramids,
  StatueOfLiberty,
  TajMahal,
} from '../buildings/Buildings';
import { Grassland } from '../world/Terrains';
import { Culture, Food, Gold, Research, Trade } from '../city/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import { GreatScientistPoints } from '@civ-clone/core-great-person/Yields';
import {
  GreatProphet,
  GreatSpy,
} from '@civ-clone/core-great-person/FurtherKinds';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import {
  endGoldenAge,
  goldenAgeApplies,
  inGoldenAge,
  requirementOf,
  startGoldenAge,
  turnsLeft,
} from '@civ-clone/base-golden-age/goldenAge';
import { adoptCivics, beginAnarchy, resettle } from '../civics/lib/revolution';
import { advanceFor } from '../great-people/lib/discover';
import { knownAdvance } from '../science/advanceTable';
import { buildingsFor } from '../great-people/lib/construct';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import { greatGeneralPointsOf } from '@civ-clone/base-great-general/greatGenerals';
import { learnOfBattle } from '../great-people/lib/generals';
import { promotionEntriesOf } from '../promotions/promotionTable';
import { taughtIn } from '../promotions/Rules/trained';
import { unitTable } from '../unit/unitTable';
import Leader from '@civ-clone/core-civilization/Leader';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../world/Yields';
import { ForestPreserve, Road } from '../improvements/TileImprovements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { TileOwner, holderOf } from '@civ-clone/core-territory/TileOwner';
import { Axeman, Warrior, Workers } from '../unit/Units';
import { addLeaders } from '../civilizations/leaderTable';
import { anarchyFor } from '../civics/lib/civics';
import { cityTempers } from '../culture/CityTemper';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { cultureOf } from '../culture/lib/cityCulture';
import { expect } from 'chai';
import { foundReligion } from '../religion/lib/found';
import { greatPeoplePoints } from '../great-people/lib/points';
import {
  greatPeopleTable,
  pointsTable,
} from '../great-people/greatPeopleTable';
import { greatPeopleBorn } from '@civ-clone/core-great-person/GreatPeopleBorn';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import {
  joinedTo,
  thresholdOf,
} from '@civ-clone/core-great-person/greatPeople';
import { leftOf } from '../science/lib/progress';
import { play as playOn, withRules } from './lib/play';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { religionCalled } from '../religion/religionTable';
import { save } from '@civ-clone/core-save-game/save';
import { tradeProfit } from '../trade/lib/routes';

const play = async (...names: string[]) => {
  class Led extends Leader {}

  addLeaders([{ leader: Led as any, traits: names }]);

  const played = await playOn(1, () => new Grassland()),
    { found, game, player, turn } = played;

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
    govern: (by: Player, ...civics: string[]): void => {
      const registry = game.extension(playerCivics),
        own = registry.getByPlayer(by) ?? new PlayerCivics(by, []);

      if (!registry.includes(own)) {
        registry.register(own);
      }

      own.change(civics, 0, 0);
    },
    points: (city: City): [string, number][] =>
      greatPeoplePoints(city, game).map(([Points, amount]) => [
        Points.name,
        amount,
      ]),
    nextTurn: (...cities: City[]): void => {
      game.turn.increment();
      game.rules.process(TurnStart, player);
      turn(...cities);
    },
    /** What `unit` can do where it is, or to the tile at `to`. */
    orders: (unit: any, to = unit.tile()): { [name: string]: any } =>
      Object.fromEntries(
        unit
          .actions(to, unit.tile())
          .map((action: any) => [action.sourceClass().name, action])
      ),
    research: game.playerResearch.getByPlayer(player),
  };
};

describe('great people', (): void => {
  it('should be of every kind the tables have, each with who they are once settled', (): void => {
    expect(greatPeopleTable.map(({ kind }) => kind.name).sort()).to.eql([
      'GreatArtist',
      'GreatEngineer',
      'GreatGeneral',
      'GreatMerchant',
      'GreatProphet',
      'GreatScientist',
      'GreatSpy',
    ]);
    expect(
      greatPeopleTable.every(({ settled }) => settled !== undefined)
    ).to.equal(true);
    expect(pointsTable.every(([known]) => known !== undefined)).to.equal(true);
  });

  it('should come of specialists and wonders, sooner for some', async (): Promise<void> => {
    const { build, learn, player, points, town } = await play('Philosophical'),
      city = town(player, 1, 1),
      other = town(player, 5, 3);

    expect(points(city)).to.eql([]);
    build(city, GreatLibrary);
    // Two for the wonder and three for each of its two Scientists, twice over.
    expect(points(city)).to.eql([['GreatScientistPoints', 16]]);
    build(other, Parthenon, Pyramids);
    expect(points(city)).to.eql([['GreatScientistPoints', 20]]);
    // All that they come to together: four, two and a half times.
    expect(points(other)).to.eql([
      ['GreatArtistPoints', 5],
      ['GreatEngineerPoints', 5],
    ]);

    // Nobody works there any more, nor does the Parthenon do anything, but they still stand.
    learn(player, 'ScientificMethod');
    expect(points(city)).to.eql([['GreatScientistPoints', 4]]);
  });

  it('should be born once a city has gathered enough, each dearer than the last', async (): Promise<void> => {
    const { build, game, nextTurn, player, town } = await play(),
      city = town(player, 1, 1),
      born = (): string[] =>
        game.units
          .getByPlayer(player)
          .filter((unit) =>
            greatPeopleTable.some(({ kind }) => unit instanceof kind)
          )
          .map((unit) => unit.constructor.name);

    build(city, GreatLibrary);

    for (let turn = 0; turn < 12; turn++) {
      nextTurn(city);
    }

    expect(born()).to.eql([]);
    nextTurn(city);
    expect(born()).to.eql(['GreatScientist']);

    for (let turn = 0; turn < 24; turn++) {
      nextTurn(city);
    }

    expect(born()).lengthOf(1);
    nextTurn(city);
    expect(born()).lengthOf(2);
  });

  it('should each be dearer than the last by more, every ten of them', async (): Promise<void> => {
    const { game, player } = await play(),
      born = game.extension(greatPeopleBorn).forPlayer(player),
      price = (count: number): number => {
        while (born.count() < count) {
          born.add('GreatSpy');
        }

        return thresholdOf(player, GreatSpy, game);
      };

    expect([0, 9, 10, 20].map(price)).to.eql([100, 1000, 1200, 3300]);
  });

  it('should be counted on by nobody to fight', async (): Promise<void> => {
    const { place, player } = await play(),
      artist = place(GreatArtist as any, player, 3, 3);

    expect([
      artist.attack().value(),
      artist.defence().value(),
      artist.movement().value(),
    ]).to.eql([0, 0, 2]);
  });
});

describe('what great people do', (): void => {
  it('should find out what’s most in their line, whether or not anybody’s at it', async (): Promise<void> => {
    const { game, orders, place, player, research, town } = await play();

    town(player, 1, 1, 5);

    const unit = place(GreatScientist as any, player, 3, 3),
      advance = advanceFor(unit, game)!,
      flavor = (each: any): number =>
        (knownAdvance(each)?.entry.flavors as any)?.Science ?? 0;

    expect(
      research.available().every((each) => flavor(each) <= flavor(advance))
    ).to.equal(true);
    expect(flavor(advance)).to.be.greaterThan(0);

    research.research(research.available().find((each) => each !== advance)!);
    expect(orders(unit).DiscoverAdvance.amount()).to.equal(
      leftOf(player, advance, game)
    );
    orders(unit).DiscoverAdvance.perform();
    expect([unit.destroyed(), research.completed(advance)]).to.eql([
      true,
      true,
    ]);
    expect(research.progress().value()).to.equal(0);
  });

  it('should put what they find out with the rest of it, where there’s more to find', async (): Promise<void> => {
    const { game, learn, orders, place, player, research, town } = await play();

    town(player, 1, 1, 5);
    learn(player, 'ScientificMethod', 'Astronomy');

    const unit = place(GreatScientist as any, player, 3, 3),
      advance = advanceFor(unit, game)!,
      before = leftOf(player, advance, game);

    expect(advance.name).to.equal('Physics');
    orders(unit).DiscoverAdvance.perform();
    // 1500, and three for each of five people, of 4000: a sixth is off both, for a way to it that they know.
    expect(before).to.equal(3334);
    expect(before - leftOf(player, advance, game)).to.equal(1262);
    research.research(advance);
    expect(research.progress().value()).to.equal(1262);
  });

  it('should hurry a building, but nobody’s training', async (): Promise<void> => {
    const { game, learn, orders, place, player, town } = await play(),
      city = town(player, 1, 1, 3),
      build = game.cityBuilds.getByCity(city),
      unit = place(GreatEngineer as any, player, 1, 1);

    build.build(Warrior as any);
    expect(orders(unit).HurryBuild === undefined).to.equal(true);
    learn(player, 'Masonry');
    build.build(Pyramids as any);

    const cost = build.cost().value();

    orders(unit).HurryBuild.perform();
    expect(build.progress().value()).to.equal(Math.min(cost, 560));

    // And it keeps, if the city turns to something else for a while.
    build.build(Warrior as any);
    build.build(Pyramids as any);
    expect(build.progress().value()).to.equal(Math.min(cost, 560));
  });

  it('should trade, for the more the farther off it is', async (): Promise<void> => {
    const { at, game, orders, place, player, rival, town } = await play(),
      capital = town(player, 1, 1),
      theirs = town(rival, 5, 3, 4),
      unit = place(GreatMerchant as any, player, 4, 3),
      [treasury] = game.playerTreasuries.getByPlayer(player),
      before = treasury.value();

    expect(orders(unit, at(5, 3)).TradeMission === undefined).to.equal(true);
    game.interactions.register(new Peace(player, rival, game.rules));
    orders(unit, at(5, 3)).TradeMission.perform();
    expect(unit.destroyed()).to.equal(true);
    expect(treasury.value() - before).to.equal(
      500 + 200 * tradeProfit(theirs, capital, game)
    );
  });

  it('should trade in the city itself as well', async (): Promise<void> => {
    const { game, orders, place, player, rival, town } = await play();

    town(player, 1, 1);
    town(rival, 5, 3);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(
      orders(place(GreatMerchant as any, player, 5, 3)).TradeMission !==
        undefined
    ).to.equal(true);
  });

  it('should not be spent on what’s done by next turn without them, nor find out something else', async (): Promise<void> => {
    const { game, learn, orders, place, player, research, town } = await play(),
      city = town(player, 1, 1, 3),
      build = game.cityBuilds.getByCity(city),
      engineer = place(GreatEngineer as any, player, 1, 1),
      scientist = place(GreatScientist as any, player, 3, 3);

    learn(player, 'Masonry');
    build.build(Pyramids as any);
    build.add(new Production(build.cost().value() - 1));
    expect(orders(engineer).HurryBuild === undefined).to.equal(true);

    const { DiscoverAdvance } = orders(scientist),
      known = research.complete().length;

    research.addAdvance(DiscoverAdvance.advance());
    DiscoverAdvance.perform();
    expect([scientist.destroyed(), research.complete().length]).to.eql([
      false,
      known + 1,
    ]);
  });

  it('should make a great work, which is felt for miles', async (): Promise<void> => {
    const { at, game, orders, place, player, town } = await play(),
      city = town(player, 1, 1),
      unit = place(GreatArtist as any, player, 1, 1),
      before = cultureOf(city, game);

    game.extension(cityTempers).forCity(city).setUnrest(5);
    orders(unit).CreateGreatWork.perform();
    expect(cultureOf(city, game) - before).to.equal(4000);
    expect(game.extension(cityTempers).forCity(city).unrest()).to.equal(0);
    expect(holderOf(at(4, 2)) === player).to.equal(true);
    // The land about it has twenty turns of it, but none of what the city has.
    expect(
      [1, 2, 3].map((x) =>
        game.extension(cultureOnTiles).valueOf(at(x, 1), player)
      )
    ).to.eql([1182, 1181, 780]);
  });

  it('should settle, and be worth more than any specialist', async (): Promise<void> => {
    const { game, govern, makes, orders, place, player, town } = await play(),
      city = town(player, 1, 1),
      before = [Food, Gold, Research].map((each) => makes(city, each));

    [GreatMerchant, GreatScientist].forEach((Kind) =>
      orders(place(Kind as any, player, 1, 1)).JoinAsGreatPerson.perform()
    );
    expect(joinedTo(city, game)).to.eql({
      GreatMerchant: 1,
      GreatScientist: 1,
    });
    expect(
      [Food, Gold, Research].map(
        (each, index) => makes(city, each) - before[index]
      )
    ).to.eql([1, 6, 6]);
    govern(player, 'Representation');
    // Three more for each of them.
    expect(makes(city, Research) - before[2]).to.be.at.least(12);
  });

  it('should put up what nobody else can', async (): Promise<void> => {
    const { build, game, orders, place, player, town } = await play(),
      city = town(player, 1, 1),
      second = town(player, 5, 3),
      names = (unit: any): string[] =>
        buildingsFor(unit, game).map(({ name }) => name),
      scientist = place(GreatScientist as any, player, 1, 1),
      spy = place(GreatSpy as any, player, 1, 1);

    foundReligion(player, religionCalled('Buddhism'), game);

    const holy = [city, second].find((each) =>
        names(
          place(GreatProphet as any, player, each.tile().x(), each.tile().y())
        ).includes(Mahabodhi.name)
      )!,
      other = holy === city ? second : city,
      prophet = place(
        GreatProphet as any,
        player,
        holy.tile().x(),
        holy.tile().y()
      ),
      stray = place(
        GreatProphet as any,
        player,
        other.tile().x(),
        other.tile().y()
      );

    expect(names(prophet)).to.eql([Mahabodhi.name]);
    expect(names(stray)).to.eql([]);
    orders(prophet).ConstructBuilding.perform();
    expect(
      game.cityImprovements
        .getByCity(holy)
        .some((each) => each instanceof Mahabodhi)
    ).to.equal(true);
    expect(names(scientist)).to.eql([Academy.name]);
    orders(scientist).ConstructBuilding.perform('Academy');
    expect(scientist.destroyed()).to.equal(true);
    expect(names(place(GreatScientist as any, player, 1, 1))).to.eql([]);
    expect(names(spy)).to.eql(['ScotlandYard']);
  });
});

describe('a golden age', (): void => {
  it('should take one more great person each time, all different, from wherever they are', async (): Promise<void> => {
    const { game, orders, place, player, town } = await play();

    town(player, 1, 1);

    const first = place(GreatArtist as any, player, 3, 3);

    orders(first).StartGoldenAge.perform();
    expect([first.destroyed(), turnsLeft(player, game)]).to.eql([true, 8]);
    expect(requirementOf(player, game)).to.equal(2);

    const second = place(GreatArtist as any, player, 3, 3),
      same = place(GreatArtist as any, player, 3, 3);

    expect(orders(second).StartGoldenAge === undefined).to.equal(true);

    const far = place(GreatSpy as any, player, 6, 6),
      near = place(GreatEngineer as any, player, 4, 3);

    orders(second).StartGoldenAge.perform();
    expect([second, same, far, near].map((unit) => unit.destroyed())).to.eql([
      true,
      false,
      false,
      true,
    ]);
    expect(turnsLeft(player, game)).to.equal(16);
  });

  it('should have the land yield more, and great people come sooner', async (): Promise<void> => {
    const { build, game, makes, nextTurn, place, player, points, town } =
        await play(),
      city = town(player, 1, 1);

    place(Warrior, player, 1, 1);
    build(city, GreatLibrary);

    const before = [Production, Trade].map((each) => makes(city, each)),
      earned = points(city)[0][1],
      yielding = (Type: any): number =>
        city
          .tilesWorked()
          .entries()
          .filter((tile) =>
            city
              .tileYields(tile)
              .some((each: any) => each instanceof Type && each.value() > 0)
          ).length,
      worth = [Production, Trade].map(yielding);

    startGoldenAge(player, 'great-people', game);
    expect(goldenAgeApplies(player, game)).to.equal(false);
    game.turn.increment();
    expect(goldenAgeApplies(player, game)).to.equal(true);
    expect(worth[0]).to.be.greaterThan(0);
    expect(makes(city, Production) - before[0]).to.equal(worth[0]);
    expect(points(city)[0][1]).to.equal(earned * 2);
    // And nowhere else is it added again.
    expect(makes(city, GreatScientistPoints)).to.equal(earned * 2);
    endGoldenAge(player, game);
    expect(points(city)[0][1]).to.equal(earned);
  });

  it('should last longer with the Mausoleum, and come of the Taj Mahal without being counted', async (): Promise<void> => {
    const { build, game, player, town } = await play(),
      city = town(player, 1, 1);

    build(city, MausoleumOfMaussollos, TajMahal);
    expect(turnsLeft(player, game)).to.equal(12);
    expect(requirementOf(player, game)).to.equal(1);
  });

  it('should end Anarchy, and have none while it lasts', async (): Promise<void> => {
    const { game, learn, player, town } = await play();

    town(player, 1, 1);
    learn(player, 'Monarchy');
    beginAnarchy(player, 3, game);
    startGoldenAge(player, 'great-people', game);
    expect(anarchyFor(player, game)).to.equal(0);
    expect(adoptCivics(player, ['HereditaryRule'], game)).to.equal(true);
    expect(anarchyFor(player, game)).to.equal(0);
  });
});

describe('Great Generals', (): void => {
  it('should come of what’s learnt by fighting, more for some', async (): Promise<void> => {
    const { at, build, game, player, rival, town } = await play(
        'Imperialistic'
      ),
      city = town(player, 1, 1),
      away = at(5, 3),
      points = (against: Player, tile = away): number => {
        const before = greatGeneralPointsOf(player, game);

        learnOfBattle(player, against, 5, tile, game);

        return greatGeneralPointsOf(player, game) - before;
      };

    expect(points(rival)).to.equal(10);
    // Only on its owner's own land.
    build(city, GreatWall);
    expect(points(rival)).to.equal(10);
    points(rival, at(1, 1));
    // Twenty more is 40, and 30 of them went on the first.
    expect(greatGeneralPointsOf(player, game)).to.equal(10);
    expect(
      game.units
        .getByPlayer(player)
        .filter((unit) => unit instanceof GreatGeneral)
    ).lengthOf(1);
  });

  it('should be born in a city, each dearer than the last, and never of barbarians', async (): Promise<void> => {
    const { at, barbarians, game, player, rival, town } = await play(),
      city = town(player, 1, 1),
      generals = (): any[] =>
        game.units
          .getByPlayer(player)
          .filter((unit) => unit instanceof GreatGeneral);

    learnOfBattle(player, barbarians, 90, at(5, 3), game);
    learnOfBattle(barbarians, player, 90, at(5, 3), game);
    expect(generals()).lengthOf(0);
    learnOfBattle(player, rival, 30, at(5, 3), game);
    expect(generals().map((unit) => unit.tile() === city.tile())).to.eql([
      true,
    ]);
    learnOfBattle(player, rival, 59, at(5, 3), game);
    expect(generals()).lengthOf(1);
    learnOfBattle(player, rival, 1, at(5, 3), game);
    expect(generals()).lengthOf(2);
    // They've a count of their own.
    expect(thresholdOf(player, GreatArtist, game)).to.equal(100);
  });

  it('should come of a battle that’s fought', async (): Promise<void> => {
    const { at, attack, game, place, player, rival, town } = await play(),
      unit = place(Axeman, player, 4, 3);

    town(player, 1, 1);
    place(Warrior, rival, 5, 3);
    (game as any).rng = Object.assign(() => 0.999, game.rng);
    attack(unit, at(5, 3));
    expect(unit.destroyed()).to.equal(false);
    expect(greatGeneralPointsOf(player, game)).to.be.greaterThan(0);
  });

  it('should lead one unit, and teach whoever’s with them', async (): Promise<void> => {
    const { game, orders, place, player, xp } = await play(),
      general = place(GreatGeneral as any, player, 3, 3);

    expect(orders(general).LeadUnit === undefined).to.equal(true);
    place(Workers, player, 3, 3);
    expect(orders(general).LeadUnit === undefined).to.equal(true);

    const [weak, strong, other] = [Warrior, Axeman, Warrior].map((Type) =>
      place(Type, player, 3, 3)
    );

    strong.setDamage(50);
    expect(orders(general).LeadUnit.choices()[0] === strong).to.equal(true);
    orders(general).LeadUnit.perform();
    expect(general.destroyed()).to.equal(true);
    expect([xp(weak), xp(strong), xp(other)].sort()).to.eql([6, 7, 7]);
    expect(promotionEntriesOf(strong, game).map(({ key }) => key)).to.eql([
      'LeadByWarlord',
    ]);
    expect(strong.damage()).to.equal(50);

    // Nobody is led twice, and it's whoever is chosen.
    const next = place(GreatGeneral as any, player, 3, 3);

    expect(orders(next).LeadUnit.choices().includes(strong)).to.equal(false);
    orders(next).LeadUnit.perform(other.id());
    expect(promotionEntriesOf(other, game)).lengthOf(1);
  });

  it('should teach those trained where they settle, or found an academy', async (): Promise<void> => {
    const { game, learn, orders, place, player, town } = await play(),
      city = town(player, 1, 1),
      general = place(GreatGeneral as any, player, 1, 1),
      { entry } = unitTable.find(({ unit }) => unit === Warrior)!,
      before = taughtIn(city, entry, game);

    expect(orders(general).ConstructBuilding === undefined).to.equal(true);
    learn(player, 'MilitaryScience');
    expect(
      orders(general)
        .ConstructBuilding.choices()
        .map(({ name }: any) => name)
    ).to.eql(['MilitaryAcademy']);
    orders(general).JoinAsGreatPerson.perform();
    expect(taughtIn(city, entry, game) - before).to.equal(2);
  });
});

describe('the first to learn something', (): void => {
  it('should have a great person for it, whom nothing’s the dearer for', async (): Promise<void> => {
    const { game, learn, player, rival, town } = await play(),
      artists = (by: Player): number =>
        game.units.getByPlayer(by).filter((unit) => unit instanceof GreatArtist)
          .length;

    town(player, 1, 1);
    town(rival, 5, 3);
    learn(player, 'Music');
    learn(rival, 'Music');
    expect([artists(player), artists(rival)]).to.eql([1, 0]);
    expect(thresholdOf(player, GreatArtist, game)).to.equal(100);
  });

  it('should have another advance for it, as the Oracle’s builder does', async (): Promise<void> => {
    const { build, game, learn, rival, town } = await play(),
      theirs = game.playerResearch.getByPlayer(rival),
      known = (): number => theirs.complete().length,
      city = town(rival, 5, 3);

    learn(rival, 'Liberalism');
    expect(known()).to.equal(2);
    build(city, Oracle);
    expect(known()).to.equal(3);
  });
});

describe('specialists for nothing', (): void => {
  it('should be each city’s on the landmass of the Statue of Liberty, and by Mercantilism', async (): Promise<void> => {
    const { build, game, govern, place, player, rival, town } = await play(),
      city = town(player, 1, 1),
      other = town(player, 5, 3),
      placed = (each: City): number[] => [
        game.workedTiles.getByCity(each).length - 1,
        game.specialists.getByCity(each).length,
      ];

    place(Warrior, player, 1, 1);
    place(Warrior, player, 5, 3);
    build(city, StatueOfLiberty);
    expect([placed(city), placed(other)]).to.eql([
      [1, 1],
      [1, 1],
    ]);
    govern(player, 'Mercantilism');
    resettle(player, game);
    expect(placed(other)).to.eql([1, 2]);
    // Without the Statue, only what the civic brings.
    city.capture(rival);
    expect(placed(other)).to.eql([1, 1]);
    other.capture(rival);
    expect(game.specialists.getByCity(other)).lengthOf(0);
  });

  it('should be one for each Forest Preserve about a National Park', async (): Promise<void> => {
    const { at, build, game, player, town } = await play(),
      city = town(player, 1, 1);

    [at(2, 1), at(1, 2)].forEach((tile) =>
      game.tileImprovements.register(new ForestPreserve(tile, game.rules))
    );
    build(city, NationalPark);
    expect(game.specialists.getByCity(city)).lengthOf(2);
  });
});

describe('research', (): void => {
  it('should be kept for an advance that’s put aside', async (): Promise<void> => {
    const { research } = await play(),
      [first, second] = research.available();

    research.research(first);
    research.add(new Research(7));
    research.research(second);
    expect(research.progress().value()).to.equal(0);
    research.add(new Research(3));
    research.research(first);
    expect(research.progress().value()).to.equal(7);
    research.addAdvance(second);
    expect(research.progress().value()).to.equal(7);
    research.addAdvance(first);
    expect(research.progress().value()).to.equal(0);
  });

  it('should go on to the next with what was over', async (): Promise<void> => {
    const { research } = await play(),
      [first, second] = research.available();

    research.research(first);
    research.add(new Research(research.cost().value() + 4));
    expect(research.completed(first)).to.equal(true);
    research.research(second);
    expect(research.progress().value()).to.equal(4);
  });
});

describe('a saved game', (): void => {
  it('should keep who has settled, what’s gathered, and the golden age', async (): Promise<void> => {
    const {
        at,
        build,
        game,
        nextTurn,
        orders,
        place,
        player,
        research,
        rival,
        town,
      } = await play(),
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
      loaded = withRules(new Game()),
      [first, second] = research.available();

    build(city, GreatLibrary);
    nextTurn(city);
    orders(place(GreatSpy as any, player, 1, 1)).JoinAsGreatPerson.perform();
    orders(place(GreatArtist as any, player, 1, 1)).CreateGreatWork.perform();
    place(GreatProphet as any, player, 1, 1);
    startGoldenAge(player, 'great-people', game);
    learnOfBattle(player, rival, 37, at(5, 3), game);
    research.research(first);
    research.add(new Research(7));

    const found = research.progress().value();

    research.research(second);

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
      there = loaded.cities.filter((each) => each.name() === city.name())[0],
      researching = loaded.playerResearch.getByPlayer(again);

    researching.research(first);
    expect([
      joinedTo(there, loaded),
      inGoldenAge(again, loaded),
      researching.progress().value(),
      loaded.units
        .getByPlayer(again)
        .some((unit) => unit instanceof GreatProphet),
      cultureOf(there, loaded) >= 4000,
      greatGeneralPointsOf(again, loaded),
      thresholdOf(again, GreatGeneral, loaded),
    ]).to.eql([{ GreatSpy: 1 }, true, found, true, true, 7, 60]);
  });
});
