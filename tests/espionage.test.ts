import { advanceTable } from '../science/advanceTable';
import { routesOf } from '../trade/lib/routes';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { cityTempers } from '../culture/CityTemper';
import { mayRevolt } from '../culture/lib/revolt';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { Embark } from '../unit/Actions';
import { espionage } from '../tables/espionage';
import { priceAt } from '../espionage/lib/cost';
import { isForAnimals } from '../unit/lib/animals';
import { sendOff, turnOut } from '../culture/lib/sendHome';
import Tile from '@civ-clone/core-world/Tile';
import '../index';
import { WeighRival } from '../espionage/PlayerActions';
import { sendHome } from '../culture/lib/sendHome';
import { goToWar } from '../diplomacy/lib/wars';
import {
  Courthouse,
  Palace,
  Colosseum,
  SecurityBureau,
} from '../buildings/Buildings';
import { Espionage, Food, Gold } from '../city/Yields';
import {
  Galleon,
  Galley,
  GreatSpy,
  Spy,
  Submarine,
  Warrior,
  Workers,
  BuddhistMissionary,
} from '../unit/Units';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { defines } from '../tables/defines';
import { openBordersBetween } from '../diplomacy/Rules/Player/openBorders';
import { redraw } from '../culture/lib/redraw';
import { settle } from '../happiness/lib/settle';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import {
  carryOut,
  chanceOfCapture,
  hostOf,
  infiltrate,
  lieLow,
  offersFor,
  riskOf,
} from '../espionage/lib/spies';
import { civicsOf, hasCivic } from '../civics/lib/civics';
import { cultureOf, unrestIn } from '../culture/lib/cityCulture';
import {
  MOST_WEIGHT,
  gather,
  pointsAgainst,
  pointsEver,
  rivalsOf,
  shareOut,
  weigh,
  weightOf,
} from '../espionage/lib/points';
import { missionsFor } from '../espionage/lib/missions';
import { CarryOutMission } from '../espionage/Actions/CarryOutMission';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Farm, Railroad, Road } from '../improvements/TileImprovements';
import { Grassland, Ocean } from '../world/Terrains';
import { Infiltrate } from '../espionage/Actions/Infiltrate';
import Player from '@civ-clone/core-player/Player';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { cultureInCities } from '../culture/CultureInCity';
import { dossiers } from '../espionage/Dossier';
import { expect } from 'chai';
import { foundReligion } from '../religion/lib/found';
import { healthOf } from '../health/lib/health';
import { knows, neededFor } from '../espionage/lib/known';
import { moodOf } from '../happiness/lib/mood';
import { play as playOn } from './lib/play';
import { playerReligions } from '../religion/PlayerReligion';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { register as registerPlayer } from '../player/registerRules';
import { religionCalled } from '../religion/religionTable';
import { reload } from './lib/reload';
import { remembered } from '@civ-clone/base-attitude';
import { sabotages } from '../espionage/CitySabotage';
import { spyNetworks } from '../espionage/SpyNetwork';
import { stateReligionOf } from '../religion/lib/religions';
import { giveReligion } from '../religion/lib/spread';
import { stillSince, turnsStill } from '../unit/lib/stillness';
import { holderOf, tileOwners } from '@civ-clone/core-territory/TileOwner';

/** Two players at peace who've met, a city of each's, and the person's spy in the other's, a turn there already. */
const play = async () => {
  const played = await playOn(1, () => new Grassland()),
    { at, found, game, place, player, rival } = played,
    told: [string, ...unknown[]][] = [];

  registerDiplomacy(game);
  [player, rival].forEach((each) => game.clients.register(new Client(each)));
  game.interactions.register(
    new Contact(player, rival, game.rules),
    new Peace(player, rival, game.rules)
  );
  ['mission', 'caught', 'infiltrated'].forEach((event) =>
    game.engine.on(`spy:${event}` as any, (...args: unknown[]) =>
      told.push([event, ...args])
    )
  );

  const home = found(player, 1, 1),
    theirs = found(rival, 5, 4);

  new Palace(home, game.rules);
  new Palace(theirs, game.rules);

  const send = (waited: number = 1): Unit => {
      const spy = place(Spy, player, 5, 4);

      spy.moves().set(1);
      stillSince(spy, game.turn.value() - waited, game);

      return spy;
    },
    gold = (by: Player) => game.playerTreasuries.getByPlayerAndType(by, Gold);

  return {
    ...played,
    home,
    theirs,
    told,
    send,
    gold,
    at,
    luck: (...values: number[]): void => {
      let next = 0;

      (game as any).rng = Object.assign(
        () => values[Math.min(next++, values.length - 1)],
        game.rng
      );
    },
    start: (by: Player): void => {
      game.rules.process(TurnStart, by);
    },
    targets: (spy: Unit, mission: string): (string | null)[] =>
      missionsFor(spy, rival, game)
        .filter((offer) => offer.mission === mission)
        .map(({ target }) => target),
    costOf: (spy: Unit, mission: string): number | undefined =>
      missionsFor(spy, rival, game, false).find(
        (offer) => offer.mission === mission
      )?.cost,
  };
};

