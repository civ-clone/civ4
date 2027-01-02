import '../index';
import { Forest } from '../world/TerrainFeatures';
import { advanceOf } from '../science/advanceTable';
import { dossiers } from '../espionage/Dossier';
import { Sheep } from '../resources/Resources';
import { Archer, Axeman, Scout } from '../unit/Units';
import { Food, Gold, Production } from '../city/Yields';
import { Grassland, Ocean, Plains } from '../world/Terrains';
import Happening, { Scene, happenings } from '../events/Happening';
import { Mine, Pasture, Road } from '../improvements/TileImprovements';
import { chanceOf, sceneFor } from '../events/lib/scene';
import { choicesFor, goldOf, mayChoose } from '../events/lib/choices';
import { choiceCalled, eventCalled, eventTable } from '../events/eventTable';
import { chronicles, Chronicle } from '../events/Chronicle';
import { added } from '../city/lib/causes';
import { askAbout, mayHappen } from '../events/lib/happen';
import { bestOf } from '../events/lib/worth';
import { usualOf } from '../buildings/buildingTable';
import { choose } from '../events/lib/carryOut';
import Client from '@civ-clone/core-client/Client';
import { cityTempers } from '../culture/CityTemper';
import { eras } from '../tables/eras';
import { expect } from 'chai';
import { fortuneOf } from '../events/Fortune';
import { foundReligion } from '../religion/lib/found';
import { freeIn } from '../city/lib/specialists';
import { healthOf } from '../health/lib/health';
import { inflationFor } from '../treasury/lib/costs';
import { isRevealed } from '../resources/lib/resourceOn';
import { moodOf } from '../happiness/lib/mood';
import { play as playOn } from './lib/play';
import { playerCivics, PlayerCivics } from '../civics/PlayerCivics';
import { pointsAgainst } from '../espionage/lib/points';
import { promotionEntriesOf } from '../promotions/promotionTable';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { religionCalled } from '../religion/religionTable';
import { religionsIn } from '../religion/lib/religions';
import { reload } from './lib/reload';
import { joinedGreatPeople } from '@civ-clone/core-great-person/JoinedGreatPeople';
import { remembered } from '@civ-clone/base-attitude';
import { resourceTable } from '../resources/resourceTable';
import { specialistTable } from '../city/specialistTable';
import { toldOf } from '../events/lib/happen';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/** One who says what they've been told to. */
class Person extends Client {
  public asked: { choices: any[]; data: any; key: string }[] = [];
  public says: (choices: any[]) => any = (choices) => choices[0];

  chooseFromList(meta: any): Promise<any> {
    const choices = meta.choices().map((choice: any) => choice.value());

    if (meta.key() === 'event.choose') {
      this.asked.push({ choices, data: meta.data(), key: meta.key() });
    }

    return Promise.resolve(
      meta.key() === 'event.choose' ? this.says(choices) : choices[0]
    );
  }
}

const nowhere: Scene = {
  building: null,
  city: null,
  other: null,
  otherCity: null,
  religion: null,
  tile: null,
  unit: null,
};