describe('espionage points', (): void => {
  it('should be shared out by weight, and what’s over among those with the most', (): void => {
    expect(shareOut(10, [0, 0, 0])).to.eql([4, 3, 3]);
    expect(shareOut(10, [1, 0, 2])).to.eql([3, 0, 7]);
    expect(shareOut(3, [5, 5])).to.eql([2, 1]);
  });

  it('should be gathered against whoever has been met, from what cities make', async (): Promise<void> => {
    const { game, home, player, rival, start } = await play(),
      network = game.extension(spyNetworks).forPlayer(player);

    expect(pointsAgainst(player, rival, game)).to.equal(0);
    network.make(7);
    start(player);
    expect(pointsAgainst(player, rival, game)).to.equal(7);
    expect(pointsEver(player, game)).to.equal(7);
    expect(pointsAgainst(rival, player, game)).to.equal(0);
    // Only once.
    start(player);
    expect(pointsAgainst(player, rival, game)).to.equal(7);

    new Courthouse(home, game.rules);

    const made = home
      .yields()
      .filter((each) => each instanceof Espionage)
      .reduce((total, each) => total + each.value(), 0);

    expect(made).to.be.greaterThan(0);
    // As a real turn has it: cities bring in what they make, and then it's gathered.
    registerPlayer(game);
    start(player);
    expect(pointsAgainst(player, rival, game)).to.equal(7 + Math.floor(made));
  });

  it('should go by what their player makes of each rival', async (): Promise<void> => {
    const { game, player, rival, start } = await play(),
      offered = player
        .actions()
        .filter((action) => action instanceof WeighRival)
        .map((action) => action.value() as Player);

    expect(offered.length).to.equal(1);
    expect(offered[0] === rival).to.equal(true);
    weigh(player, rival, 2.7, game);
    expect(weightOf(player, rival, game)).to.equal(2);
    weigh(player, rival, 1000, game);
    expect(weightOf(player, rival, game)).to.equal(MOST_WEIGHT);
    weigh(player, rival, NaN, game);
    expect(weightOf(player, rival, game)).to.equal(MOST_WEIGHT);
    weigh(player, rival, -3, game);
    expect(weightOf(player, rival, game)).to.equal(0);
    // None at all is the same for everybody.
    game.extension(spyNetworks).forPlayer(player).make(4);
    start(player);
    expect(pointsAgainst(player, rival, game)).to.equal(4);
  });

  it('should tell those with enough of them what others keep to themselves, unspent', async (): Promise<void> => {
    const { game, player, rival, theirs } = await play();

    expect(knows('SeeResearch', player, rival, game)).to.equal(false);

    gather(player, rival, 10, game);
    expect(knows('SeeResearch', player, rival, game)).to.equal(false);
    gather(player, rival, 190, game);
    expect(knows('SeeResearch', player, rival, game)).to.equal(true);
    expect(pointsAgainst(player, rival, game)).to.equal(200);
    expect(knows('InvestigateCity', player, rival, game, null)).to.equal(false);

    // More is needed against those who've gathered as much.
    const before = neededFor('SeeResearch', player, rival, null, game)!;

    gather(rival, player, 1000, game);
    expect(
      neededFor('SeeResearch', player, rival, null, game)
    ).to.be.greaterThan(before);

    gather(player, rival, 100000, game);
    expect(knows('InvestigateCity', player, rival, game, theirs)).to.equal(
      true
    );
  });

  it('should show the cities of whoever enough has been gathered against', async (): Promise<void> => {
    const { game, player, rival, start, theirs } = await play(),
      seen = game.playerWorlds.getByPlayer(player);

    seen.tiles().splice(0);
    gather(player, rival, 10000, game);
    start(player);
    expect(knows('CityVisibility', player, rival, game, theirs)).to.equal(true);
    expect(seen.getByTile(theirs.tile()) === null).to.equal(false);
  });
});