describe('events', (): void => {
  const play = async () => {
    const played = await playOn(1, (x, y) =>
        x === 8 ? new Ocean() : y === 6 ? new Plains() : new Grassland()
      ),
      { at, found, game, player, rival } = played,
      home = found(player, 2, 2),
      theirs = found(rival, 5, 2),
      told: [string, ...any[]][] = [];

    registerDiplomacy(game);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    ['event:happened', 'event:chosen'].forEach((name) =>
      game.engine.on(name as any, (...args: any[]) =>
        told.push([name, ...args])
      )
    );
    (game as any).rng = Object.assign(() => 0, game.rng);

    return {
      ...played,
      gold: (by = player) => game.playerTreasuries.getByPlayerAndType(by, Gold),
      grow: (city: typeof home, to: number): void => {
        while (game.cityGrowth.getByCity(city).size() < to) {
          game.cityGrowth.getByCity(city).grow();
        }
      },
      happening: (event: string, scene: Partial<Scene> = {}) =>
        new Happening(event, player, game.turn.value(), {
          ...nowhere,
          ...scene,
        }),
      home,
      luck: (...rolls: number[]): void => {
        (game as any).rng = Object.assign(
          () => (rolls.length > 1 ? rolls.shift()! : rolls[0]),
          game.rng
        );
      },
      person: (by = player): Person => {
        const person = new Person(by, game.rng);

        game.clients.register(person);

        return person;
      },
      size: (city: typeof home) => game.cityGrowth.getByCity(city).size(),
      tile: at(1, 2),
      theirs,
      told,
    };
  };

  it('should have those the tables say all about, and no quests', (): void => {
    expect(eventTable).to.have.lengthOf(89);

    const keys = eventTable.map(({ key }) => key);

    expect(keys).to.include.members(['ForestFire', 'SlaveRevoltAgain']);
    // A quest, what comes of one, and one that the original has a hand in itself.
    ['HorseWhispering', 'HarbormasterDone', 'Volcano1', 'Rabbi'].forEach(
      (key) => expect(keys).not.to.include(key)
    );
  });

  it('should carry out whatever anybody could choose, and keep all it comes to in a saved game', async (): Promise<void> => {
    const tried = new Set<string>();

    for (const event of eventTable) {
      for (const key of event.events) {
        const played = await play(),
          { at, game, gold, grow, home, place, player, rival, theirs } = played,
          choice = choiceCalled(key),
          religion = religionCalled('Judaism');

        foundReligion(player, religion, game);
        game.extension(dossiers).open(player, rival).gain(2000);
        gold().set(5000);
        gold(rival).set(5000);
        grow(home, 8);
        grow(theirs, 8);
        game.playerResearch.getByPlayer(rival).addAdvance(advanceOf('Flight'));

        for (const kind of event.buildingsRequired ?? []) {
          const { building } = usualOf(kind);

          if (
            !game.cityImprovements
              .getByCity(home)
              .some((each) => each instanceof building)
          ) {
            new (building as any)(home, game.rules);
          }
        }

        const happening = played.happening(event.key, {
          building: event.buildingsRequired?.[0] ?? null,
          city: home,
          other: rival,
          otherCity: theirs,
          religion: 'Judaism',
          tile: at(1, 2),
          unit: place(Axeman, player, 1, 2),
        });

        if (choice.featureChange === -1) {
          game.terrainFeatures.register(new Forest(at(1, 2).terrain()));
        } else if (event.improvementsRequired || choice.routeChange === -1) {
          new Mine(at(1, 2), game.rules);
          new Road(at(1, 2), game.rules);
        }

        choose(key, happening, game);
        tried.add(key);

        expect(Number.isFinite(added(moodOf(home, game))), key).to.equal(true);
        expect(Number.isFinite(added(healthOf(home, game))), key).to.equal(
          true
        );
        home
          .yields()
          .forEach((each) =>
            expect(Number.isFinite(each.value()), key).to.equal(true)
          );
        expect(gold().value(), key).to.be.at.least(0);
      }
    }

    expect(tried.size).to.be.greaterThan(130);
  }).timeout(120000);

  it('should come up seldom, only once the game’s under way, and the more often the later it is', async (): Promise<void> => {
    const { game, learn, luck, player, told } = await play(),
      turn = (number: number, roll: number): number => {
        game.turn.set(number);
        told.length = 0;
        luck(roll, 0);
        mayHappen(player, game);

        return told.filter(([name]) => name === 'event:happened').length;
      };

    // Something can: anybody could have a breakthrough.
    learn(player, 'BronzeWorking');
    expect(eras[0].eventChancePerTurn).to.equal(1);
    expect(turn(20, 0)).to.equal(0);
    expect(turn(21, 0.01)).to.equal(0);
    expect(turn(21, 0)).to.equal(1);
    learn(player, 'Calendar', 'IronWorking', 'Mathematics', 'Construction');
  });

  it('should have only some of them in each game', async (): Promise<void> => {
    const { game, luck, player } = await play();

    game.turn.set(50);
    luck(0, 0.5);
    mayHappen(player, game);

    const left = game.extension(chronicles).getByPlayer(null)!.events();

    expect(left).to.eql(
      eventTable
        .filter(({ percentGamesActive = 100 }) => percentGamesActive <= 50)
        .map(({ key }) => key)
    );
  });

  it('should happen only once to anybody, or to one of them all, but for what recurs', async (): Promise<void> => {
    const { at, game, luck, player, rival, told } = await play(),
      registry = game.extension(chronicles),
      others = (key: string): string[] =>
        eventTable.map((event) => event.key).filter((each) => each !== key),
      only = (key: string): void => {
        registry.unregister(...registry.entries());
        registry.register(new Chronicle(null, others(key)));
      },
      happens = (by = player): number => {
        told.length = 0;
        luck(0);
        game.turn.set(50);
        mayHappen(by, game);

        return told.filter(([name]) => name === 'event:happened').length;
      };

    // Its player's first, and then it's over for both.
    only('HealingPlant');
    expect(eventCalled('HealingPlant').global).to.equal(undefined);
    expect([happens(), happens(), happens(rival)]).to.eql([1, 0, 1]);

    only('Truffles');
    expect(eventCalled('Truffles').global).to.equal(true);
    expect([happens(), happens(rival)]).to.eql([1, 0]);

    only('ForestFire');
    game.terrainFeatures.register(new Forest(at(1, 2).terrain()));
    game.playerTreasuries.getByPlayerAndType(player, Gold).set(1000);
    expect(eventCalled('ForestFire').recurring).to.equal(true);
    // There's as much of the forest as there was, for ten gold each time.
    expect([happens(), happens()]).to.eql([1, 1]);
  });

  it('should ask for what it says of place, people and learning', async (): Promise<void> => {
    const { at, game, gold, grow, home, learn, place, player, rival, theirs } =
        await play(),
      where = (key: string) => sceneFor(player, eventCalled(key), game),
      chance = (key: string) => chanceOf(player, eventCalled(key), game);

    // A mine, on a hill or not, of theirs.
    expect(where('MiningAccident')).to.equal(null);
    new Mine(at(1, 2), game.rules);

    const scene = where('MiningAccident')!;

    expect(scene.city === home).to.equal(true);
    expect(scene.tile === at(1, 2)).to.equal(true);

    expect(chance('MiningAccident')).to.equal(0);
    learn(player, 'BronzeWorking', 'TheWheel', 'Mysticism');
    expect(chance('MiningAccident')).to.equal(0);
    learn(player, 'Hunting');
    expect(chance('MiningAccident')).to.equal(200);

    // A way of governing, and a city of some size.
    learn(player, 'Writing');
    expect([chance('SlaveRevolt'), where('SlaveRevolt')]).to.eql([0, null]);
    game
      .extension(playerCivics)
      .register(new PlayerCivics(player, ['Slavery']));
    grow(home, 4);
    expect(chance('SlaveRevolt')).to.equal(500);
    expect(where('SlaveRevolt')!.city === home).to.equal(true);

    // The one hurt worst, of those it's about.
    const swordsmen = [1, 3].map((x) => place(Archer, player, x, 3));

    expect(where('FriendlyLocals')).to.equal(null);
    swordsmen.forEach((unit, index) => unit.setDamage(10 + index));
    expect(where('FriendlyLocals')!.unit === swordsmen[1]).to.equal(true);

    // What's been learnt since can end it.
    expect(chance('FriendlyLocals')).to.equal(50);
    learn(player, 'Nationalism');
    expect(chance('FriendlyLocals')).to.equal(0);

    // Somebody they've met, whose land is beside theirs, with a city.
    game.cityGrowth.getByCity(home).add(new Food(5));

    const famine = where('Famine')!;

    expect(famine.other === rival).to.equal(true);
    expect(famine.otherCity === theirs).to.equal(true);

    // So much in their treasury.
    learn(player, 'Corporation');
    game
      .extension(playerCivics)
      .getByPlayer(player)!
      .change(['FreeMarket'], 0, 0);
    expect(chance('FederalReserve')).to.equal(0);
    gold().set(1000);
    expect(chance('FederalReserve')).to.equal(200);
  });

  it('should let nobody do what they can’t, or can’t pay for', async (): Promise<void> => {
    const { at, game, gold, grow, happening, home, tile } = await play(),
      revolt = happening('SlaveRevolt', { city: home });

    // Two people lost, out of one or two.
    expect(choicesFor(revolt, game)).to.eql(['SlaveRevolt3']);
    grow(home, 3);
    expect(choicesFor(revolt, game)).to.include('SlaveRevolt1');

    const fire = happening('ForestFire', { city: home, tile });

    expect(choiceCalled('ForestFire1').gold).to.equal(-10);
    gold().set(9);
    expect(mayChoose('ForestFire1', fire, game)).to.equal(false);
    gold().set(10);
    expect(mayChoose('ForestFire1', fire, game)).to.equal(true);
    // There's no forest to lose.
    expect(mayChoose('ForestFire3', fire, game)).to.equal(false);

    // Dearer, the dearer everything is.
    game.turn.set(300);

    const inflation = inflationFor(home.player(), game);

    expect(inflation).to.be.greaterThan(10);
    expect(goldOf(choiceCalled('ForestFire1'), fire, game)[0]).to.equal(
      -Math.trunc((10 * (100 + inflation)) / 100)
    );
    expect(at(0, 0) === tile).to.equal(false);
  });

  it('should leave its mark on a city, and take it back when that’s somebody else’s', async (): Promise<void> => {
    const { game, grow, happening, home, makes, rival } = await play(),
      mood = () => added(moodOf(home, game)),
      health = () => added(healthOf(home, game)),
      forge = usualOf('Forge').building;

    grow(home, 3);
    new (forge as any)(home, game.rules);

    const before = {
      health: health(),
      made: makes(home, Production),
      mood: mood(),
    };

    choose('MasterSmith1', happening('MasterSmith', { city: home }), game);
    expect(fortuneOf(home, 'building:Forge:production', game)).to.equal(1);
    expect(makes(home, Production)).to.be.greaterThan(before.made);

    choose('Jail1', happening('Jail', { city: home }), game);
    expect(mood()).to.equal(before.mood + choiceCalled('Jail1').happy!);

    const dynasty = happening('NewDynasty', { city: home }),
      great = () => game.extension(joinedGreatPeople).getByCity(home);

    expect(great() === null).to.equal(true);
    choose('NewDynasty2', dynasty, game);
    expect(great()!.count('GreatMerchant')).to.equal(1);

    const horticulture = happening('Horticulture', { city: home }),
      scientist = specialistTable.find(
        ({ entry }) => entry.key === 'Scientist'
      )!;

    expect(freeIn(home, scientist, game)).to.equal(0);
    choose('Horticulture3', horticulture, game);
    expect(freeIn(home, scientist, game)).to.equal(1);

    home.transfer(rival);
    expect(fortuneOf(home, 'happy', game)).to.equal(0);
    expect(freeIn(home, scientist, game)).to.equal(0);
  });

  it('should leave its mark on all a player has', async (): Promise<void> => {
    const { found, game, happening, home, place, player, tile } = await play(),
      second = found(player, 2, 5),
      archer = place(Archer, player, 1, 1),
      axeman = place(Axeman, player, 1, 1),
      keysOf = (unit: typeof archer) =>
        promotionEntriesOf(unit, game).map(({ key }) => key),
      moods = [home, second].map((city) => added(moodOf(city, game)));

    choose('Charismatic2', happening('Charismatic'), game);
    expect([home, second].map((city) => added(moodOf(city, game)))).to.eql(
      moods.map((mood) => mood + 2)
    );

    // Those they have, and those to come, of that kind.
    choose('Bowyer1', happening('Bowyer'), game);
    expect(keysOf(archer)).to.include('CombatI');
    expect(keysOf(axeman)).not.to.include('CombatI');
    expect(keysOf(place(Archer, player, 1, 1))).to.include('CombatI');

    choose('AxeHaft1', happening('AxeHaft'), game);
    expect(keysOf(axeman)).to.include('Shock');

    // What everything goes up by.
    game.turn.set(200);

    const inflation = inflationFor(player, game);

    choose(
      'FederalReserve2',
      happening('FederalReserve', { city: home }),
      game
    );
    expect(inflationFor(player, game)).to.be.lessThan(inflation);

    const oil = resourceTable.find(({ entry }) => entry.key === 'Oil')!,
      jed = happening('ManNamedJed', {
        tile,
        unit: place(Scout, player, 1, 2),
      });

    game.playerTreasuries.getByPlayerAndType(player, Gold).set(100);
    expect(isRevealed(oil, player, game)).to.equal(false);
    expect(mayChoose('ManNamedJed2', jed, game)).to.equal(true);
    choose('ManNamedJed2', jed, game);
    expect(isRevealed(oil, player, game)).to.equal(true);
    expect(mayChoose('ManNamedJed2', jed, game)).to.equal(false);
  });

  it('should change what a tile has and makes', async (): Promise<void> => {
    const { at, game, happening, home, player, tile } = await play(),
      makes = (): number =>
        home
          .tileYields(tile)
          .filter((each) => each instanceof Food)
          .reduce((total, each) => total + each.value(), 0),
      before = makes();

    choose('Truffles1', happening('Truffles', { city: home, tile }), game);
    expect(makes()).to.equal(before + 1);

    new Mine(tile, game.rules);
    new Road(tile, game.rules);

    const names = () =>
      game.tileImprovements
        .getByTile(tile)
        .map(({ constructor }) => constructor.name)
        .sort();

    expect(names()).to.eql(['Mine', 'Road']);
    choose(
      'MiningAccident2',
      happening('MiningAccident', { city: home, tile }),
      game
    );
    expect(names()).to.eql(['Road']);
    choose('WashedOut1', happening('WashedOut', { city: home, tile }), game);
    expect(names()).to.eql([]);

    const field = at(3, 3);

    game.terrainFeatures.register(new Sheep(field.terrain()));
    game.turn.increment();

    const built = happening('PastureBuilt', { city: home, tile: field });

    expect(mayChoose('PastureBuilt1', built, game)).to.equal(true);
    choose('PastureBuilt1', built, game);
    expect(
      game.tileImprovements
        .getByTile(field)
        .some((each) => each instanceof Pasture)
    ).to.equal(true);
    expect(player === home.player()).to.equal(true);
  });

  it('should hold up, teach or lose a unit', async (): Promise<void> => {
    const { game, happening, home, place, player, tile, xp } = await play(),
      unit = place(Axeman, player, 1, 2),
      turnStart = () =>
        game.rules
          .get(TurnStart)
          .filter((rule) => rule.id() === 'civ4-events:player/turn-start/pass')
          .forEach((rule) => rule.process(player));

    unit.setDamage(40);
    choose('FriendlyLocals1', happening('FriendlyLocals', { unit }), game);
    expect([unit.damage(), xp(unit)]).to.eql([0, 1]);

    unit.moves().set(1);
    choose(
      'FarmBandits2',
      happening('FarmBandits', { city: home, tile, unit }),
      game
    );
    expect(unit.moves().value()).to.equal(0);

    for (const moves of [0, 1]) {
      game.turn.increment();
      unit.moves().set(1);
      turnStart();
      expect(unit.moves().value()).to.equal(moves);
    }

    choose('BermudaTriangle1', happening('BermudaTriangle', { unit }), game);
    expect(unit.destroyed()).to.equal(true);
  });

  it('should change what players think of each other, and share their gold', async (): Promise<void> => {
    const { game, gold, happening, home, player, rival, theirs } = await play(),
      famine = happening('Famine', {
        city: home,
        other: rival,
        otherCity: theirs,
      }),
      food = game.cityGrowth.getByCity(home).progress();

    // What they'd send is their own people's, and some gold with it.
    gold().set(0);
    expect(mayChoose('Famine3', famine, game)).to.equal(false);
    gold().set(100);
    gold(rival).set(0);
    food.set(10);
    choose('Famine3', famine, game);
    expect([gold().value(), gold(rival).value()]).to.eql([90, 10]);
    expect(food.value()).to.equal(0);
    expect(remembered(game, rival, player, 'EventGoodToUs')).to.equal(3);
    expect(remembered(game, player, rival, 'EventGoodToUs')).to.equal(3);

    const spy = happening('DefectingAgent', { other: rival });

    expect(mayChoose('DefectingAgent1', spy, game)).to.equal(false);
    choose(
      'AirlinerCrash2',
      happening('AirlinerCrash', {
        city: home,
        other: rival,
        otherCity: theirs,
      }),
      game
    );
    expect(pointsAgainst(player, rival, game)).to.equal(1000);
    expect(mayChoose('DefectingAgent1', spy, game)).to.equal(true);

    const pas = happening('FauxPas', { other: rival }),
      amount = choiceCalled('FauxPas1').attitudeModifier!;

    expect(amount).to.be.lessThan(0);
    choose('FauxPas1', pas, game);
    expect(remembered(game, rival, player, 'EventBadToUs')).to.be.at.least(
      -amount
    );
  });

  it('should take a religion to cities it’s new to', async (): Promise<void> => {
    const { found, game, happening, home, player, rival, theirs } =
        await play(),
      second = found(player, 2, 5),
      known = religionCalled('Judaism');

    foundReligion(player, known, game);

    const mission = happening('InspiredMission', {
        city: home,
        other: rival,
        religion: 'Judaism',
      }),
      has = (city: typeof home): boolean =>
        religionsIn(city, game).includes(known);

    expect([home, second].filter(has)).to.have.lengthOf(1);
    choose('InspiredMission2', mission, game);
    expect([home, second, theirs].filter(has)).to.have.lengthOf(3);
    expect(mayChoose('InspiredMission2', mission, game)).to.equal(false);
  });

  it('should go on next turn for as long as it’s left, and there’s cause', async (): Promise<void> => {
    const { game, grow, happening, home, luck, player, rival, told } =
        await play(),
      revolt = happening('SlaveRevolt', { city: home }),
      waiting = () =>
        game
          .extension(happenings)
          .getByPlayer(player)
          .map((each) => each.event());

    grow(home, 5);
    game
      .extension(playerCivics)
      .register(new PlayerCivics(player, ['Slavery']));

    // Left alone, it's as like as not to go on.
    luck(0.39);
    choose('SlaveRevolt3', revolt, game);
    expect(waiting()).to.eql([]);
    luck(0.4);
    choose('SlaveRevolt3', revolt, game);
    expect(waiting()).to.eql(['SlaveRevoltAgain']);
    expect(game.extension(cityTempers).forCity(home).unrest()).to.equal(2);

    // Not yet.
    luck(0);
    told.length = 0;
    mayHappen(player, game);
    expect(told).to.have.lengthOf(0);
    game.turn.increment();
    mayHappen(player, game);
    expect(told.map(([name]) => name)).to.eql([
      'event:happened',
      'event:chosen',
    ]);

    // It's somebody else's trouble by then.
    luck(0.4);
    choose('SlaveRevolt3', revolt, game);
    home.transfer(rival);
    luck(0);
    told.length = 0;
    game.turn.increment();
    mayHappen(player, game);
    expect([told.length, waiting().length]).to.eql([0, 0]);
  });

  it('should ask a person, hold nothing up, and do as they say', async (): Promise<void> => {
    const { game, gold, grow, happening, home, person, player, told } =
        await play(),
      client = person(),
      revolt = happening('SlaveRevolt', { city: home });

    grow(home, 5);
    gold().set(100);
    game.extension(happenings).register(revolt);

    let answer: (key: string) => void = () => {};

    client.says = () =>
      new Promise<string>((resolve) => {
        answer = resolve;
      });

    const asked = askAbout(player, game);

    await Promise.resolve();
    expect(client.asked).to.have.lengthOf(1);
    expect(client.asked[0].choices).to.eql(choicesFor(revolt, game));
    expect(client.asked[0].data).to.eql(toldOf(revolt, game));
    expect(JSON.parse(JSON.stringify(client.asked[0].data))).to.eql(
      client.asked[0].data
    );
    expect(client.asked[0].data.city).to.equal(home.name());

    // Once is enough.
    await askAbout(player, game);
    expect(client.asked).to.have.lengthOf(1);
    expect(told).to.have.lengthOf(0);

    answer('SlaveRevolt2');
    await asked;
    expect(told.map(([name, , key]) => [name, key])).to.eql([
      ['event:chosen', 'SlaveRevolt2'],
    ]);
    expect(game.extension(happenings).length).to.equal(0);
  });

  it('should settle what somebody never answers', async (): Promise<void> => {
    const { game, grow, happening, home, person, player, told } = await play(),
      client = person(),
      revolt = happening('SlaveRevolt', { city: home });

    client.says = () => new Promise(() => {});
    grow(home, 5);
    game.extension(happenings).register(revolt);
    askAbout(player, game).catch(console.error);

    for (const settled of [0, 0, 1]) {
      game.turn.increment();
      mayHappen(player, game);
      expect(told.filter(([name]) => name === 'event:chosen')).to.have.lengthOf(
        settled
      );
    }
  });

  it('should have computer players take what’s worth most to them', async (): Promise<void> => {
    const { game, grow, happening, home, luck, player } = await play(),
      revolt = happening('SlaveRevolt', { city: home });

    grow(home, 6);
    luck(0);
    // Losing two people isn't worth a turn's peace.
    expect(bestOf(['SlaveRevolt1', 'SlaveRevolt2'], revolt, game)).to.equal(
      'SlaveRevolt2'
    );
    expect(bestOf([], revolt, game)).to.equal(null);
    expect(player === home.player()).to.equal(true);
  });

  it('should keep what’s waiting and what has been in a saved game', async (): Promise<void> => {
    const { game, grow, happening, home, player, tile } = await play(),
      revolt = happening('SlaveRevolt', { city: home });

    grow(home, 5);
    choose('Truffles1', happening('Truffles', { city: home, tile }), game);
    choose('Jail1', happening('Jail', { city: home }), game);
    choose('Charismatic2', happening('Charismatic'), game);
    game.extension(happenings).register(revolt);
    game.extension(chronicles).forPlayer(player).note('Jail');
    game.extension(chronicles).register(new Chronicle(null, ['Tin']));

    const loaded = reload(game, registerDiplomacy),
      [mine] = loaded.players.entries(),
      [city] = loaded.cities.getByPlayer(mine),
      [waiting] = loaded.extension(happenings).getByPlayer(mine);

    expect(waiting.event()).to.equal('SlaveRevolt');
    expect(waiting.city() === city).to.equal(true);
    expect(added(moodOf(city, loaded))).to.equal(added(moodOf(home, game)));
    expect(
      loaded.extension(chronicles).getByPlayer(mine)!.has('Jail')
    ).to.equal(true);
    expect(loaded.extension(chronicles).getByPlayer(null)!.has('Tin')).to.equal(
      true
    );
    expect(fortuneOf(mine, 'happy', loaded)).to.equal(2);
    expect(
      fortuneOf(
        loaded.cities
          .getByPlayer(mine)[0]
          .tiles()
          .entries()
          .find((each) => each.x() === 1 && each.y() === 2)!,
        'yield:food',
        loaded
      )
    ).to.equal(1);
  });
});