describe('spies', (): void => {
  it('should cost less the longer they’ve lain low, and more to do anything to those who spend more', async (): Promise<void> => {
    const { costOf, game, player, rival, send, theirs } = await play(),
      fresh = send(0),
      old = send(5);

    gather(player, rival, 1000, game);
    gather(rival, player, 1000, game);

    const usual = costOf(fresh, 'CityRevolt')!;

    expect(costOf(old, 'CityRevolt')!).to.be.closeTo(usual / 2, 7);
    gather(rival, player, 10000, game);
    expect(costOf(fresh, 'CityRevolt')!).to.be.greaterThan(usual);

    const before = costOf(fresh, 'CityRevolt')!;

    game
      .extension(dossiers)
      .open(rival, player)
      .watch(game.turn.value() + 1);
    expect(costOf(fresh, 'CityRevolt')!).to.be.closeTo(before * 2, 2);
    expect(theirs.destroyed()).to.equal(false);
  });

  it('should have nothing to do at home, with nothing gathered, or once they’ve moved', async (): Promise<void> => {
    const { game, place, player, rival, send } = await play(),
      spy = send();

    expect(offersFor(spy, game)).to.have.lengthOf(0);
    gather(player, rival, 10000, game);
    expect(offersFor(spy, game).length).to.be.greaterThan(0);
    expect(
      spy.actions().some((action) => action instanceof CarryOutMission)
    ).to.equal(true);
    spy.moves().set(0.5);
    expect(offersFor(spy, game)).to.have.lengthOf(0);

    const idle = place(Spy, player, 1, 1),
      soldier = place(Warrior, player, 1, 1);

    [idle, soldier].forEach((unit) => {
      unit.moves().set(1);
      expect(
        unit.actions().some((action) => action instanceof CarryOutMission)
      ).to.equal(false);
    });
  });

  it('should spend what it costs, and be back in the capital', async (): Promise<void> => {
    const { costOf, game, gold, home, luck, player, rival, send, told } =
        await play(),
      spy = send();

    gather(player, rival, 10000, game);
    gold(rival).set(200);
    gold(player).set(10);
    luck(0.99);

    const cost = costOf(spy, 'StealTreasury')!,
      action = spy
        .actions()
        .find((each) => each instanceof CarryOutMission) as CarryOutMission;

    // Nothing, unless it's one of theirs.
    action.perform();
    action.perform('Nonsense');
    expect(pointsAgainst(player, rival, game)).to.equal(10000);
    action.perform('StealTreasury');
    expect([gold(player).value(), gold(rival).value()]).to.eql([210, 0]);
    expect(pointsAgainst(player, rival, game)).to.equal(10000 - cost);
    expect(pointsEver(player, game)).to.equal(10000);
    expect(spy.tile() === home.tile()).to.equal(true);
    expect(spy.moves().value()).to.equal(0);
    expect(told.map(([event, , , , mission]) => [event, mission])).to.eql([
      ['mission', 'StealTreasury'],
    ]);
  });

  it('should be lost when they’re caught, before it’s done or after, and may be made to say who sent them', async (): Promise<void> => {
    const { game, gold, luck, player, rival, send, told } = await play();

    gather(player, rival, 10000, game);
    gather(rival, player, 10000, game);
    gold(rival).set(200);

    const first = send();

    luck(0, 0.9);
    expect(carryOut(first, 'StealTreasury', null, game)).to.equal(false);
    expect(first.destroyed()).to.equal(true);
    expect(gold(rival).value()).to.equal(200);
    expect(pointsAgainst(player, rival, game)).to.equal(10000);
    expect(remembered(game, rival, player, 'SpyCaught')).to.equal(0);
    expect(told[0][0]).to.equal('caught');
    expect(told[0][4]).to.equal(false);

    const second = send();

    luck(0.99, 0, 0.1);
    expect(carryOut(second, 'StealTreasury', null, game)).to.equal(true);
    expect(second.destroyed()).to.equal(true);
    expect(gold(rival).value()).to.equal(0);
    expect(remembered(game, rival, player, 'SpyCaught')).to.equal(1);
  });

  it('should be likelier caught where somebody’s looking, and on coming', async (): Promise<void> => {
    const { game, place, player, rival, send } = await play(),
      spy = send();

    gather(player, rival, 1000, game);
    gather(rival, player, 1000, game);
    expect(riskOf(spy, rival, game)).to.equal(12);
    expect(chanceOfCapture(spy, rival, -50, game)).to.equal(6);
    place(Spy, rival, 5, 4);
    expect(riskOf(spy, rival, game)).to.equal(27);
    game
      .extension(dossiers)
      .open(rival, player)
      .watch(game.turn.value() + 1);
    expect(riskOf(spy, rival, game)).to.equal(47);
    stillSince(spy, game.turn.value(), game);
    expect(riskOf(spy, rival, game)).to.equal(62);
  });

  it('should be looked for each turn they spend abroad', async (): Promise<void> => {
    const { game, luck, place, player, rival, send, start } = await play(),
      abroad = send(),
      idle = place(Spy, player, 1, 1);

    gather(player, rival, 1000, game);
    gather(rival, player, 1000, game);
    luck(0.99);
    start(player);
    expect(abroad.destroyed()).to.equal(false);
    luck(0);
    start(player);
    expect(abroad.destroyed()).to.equal(true);
    expect(idle.destroyed()).to.equal(false);
  });
});

describe('missions', (): void => {
  const ready = async () => {
    const played = await play();

    gather(played.player, played.rival, 100000, played.game);
    played.luck(0.99);

    return { ...played, spy: played.send() };
  };

  it('should destroy a building that isn’t a wonder', async (): Promise<void> => {
    const { game, spy, targets, theirs } = await ready();

    new Courthouse(theirs, game.rules);
    expect(targets(spy, 'DestroyBuilding')).to.eql(['Courthouse']);
    expect(carryOut(spy, 'DestroyBuilding', 'Courthouse', game)).to.equal(true);
    expect(
      game.cityImprovements
        .getByCity(theirs)
        .filter((building) => building instanceof Courthouse).length
    ).to.equal(0);
  });

  it('should destroy what’s been built on the land, before its roads', async (): Promise<void> => {
    const { at, game, place, player, targets, theirs } = await ready(),
      tile = at(5, 5),
      spy = place(Spy, player, 5, 5),
      left = (): string[] =>
        game.tileImprovements
          .getByTile(tile)
          .map((improvement) => improvement.constructor.name);

    game.extension(tileOwners).claim(tile, theirs);
    [Road, Farm].forEach((Type) =>
      game.tileImprovements.register(new Type(tile, game.rules))
    );
    spy.moves().set(1);
    expect(targets(spy, 'CityRevolt')).to.eql([]);
    carryOut(spy, 'DestroyImprovement', null, game);
    expect(left()).to.eql(['Road']);

    const next = place(Spy, player, 5, 5);

    next.moves().set(1);
    carryOut(next, 'DestroyImprovement', null, game);
    expect(left()).to.eql([]);

    const last = place(Spy, player, 5, 5);

    game.tileImprovements.register(new Railroad(tile, game.rules));
    last.moves().set(1);
    carryOut(last, 'DestroyImprovement', null, game);
    expect(left()).to.not.include('Railroad');
  });

  it('should cost more or less by what the city is to whoever does it', async (): Promise<void> => {
    const { game, player, rival, theirs } = await ready(),
      revolt = espionage.find(({ key }) => key === 'CityRevolt')!,
      price = (): number =>
        priceAt(revolt, player, rival, theirs.tile(), null, game)(100000),
      // By how much it's dearer than before, in percent.
      since = (before: number): number =>
        Math.round((price() * 100) / before) - 100,
      plain = price();

    const bureau = new SecurityBureau(theirs, game.rules);

    game.cityImprovements.register(bureau);
    // As each is counted in whole percents.
    expect(since(plain)).to.be.closeTo(50, 1);
    game.cityImprovements.unregister(bureau);
    expect(since(plain)).to.equal(0);

    game.cityGrowth.getByCity(theirs).grow();
    expect(since(plain)).to.be.closeTo(defines.ESPIONAGE_CITY_POP_EACH_MOD, 1);
    game.cityGrowth.getByCity(theirs).shrink();

    game.extension(cultureStores).forCity(theirs).add(100);
    game.extension(cultureInCities).forPlayer(theirs, player).setCulture(100);
    expect(since(plain)).to.be.closeTo(
      -defines.ESPIONAGE_CULTURE_MULTIPLIER_MOD / 2,
      1
    );
    game.extension(cultureInCities).forPlayer(theirs, player).setCulture(0);

    const faith = religionCalled('Buddhism')!;

    foundReligion(player, faith, game);
    game
      .extension(playerReligions)
      .forPlayer(player)
      .change(game.extension(foundedReligions).byReligion(faith.religion), 0);
    expect(since(plain)).to.equal(0);

    giveReligion(theirs, faith, game);
    // Ours is its holy city too, and it isn't their state's.
    expect(price()).to.be.closeTo(
      Math.trunc(
        (plain *
          (100 +
            defines.ESPIONAGE_CITY_RELIGION_STATE_MOD +
            defines.ESPIONAGE_CITY_HOLY_CITY_MOD)) /
          100
      ),
      plain / 50
    );
  });

  it('should go by how hard it is to do', async (): Promise<void> => {
    const { game, luck, player, rival, spy } = await ready(),
      { difficultyMod = 0 } = espionage.find(
        ({ key }) => key === 'CityPoisonWater'
      )!,
      chance = (by: number): number => chanceOfCapture(spy, rival, by, game);

    gather(rival, player, 200000, game);

    const [plain, hard] = [0, difficultyMod].map(chance);

    expect(hard).to.not.equal(plain);
    luck((plain + hard) / 200);
    expect(carryOut(spy, 'CityPoisonWater', null, game)).to.equal(hard < plain);
  });

  it('should undo what a city has made of something', async (): Promise<void> => {
    const { game, spy, targets, theirs } = await ready(),
      build = game.cityBuilds.getByCity(theirs);

    expect(targets(spy, 'DestroyProduction')).to.eql([]);
    build.progress().set(12);
    expect(targets(spy, 'DestroyProduction')).to.eql([null]);
    carryOut(spy, 'DestroyProduction', null, game);
    expect(build.progress().value()).to.equal(0);
  });

  it('should poison its water, and stir up its people, for a while', async (): Promise<void> => {
    const { game, rival, send, spy, start, targets, theirs } = await ready(),
      amount = (source: string): number =>
        [...healthOf(theirs, game), ...moodOf(theirs, game)]
          .filter(([, each]) => each === source)
          .reduce((total, [each]) => total + each, 0);

    carryOut(spy, 'CityPoisonWater', null, game);
    carryOut(send(), 'CityUnhappiness', null, game);
    expect([amount('poisoned-water'), amount('stirred-up')]).to.eql([-8, -8]);
    expect(targets(send(), 'CityPoisonWater')).to.eql([]);
    start(rival);
    expect([amount('poisoned-water'), amount('stirred-up')]).to.eql([-7, -7]);
    for (let size = 1; size < 6; size++) {
      game.cityGrowth.getByCity(theirs).grow();
    }

    settle(theirs, game);

    const working = (): number => game.workedTiles.getByCity(theirs).length,
      before = working();

    for (let turn = 0; turn < 7; turn++) {
      start(rival);

      const now = working();

      // They're at work as soon as they'd be willing to be.
      settle(theirs, game);
      expect(working()).to.equal(now);
    }

    expect(game.extension(sabotages).length).to.equal(0);
    expect(working()).to.be.greaterThan(before);
  });

  it('should raise a city against its player, in their next turn', async (): Promise<void> => {
    const { game, spy, theirs } = await ready();

    carryOut(spy, 'CityRevolt', null, game);
    expect(unrestIn(theirs, game)).to.equal(1);
  });

  it('should spread its player’s culture, where there’s any', async (): Promise<void> => {
    const { game, player, rival, spy, targets, theirs } = await ready(),
      stored = game.extension(cultureInCities);

    expect(targets(spy, 'CityInsertCulture')).to.eql([]);
    stored.forPlayer(theirs, rival).setCulture(900);
    stored.forPlayer(theirs, player).setCulture(100);

    const all =
      cultureOf(theirs, game, rival) + cultureOf(theirs, game, player);

    carryOut(spy, 'CityInsertCulture', null, game);
    expect(cultureOf(theirs, game, player)).to.equal(
      100 + Math.floor(all * 0.05)
    );
  });

  it('should bring home an advance that could be researched', async (): Promise<void> => {
    const { game, learn, player, rival, spy, targets } = await ready();

    learn(rival, 'Mysticism', 'Polytheism');
    expect(targets(spy, 'BuyTech')).to.eql(['Mysticism']);
    carryOut(spy, 'BuyTech', 'Mysticism', game);
    expect(
      game.playerResearch
        .getByPlayer(player)
        .complete()
        .map((advance) => advance.constructor.name)
    ).to.include('Mysticism');

    // There's nothing of anybody's in one that may be learnt again and again.
    learn(rival, 'FutureTechnology');
    advanceTable.forEach(({ advance }) =>
      game.playerResearch.getByPlayer(player).addAdvance(advance as any)
    );
    expect(targets(spy, 'BuyTech')).to.not.include('FutureTechnology');
  });

  it('should cost less to do where trade goes between the two', async (): Promise<void> => {
    const { at, game, home, player, rival, theirs } = await ready(),
      revolt = espionage.find(({ key }) => key === 'CityRevolt')!,
      price = (): number =>
        priceAt(revolt, player, rival, theirs.tile(), null, game)(100000),
      before = price();

    for (let x = 0; x < 8; x++) {
      for (let y = 0; y < 8; y++) {
        game.tileImprovements.register(new Road(at(x, y), game.rules));
      }
    }

    openBordersBetween(player, rival, game);
    game.turn.increment();
    expect(routesOf(theirs, game).some(({ city }) => city === home)).to.equal(
      true
    );
    expect(price()).to.be.lessThan(before);
  });

  it('should have one way home, whoever’s there', async (): Promise<void> => {
    const { at, game, home, place, player, rival } = await ready(),
      spy = place(Spy, player, 2, 1);

    openBordersBetween(player, rival, game);
    place(BuddhistMissionary, rival, 1, 1);
    spy.moves().set(1);
    expect(
      spy
        .actions(home.tile())
        .filter((action) => action.constructor.name === 'Move')
    ).to.have.lengthOf(1);
    expect(at(1, 1) === home.tile()).to.equal(true);
  });

  it('should have them take up a civic of ours, and a religion, with no Anarchy', async (): Promise<void> => {
    const { game, home, learn, player, rival, send, spy, targets, theirs } =
        await ready(),
      govern = (by: Player, ...civics: string[]): PlayerCivics => {
        const registry = game.extension(playerCivics),
          own = registry.getByPlayer(by) ?? new PlayerCivics(by, []);

        if (!registry.includes(own)) {
          registry.register(own);
        }

        own.change(civics, 0, 0);

        return own;
      };

    govern(player, 'Slavery');
    const own = govern(rival);

    expect(targets(spy, 'SwitchCivic')).to.eql([]);
    learn(rival, 'BronzeWorking');
    expect(targets(spy, 'SwitchCivic')).to.eql(['Slavery']);
    carryOut(spy, 'SwitchCivic', 'Slavery', game);
    expect(civicsOf(rival, game).map(({ key }) => key)).to.include('Slavery');
    expect(hasCivic(rival, ({ key }) => key === 'Slavery', game)).to.equal(
      true
    );
    expect(own.anarchy()).to.equal(0);

    const next = send(),
      buddhism = religionCalled('Buddhism');

    foundReligion(player, buddhism, game);
    game
      .extension(playerReligions)
      .forPlayer(player)
      .change(
        game.extension(foundedReligions).byReligion(buddhism.religion),
        0
      );
    expect(targets(next, 'SwitchReligion')).to.eql([]);
    giveReligion(theirs, buddhism, game);
    expect(targets(next, 'SwitchReligion')).to.eql(['Buddhism']);
    carryOut(next, 'SwitchReligion', 'Buddhism', game);
    expect(stateReligionOf(rival, game)?.entry.key).to.equal('Buddhism');
    expect(own.anarchy()).to.equal(0);
    expect(home.destroyed()).to.equal(false);
  });

  it('should go in among others on land and nowhere else, and only where they can be seen', async (): Promise<void> => {
    const { at, place, player, rival } = await playOn(1, (x) =>
        x > 4 ? new Ocean() : new Grassland()
      ),
      spy = place(Spy, player, 4, 3),
      goes = (x: number, y: number): number => {
        spy.moves().set(1);

        return spy
          .actions(at(x, y))
          .filter((action) => action.constructor.name === 'Move').length;
      };

    place(Galley, rival, 5, 3);
    expect(goes(5, 3)).to.equal(0);
    place(Submarine, rival, 5, 4);
    expect(goes(5, 4)).to.equal(0);
    // Two ways of going would give away that somebody's there.
    place(Spy, rival, 3, 3);
    expect([goes(3, 3), goes(3, 4)]).to.eql([1, 1]);
  });

  it('should come home from a ship off it', async (): Promise<void> => {
    const { game, home, place, player, spy, at, theirs } = await ready(),
      galleon = place(Galleon, player, 5, 5) as Unit & ITransport;

    game.extension(tileOwners).claim(at(5, 5), theirs);
    game.tileImprovements.register(new Farm(at(5, 5), game.rules));
    spy.setTile(at(5, 4));
    spy.moves().set(1);
    expect(
      new Embark(
        at(5, 4),
        at(5, 5),
        spy,
        galleon as ITransport,
        game.rules
      ).perform()
    ).to.equal(true);
    expect(game.transports.hasUnit(spy)).to.equal(true);
    spy.moves().set(1);
    expect(carryOut(spy, 'DestroyImprovement', null, game)).to.equal(true);
    expect(spy.tile() === home.tile()).to.equal(true);
    expect(game.transports.hasUnit(spy)).to.equal(false);
    expect(turnsStill(spy, game)).to.equal(0);
    // As free to go on as any other.
    expect(spy.busy()).to.equal(null);
  });

  it('should have nothing to do with barbarians, or anybody they haven’t met', async (): Promise<void> => {
    const { barbarians, game, player, rival, spy, theirs, at } = await ready();

    expect(hostOf(spy, game) === rival).to.equal(true);
    expect(rivalsOf(player, game).length).to.equal(1);
    game.interactions.register(
      new Contact(player, barbarians, game.rules),
      new Peace(player, barbarians, game.rules)
    );
    expect(rivalsOf(player, game).length).to.equal(1);
    theirs.transfer(barbarians);
    expect(hostOf(spy, game)).to.equal(null);
    expect(at(5, 4) === theirs.tile()).to.equal(true);
    // Whoever has lost everything isn't worth gathering anything against.
    expect(rivalsOf(player, game).length).to.equal(0);
  });

  it('should have nothing to do with strangers', async (): Promise<void> => {
    const { found, game, place, player, rival } = await playOn(
      1,
      () => new Grassland()
    );

    registerDiplomacy(game);
    found(player, 1, 1);
    found(rival, 5, 4);

    const spy = place(Spy, player, 5, 4);

    game.interactions
      .entries()
      .forEach((each) => game.interactions.unregister(each));
    expect(hostOf(spy, game)).to.equal(null);
    expect(rivalsOf(player, game).length).to.equal(0);
  });

  it('should be safe aboard a ship, and likelier caught where nobody has let them in', async (): Promise<void> => {
    const { at, game, luck, player, rival, send, theirs, place } = await play(),
      spy = send(),
      risks = riskOf(spy, rival, game);

    gather(rival, player, 5000, game);
    gather(player, rival, 5000, game);
    expect(riskOf(spy, rival, game)).to.be.greaterThan(risks);
    game.extension(tileOwners).claim(at(5, 5), theirs);

    const galleon = place(Galleon, player, 5, 5) as Unit & ITransport,
      aboard = place(Spy, player, 5, 5);

    galleon.stow(aboard, aboard.tile());
    luck(0);
    lieLow(aboard, game);
    expect(aboard.destroyed()).to.equal(false);

    const closed = chanceOfCapture(
        spy,
        rival,
        defines.ESPIONAGE_SPY_INTERCEPT_MOD,
        game
      ),
      open = chanceOfCapture(
        spy,
        rival,
        defines.ESPIONAGE_SPY_NO_INTRUDE_INTERCEPT_MOD,
        game
      );

    expect(open).to.be.lessThan(closed);
    openBordersBetween(player, rival, game);
    luck((open + closed) / 200);
    lieLow(spy, game);
    expect(spy.destroyed()).to.equal(false);
  });

  it('should have nobody in Anarchy, or settling after it, change their civics again', async (): Promise<void> => {
    const { game, learn, player, rival, spy, targets } = await ready(),
      own = game.extension(playerCivics).forPlayer(rival, []);

    learn(rival, 'BronzeWorking');
    game
      .extension(playerCivics)
      .forPlayer(player, [])
      .change(['Slavery'], 0, 0);
    expect(targets(spy, 'SwitchCivic')).to.eql(['Slavery']);
    own.change(own.civics(), 3, 0);
    expect(targets(spy, 'SwitchCivic')).to.eql([]);
    own.change(own.civics(), 0, 3);
    expect(targets(spy, 'SwitchCivic')).to.eql([]);
  });

  it('should redraw borders by the culture they spread, and work out what a city does without a building', async (): Promise<void> => {
    const { at, game, home, player, rival, send, spy, theirs } = await ready(),
      near = at(4, 4),
      owners = game.extension(tileOwners);

    game.extension(cultureInCities).forPlayer(theirs, player).setCulture(100);
    redraw(game);
    expect(holderOf(near) === rival).to.equal(true);
    // Put right as they're drawn again.
    owners.release(near);
    expect(owners.claim(near, home)).to.equal(true);
    carryOut(spy, 'CityInsertCulture', null, game);
    expect(holderOf(near) === rival).to.equal(true);

    const next = send();

    new Colosseum(theirs, game.rules);

    for (let size = 1; size < 8; size++) {
      game.cityGrowth.getByCity(theirs).grow();
    }

    settle(theirs, game);

    const working = (): number => game.workedTiles.getByCity(theirs).length,
      before = working();

    carryOut(next, 'DestroyBuilding', 'Colosseum', game);
    // One fewer is content enough to work, at once.
    expect(working()).to.be.lessThan(before);
  });

  it('should be over in a city that somebody else has', async (): Promise<void> => {
    const { game, player, theirs } = await ready();

    game.extension(sabotages).forCity(theirs).poison(8);
    theirs.transfer(player);
    expect(game.extension(sabotages).length).to.equal(0);
  });

  it('should be made of what cities make, and kept with how long anybody’s watched for', async (): Promise<void> => {
    const { game, home, player, rival, spy } = await ready(),
      network = game.extension(spyNetworks).forPlayer(player),
      before = network.made();

    game.rules.process(ProcessYield, new Food(0), home, [new Espionage(5)]);
    expect(network.made() - before).to.equal(5);
    carryOut(spy, 'Counterespionage', null, game);

    const until = game.extension(dossiers).of(player, rival)!.watchedUntil(),
      loaded = await reload(game);

    expect(until).to.be.greaterThan(0);
    expect(
      loaded.extension(dossiers).filter((each) => each.watchedUntil() === until)
        .length
    ).to.equal(1);
    expect(
      loaded.extension(spyNetworks).filter((each) => each.made() === 5).length
    ).to.equal(1);
  });

  it('should have a Great Spy used up for a great many points', async (): Promise<void> => {
    const { game, place, player, rival, theirs } = await play(),
      spy = place(GreatSpy, player, 1, 1),
      has = (unit: Unit): boolean => {
        unit.moves().set(1);

        return unit.actions().some((action) => action instanceof Infiltrate);
      };

    expect(has(spy)).to.equal(false);
    spy.setTile(theirs.tile());
    expect(has(spy)).to.equal(true);
    infiltrate(spy, game);
    expect(pointsAgainst(player, rival, game)).to.equal(3000);
    expect(spy.destroyed()).to.equal(true);
  });

  it('should be saved, with what’s been gathered', async (): Promise<void> => {
    const { game, player, rival, spy } = await ready();

    carryOut(spy, 'CityPoisonWater', null, game);
    game.extension(dossiers).open(player, rival).weigh(3);

    const loaded = await reload(game),
      [dossier] = loaded
        .extension(dossiers)
        .filter((each) => each.points() > 0),
      cities: City[] = loaded.cities.entries();

    expect(dossier.points()).to.equal(pointsAgainst(player, rival, game));
    expect(dossier.weight()).to.equal(3);
    expect(
      cities.map(
        (city) => loaded.extension(sabotages).getByCity(city)?.poisoned() ?? 0
      )
    ).to.include(8);
  });
});

describe('where spies go', (): void => {
  it('should be anywhere at all, in nobody’s way', async (): Promise<void> => {
    const { at, game, place, player, rival, theirs } = await play(),
      spy = place(Spy, player, 4, 4),
      goes = (unit: Unit, x: number, y: number): boolean => {
        unit.moves().set(1);

        return unit
          .actions(at(x, y))
          .some((action) => action.constructor.name === 'Move');
      };

    place(Warrior, rival, 5, 4);
    place(Warrior, rival, 4, 3);
    expect([goes(spy, 5, 4), goes(spy, 4, 3)]).to.eql([true, true]);
    spy.setTile(at(4, 3));
    expect(goes(spy, 5, 4)).to.equal(true);

    // Nor does anybody notice them.
    const guard = place(Warrior, rival, 3, 3),
      hidden = place(Spy, player, 3, 4);

    expect(goes(guard, 3, 4)).to.equal(true);
    guard.moves().set(1);
    expect(
      guard.actions(at(3, 4)).map((action) => action.constructor.name)
    ).to.eql(['Move']);
    // Whoever's with them, and can't defend themselves, is another matter.
    game.interactions
      .entries()
      .forEach((each) => game.interactions.unregister(each));
    guard.action(guard.actions(at(3, 4))[0]);
    place(Workers, player, 3, 5);

    const beside = place(Spy, player, 3, 5),
      taken = guard.actions(at(3, 5));

    guard.moves().set(1);
    guard.action(guard.actions(at(3, 5))[0]);
    expect(taken.length).to.equal(0);
    expect(beside.destroyed()).to.equal(false);
    expect(
      game.units
        .getByTile(at(3, 5))
        .some((each) => each.player() === player && each instanceof Workers)
    ).to.equal(false);
    expect(hidden.destroyed()).to.equal(false);
    expect(theirs.destroyed()).to.equal(false);
  });

  it('should be there in a war too, and when a city is fought over', async (): Promise<void> => {
    const { game, luck, player, rival, send } = await play(),
      spy = send();

    goToWar(player, rival, game);
    sendHome(game);
    expect(spy.tile() === game.cities.getByPlayer(rival)[0].tile()).to.equal(
      true
    );
    expect(spy.destroyed()).to.equal(false);

    // Nobody's surprised by one in a war.
    luck(0);
    gather(player, rival, 10000, game);
    gather(rival, player, 10000, game);
    spy.moves().set(1);
    carryOut(spy, 'CityPoisonWater', null, game);
    expect(spy.destroyed()).to.equal(true);
    expect(remembered(game, rival, player, 'SpyCaught')).to.equal(0);
  });

  it('should keep nobody off a tile, nor be told of by who’s turned out', async (): Promise<void> => {
    const { at, game, place, player, rival } = await playOn(),
      goesTo = (): Tile => {
        const unit = place(Warrior, player, 3, 3);

        sendOff([unit], game);

        const to = unit.tile();

        unit.destroy();

        return to;
      },
      to = goesTo(),
      spy = place(Spy, rival, to.x(), to.y());

    expect(goesTo() === to).to.equal(true);
    expect(isForAnimals(at(3, 5), game)).to.equal(true);
    place(Spy, rival, 3, 5);
    expect(isForAnimals(at(3, 5), game)).to.equal(true);
    turnOut([spy], game);
    expect(spy.tile() === to && !spy.destroyed()).to.equal(true);
  });

  it('should stay as they are as a city goes over to somebody else', async (): Promise<void> => {
    const { game, home, place, player, rival, send, theirs } = await play(),
      spy = send(),
      own = place(Spy, rival, 5, 4);

    goToWar(player, rival, game);
    // Near enough to a city of great culture.
    game.extension(cultureStores).forCity(home).add(100000);
    game.extension(cultureOnTiles).add(theirs.tile(), player, 100000);

    // The first time's a warning.
    for (let time = 0; time < 2; time++) {
      const rolls = [0, 0.99];

      (game as any).rng = Object.assign(() => rolls.shift() ?? 0, game.rng);
      game.extension(cityTempers).forCity(theirs).setUnrest(0);
      mayRevolt(theirs, game);
    }

    expect(theirs.player() === player).to.equal(true);
    expect([spy.destroyed(), own.destroyed()]).to.eql([false, false]);
    expect(own.tile() === theirs.tile()).to.equal(true);
  });

  it('should leave nothing behind in a city that’s gone', async (): Promise<void> => {
    const { game, theirs } = await play();

    game.extension(sabotages).forCity(theirs).poison(8);
    theirs.destroy();
    expect(game.extension(sabotages).length).to.equal(0);
  });
});
