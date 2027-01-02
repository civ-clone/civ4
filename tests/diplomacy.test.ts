import Struck from '../nuclear/Rules/Struck';
import { Nuclear } from '../unit/Units';
import { dependenciesOf } from '../diplomacy/lib/dependencies';
import Offer from '@civ-clone/base-diplomacy/Offer';
import {
  answerOffer,
  makeOffer,
  offersPutTo,
  startTurn,
} from '@civ-clone/base-diplomacy/lib/offers';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import PeaceTerm from '@civ-clone/base-deal-term-peace/PeaceTerm';
import Deal from '@civ-clone/core-deal/Deal';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Effect from '@civ-clone/core-rule/Effect';
import { knowsTrading, refusesFor } from '../diplomacy/lib/trading';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { countTrade, goldFor } from '../diplomacy/lib/tradeValue';
import {
  TRADE,
  TURNS,
  WAR_SUCCESS,
  attitudeLevel,
  attitudeOf,
  attitudeReasons,
  levelFor,
} from '../diplomacy/lib/attitude';
import {
  enemiesOf,
  endWar,
  goToWar,
  mayDeclareWar,
  oddsAgainst,
  peaceWorth,
  plan,
  planFor,
  warWorth,
  willTalk,
  plansOf,
  peacePrice,
} from '../diplomacy/lib/wars';
import { remember, remembered, setRemembered } from '@civ-clone/base-attitude';
import { temperOf, usualLeader } from '../diplomacy/lib/leaders';
import { Aztec } from '../civilizations/Civilizations';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../city/Yields';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import Player from '@civ-clone/core-player/Player';
import { Galley, Privateer, Swordman, Warrior } from '../unit/Units';
import { Grassland } from '../world/Terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { areEnemies } from '../diplomacy/lib/enemies';
import { breakOff } from '@civ-clone/core-agreement/agreeing';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { foundReligion } from '../religion/lib/found';
import { haveOpenBorders } from '../diplomacy/lib/borders';
import { leaderTable } from '../civilizations/leaderTable';
import { reload } from './lib/reload';
import { play as shared } from './lib/play';
import { playerReligions } from '../religion/PlayerReligion';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { register } from '../diplomacy/registerRules';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import { Fortified } from '@civ-clone/library-unit/UnitImprovements';
import Unit from '@civ-clone/core-unit/Unit';
import { religionCalled } from '../religion/religionTable';

/** The player and the rival have met and are at peace, each with a city, and are led by those named, if any. */
const play = async (
  { leaders = [] as string[], seed = 1 } = {},
  terrain?: () => Terrain
) => {
  const played = await shared(seed, terrain),
    { found, game, player, rival } = played;

  register(game);
  [player, rival].forEach((each, index) => {
    const known = leaderTable.find(
      ({ entry }) => entry?.key === leaders[index]
    );

    if (known) {
      each.civilization().setLeader(new (known.leader as any)());
    }
  });
  game.interactions.register(
    new Contact(player, rival, game.rules),
    new Peace(player, rival, game.rules)
  );

  // A computer player's turns set off nothing by luck, unless a test says so.
  const luck = (value: number): void => {
    (game as any).rng = Object.assign(() => value, game.rng);
  };

  luck(0.999);

  const more: Player[] = [];

  return {
    ...played,
    luck,
    /** Somebody else joins, with a city, and knows everybody. */
    join: (): Player => {
      const joined = new Player(game.rules),
        others = [player, rival, ...more];

      joined.setCivilization(new Aztec());
      game.players.register(joined);

      const known = new PlayerWorld(joined, played.world, game.rules);

      known.register(...played.world.entries());
      game.playerWorlds.register(known);
      found(joined, 4, more.length * 3 + 1);
      game.interactions.register(
        ...others.flatMap((each) => [
          new Contact(joined, each, game.rules),
          new Peace(joined, each, game.rules),
        ])
      );
      more.push(joined);

      return joined;
    },
    home: found(player, 2, 3),
    theirs: found(rival, 6, 3),
    begin: (by: Player, turns = 1): void => {
      for (let turn = 0; turn < turns; turn++) {
        game.rules.process(TurnStart, by);
        game.turn.increment();
      }
    },
    why: (cause: string, by = player, toward = rival): number =>
      attitudeReasons(by, toward, game).find((each) => each.cause === cause)
        ?.value ?? 0,
  };
};

/** Has the rule called `id` alone see to `args`, if it would. */
const alone = (game: Game, Type: any, id: string, ...args: any[]): void =>
  (game.rules.get(Type) as any[])
    .filter((rule) => rule.id() === `civ4-diplomacy:${id}`)
    .filter((rule) => rule.validate(...args))
    .forEach((rule) => rule.process(...args));

describe('what computer players’ leaders think of each other', (): void => {
  it('should be the worse for a nuclear weapon, to those it hits and whoever wished them no ill', async (): Promise<void> => {
    const { game, join, player, rival, theirs, why } = await play(),
      friend = join(),
      weapon = new (Nuclear as any)(
        null,
        player,
        game.cities.getByPlayer(player)[0].tile(),
        game.rules,
        game.transports
      );

    goToWar(player, rival, game);

    const success = remembered(game, player, rival, WAR_SUCCESS);

    game.rules.process(Struck, weapon, theirs.tile(), [rival]);
    expect(remembered(game, rival, player, 'NukedUs')).to.equal(1);
    expect(remembered(game, friend, player, 'NukedFriend')).to.equal(1);
    expect(remembered(game, friend, player, 'NukedUs')).to.equal(0);
    expect(remembered(game, player, rival, WAR_SUCCESS) - success).to.equal(10);
    expect(why('NukedUs', rival, player)).to.be.below(0);

    // Nobody weeps for somebody they can't abide.
    setRemembered(game, friend, rival, 'DeclaredWar', 50);
    expect(attitudeLevel(friend, rival, game)).to.equal('Furious');
    game.rules.process(Struck, weapon, theirs.tile(), [rival]);
    expect(remembered(game, friend, player, 'NukedFriend')).to.equal(1);
    expect(remembered(game, rival, player, 'NukedUs')).to.equal(2);
  });

  it('should be called by how far it is either way', (): void => {
    expect([-10, -9, -3, -2, 0, 2, 3, 9, 10].map(levelFor)).to.eql([
      'Furious',
      'Annoyed',
      'Annoyed',
      'Cautious',
      'Cautious',
      'Cautious',
      'Pleased',
      'Pleased',
      'Friendly',
    ]);
  });

  it('should begin with who they are, as the table has it', async (): Promise<void> => {
    const { game, player, rival, why } = await play({
      leaders: ['Montezuma', 'Gandhi'],
    });

    expect(temperOf(player).key).to.equal('Montezuma');
    expect(why('leader')).to.equal(
      -1 + why('leader', rival, player) - (temperOf(rival).baseAttitude ?? 0)
    );
    // One's as peaceable as they come, and the other isn't at all.
    expect(why('alike')).to.be.lessThan(-4);
    expect(attitudeOf(player, rival, game)).to.equal(
      attitudeReasons(player, rival, game).reduce(
        (total, { value }) => total + value,
        0
      )
    );
  });

  it('should be the middle of them all for a leader the tables don’t have', async (): Promise<void> => {
    const { player } = await play();

    expect(temperOf(player)).to.equal(usualLeader);
    expect(usualLeader.memoryAttitudePercents?.DeclaredWar).to.equal(-300);
    expect(usualLeader.maxWarRand).to.equal(200);
    // Where it's no number, what most have.
    expect(usualLeader.openBordersRefuseAttitudeThreshold).to.equal('Annoyed');
  });

  it('should count turns of peace, and of war afresh once there’s one', async (): Promise<void> => {
    const { begin, game, player, rival, why } = await play();

    begin(player, 3);
    expect(remembered(game, player, rival, TURNS.peace)).to.equal(3);
    expect(why('war')).to.equal(0);

    goToWar(rival, player, game);
    expect(remembered(game, player, rival, TURNS.peace)).to.equal(0);
    expect(why('war')).to.equal(-3);
    begin(player, 10);
    // Another for each five turns of it.
    expect(why('war')).to.equal(-5);
  });

  it('should count nobody they haven’t met', async (): Promise<void> => {
    const { begin, game, player, rival } = await play();

    game.interactions.unregister(...game.interactions.entries());
    begin(player, 2);
    expect(remembered(game, player, rival, TURNS.war)).to.equal(0);
  });

  it('should be for those of their religion and against those of another', async (): Promise<void> => {
    const { begin, game, player, rival, why } = await play(),
      [buddhism, judaism] = ['Buddhism', 'Judaism'].map(
        (name) => religionCalled(name)!
      ),
      convert = (by: Player, to: typeof buddhism): void =>
        game
          .extension(playerReligions)
          .forPlayer(by)
          .change(game.extension(foundedReligions).byReligion(to.religion), 0);

    foundReligion(player, buddhism, game);
    foundReligion(rival, judaism, game);
    convert(player, buddhism);
    expect(why('same-religion')).to.equal(0);
    expect(why('other-religion')).to.equal(0);
    convert(rival, judaism);
    // One for its being another's, and one more as it began with them.
    expect(why('other-religion')).to.equal(-2);
    convert(rival, buddhism);
    expect(why('same-religion')).to.equal(2);
    begin(player, 10);
    expect(why('same-religion')).to.equal(3);
    convert(rival, judaism);
    begin(player, 4);
    // It wears off as it came.
    expect(remembered(game, player, rival, TURNS.sameReligion)).to.equal(6);
  });

  it('should remember who declared war, and so should the victim’s friends', async (): Promise<void> => {
    const { game, join, player, rival, why } = await play(),
      [friend, other] = [join(), join()],
      holds = (by: Player) =>
        remembered(game, by, player, 'DeclaredWarOnFriend');

    remember(game, friend, rival, 'GiveHelp', 5);
    remember(game, other, rival, 'DeclaredWar', 1);
    goToWar(player, rival, game);
    expect(remembered(game, rival, player, 'DeclaredWar')).to.equal(1);
    expect(why('DeclaredWar', rival, player)).to.equal(-3);
    expect(why('DeclaredWar')).to.equal(0);
    expect(holds(friend)).to.equal(1);
    expect(holds(other)).to.equal(0);
  });

  it('should be for those who fight the same enemy', async (): Promise<void> => {
    const { begin, game, join, player, rival, why } = await play(),
      enemy = join();

    begin(player, 20);
    goToWar(player, enemy, game);
    expect(why('war-together')).to.equal(0);
    goToWar(rival, enemy, game);
    expect(why('war-together')).to.equal(1);
    begin(player, 8);
    expect(why('war-together')).to.equal(2);
    goToWar(rival, player, game);
    expect(why('war-together')).to.equal(0);
  });

  it('should count no war of somebody they’ve yet to meet', async (): Promise<void> => {
    const { begin, game, join, player, rival, why } = await play(),
      stranger = join();

    game.interactions.unregister(
      ...[player, rival].flatMap((each) =>
        game.interactions.getByPlayers(each, stranger)
      )
    );
    expect(why('war-together')).to.equal(0);
    begin(player, 20);
    expect(remembered(game, player, rival, TURNS.sharedWar)).to.equal(0);
    // One of them meets the stranger, and fights them: it's that one's war alone.
    game.interactions.register(new Contact(player, stranger, game.rules));
    goToWar(player, stranger, game);
    expect(areEnemies(player, stranger, game)).to.equal(true);
    expect(why('war-together')).to.equal(0);
  });

  it('should be against somebody doing better, for those who can’t bear it', async (): Promise<void> => {
    const rank = async (ahead: 'player' | 'rival'): Promise<number> => {
      const played = await play({ leaders: ['Montezuma'] });

      played.learn(
        played[ahead],
        'Hunting',
        'Mining',
        'Archery',
        'Writing',
        'Alphabet'
      );
      played.game.turn.increment();

      return played.why('rank');
    };

    expect(await rank('rival')).to.equal(-1);
    expect(await rank('player')).to.equal(0);
  });

  it('should be for somebody else who’s behind, too', async (): Promise<void> => {
    const { game, join, learn, player, rival, why } = await play(),
      [first, second] = [join(), join()];

    [first, second].forEach((each) =>
      learn(
        each,
        ...['Hunting', 'Mining', 'Archery', 'Writing', 'Alphabet'],
        ...['Mathematics', 'Currency', 'Monarchy', 'Philosophy', 'Theology'],
        ...['Paper', 'Education', 'Feudalism', 'Guilds', 'Banking']
      )
    );
    game.turn.increment();
    expect(why('both-behind', player, rival)).to.equal(1);
    expect(why('both-behind', player, first)).to.equal(0);
    expect(why('both-behind', first, second)).to.equal(0);
  });

  it('should be for those at peace with them a long while', async (): Promise<void> => {
    const { begin, player, why } = await play({ leaders: ['Gandhi'] }),
      { atPeaceAttitudeChangeLimit, atPeaceAttitudeDivisor } = temperOf(player);

    expect(atPeaceAttitudeChangeLimit).to.be.greaterThan(0);
    begin(player, atPeaceAttitudeDivisor! - 1);
    expect(why('peace')).to.equal(0);
    begin(player);
    expect(why('peace')).to.equal(1);
  });

  it('should be for those with the civic they like best', async (): Promise<void> => {
    const { game, player, rival, why } = await play({ leaders: ['Gandhi'] }),
      { favoriteCivic, favoriteCivicAttitudeChange } = temperOf(player),
      take = (by: Player): void => {
        const civics = new PlayerCivics(by, []);

        game.extension(playerCivics).register(civics);
        civics.change([favoriteCivic!], 0, 0);
      };

    take(rival);
    expect(why('favourite-civic')).to.equal(0);
    take(player);
    expect(favoriteCivicAttitudeChange).to.be.greaterThan(0);
    expect(why('favourite-civic')).to.equal(favoriteCivicAttitudeChange);
  });

  it('should be against those whose land is beside theirs, and more for what’s lost to them', async (): Promise<void> => {
    const { game, home, player, rival, theirs, why } = await play({
        leaders: ['Montezuma', 'JuliusCaesar'],
      }),
      beside = why('close-borders');

    // Four tenths of four, for being on the same land, and the rest by the tile.
    expect(beside).to.be.lessThan(0);
    home
      .tiles()
      .entries()
      .filter((tile) => tile !== home.tile())
      .forEach((tile) =>
        game.extension(tileOwners).unregister(
          ...game
            .extension(tileOwners)
            .entries()
            .filter((owner) => owner.tile() === tile)
        )
      );
    home
      .tiles()
      .entries()
      .filter((tile) => tile !== home.tile())
      .forEach((tile) => game.extension(tileOwners).claim(tile, theirs));
    expect(why('close-borders')).to.equal(-4);
    // They've as much respect for each other's ways as the one with less.
    expect(why('warmongers')).to.equal(
      Math.min(
        ...[player, rival].map((each) => temperOf(each).warmongerRespect ?? 0)
      )
    );
  });

  it('should be for somebody who gives more than they get, and the less so the longer they’ve known them', async (): Promise<void> => {
    const { game, player, rival, why } = await play(),
      fair = (): number => why('fair-trade');

    countTrade(rival, player, 6, false, game);
    expect(fair()).to.equal(2);
    // It was worth nothing to whoever gave it, and as much back leaves them even.
    expect(why('fair-trade', rival, player)).to.equal(0);
    countTrade(player, rival, 6, false, game);
    expect(fair()).to.equal(0);
    // A gift isn't set against anything.
    countTrade(rival, player, 8, true, game);
    expect(fair()).to.equal(3);
    countTrade(rival, player, 1000, true, game);
    expect(fair()).to.equal(4);
    setRemembered(game, player, rival, TRADE.given, 10);
    game.turn.increment();
    expect(fair()).to.equal(2);
  });

  it('should be against somebody who trades with whoever they like least', async (): Promise<void> => {
    const { game, join, player, rival, why } = await play(),
      [foe, other] = [join(), join()],
      held = (by: Player): number => why('trade-with-our-enemy', by, rival);

    remember(game, foe, player, 'DeclaredWar', 5);
    countTrade(rival, player, 15, false, game);
    expect([held(foe), held(other), held(player)]).to.eql([-1, 0, 0]);
    // All of a gift counts.
    countTrade(rival, player, 10, true, game);
    expect(held(foe)).to.equal(-3);
    // Nor is it held against somebody that the enemy gave them something.
    countTrade(player, rival, 1000, true, game);
    expect(held(foe)).to.equal(-3);
  });

  it('should have only so much gold for somebody, and more of it for whoever they’ve known longer', async (): Promise<void> => {
    const { game, player, rival } = await play({ leaders: ['Saladin'] }),
      { maxGoldTradePercent } = temperOf(player),
      most = (people: number, turns: number): number =>
        Math.floor((people * (turns + 10) * maxGoldTradePercent!) / 100),
      people = game.cities
        .getByPlayer(player)
        .reduce(
          (total, city) => total + game.cityGrowth.getByCity(city).size(),
          0
        );

    expect(goldFor(player, rival, game)).to.equal(most(people, 0));

    for (let turn = 0; turn < 90; turn++) {
      game.turn.increment();
    }

    expect(goldFor(player, rival, game)).to.equal(most(people, 90));
    expect(most(people, 90)).to.be.greaterThan(4);
    remember(game, player, rival, TRADE.goldGiven, 4);
    expect(goldFor(player, rival, game)).to.equal(most(people, 90) - 4);
    remember(game, player, rival, TRADE.goldGiven, 1000);
    expect(goldFor(player, rival, game)).to.equal(0);
  });

  it('should fade by chance, each thing at its own pace', async (): Promise<void> => {
    const { begin, game, luck, player, rival } = await play(),
      left = (cause: string) => remembered(game, player, rival, cause);

    remember(game, player, rival, 'GiveHelp', 2);
    remember(game, player, rival, 'DeclaredWar', 1);
    begin(player);
    expect(left('GiveHelp')).to.equal(2);
    luck(0);
    // Nothing else is to come of that luck.
    game.clients.register(new Client(player));
    begin(player);
    expect(left('GiveHelp')).to.equal(1);
    // The table gives no time to forget this in.
    expect(left('DeclaredWar')).to.equal(1);
  });

  it('should weigh who has the better of a war, by what’s won in it', async (): Promise<void> => {
    const { at, barbarians, game, home, place, player, rival, why } =
        await play(),
      success = (by: Player, over: Player) =>
        remembered(game, by, over, WAR_SUCCESS);

    goToWar(rival, player, game);

    const ours = place(Swordman, player, 4, 3),
      warrior = place(Warrior, rival, 5, 3);

    alone(game, BattleFought, 'unit/battle-fought/war-success', ours, warrior, {
      unit: () => ours,
    } as any);
    expect(success(player, rival)).to.equal(4);
    alone(game, BattleFought, 'unit/battle-fought/war-success', ours, warrior, {
      unit: () => warrior,
    } as any);
    expect(success(player, rival)).to.equal(7);
    expect(why('lost-war')).to.equal(0);
    expect(why('lost-war', rival, player)).to.equal(-1);

    // Nobody knows whose a Privateer is.
    alone(
      game,
      BattleFought,
      'unit/battle-fought/war-success',
      place(Privateer, player, 8, 3),
      place(Galley, rival, 8, 4),
      { unit: () => null } as any
    );
    expect(success(player, rival)).to.equal(7);

    alone(
      game,
      BattleFought,
      'unit/battle-fought/war-success',
      ours,
      place(Warrior, barbarians, 5, 4),
      { unit: () => ours } as any
    );
    expect(success(player, barbarians)).to.equal(0);

    game.rules.process(Captured, home, rival, player, null as any);
    expect(success(rival, player)).to.equal(10);
    expect(at(4, 3)).to.equal(ours.tile());
  });

  it('should hold a city razed against whoever did it', async (): Promise<void> => {
    const { found, game, home, player, rival } = await play();

    goToWar(rival, player, game);
    foundReligion(player, religionCalled('Buddhism')!, game);
    game
      .extension(playerReligions)
      .forPlayer(player)
      .change(game.extension(foundedReligions).entries()[0], 0);

    const take = (city: City, captor: Player, loser: Player): void => {
      game.rules.process(Captured, city, captor, loser, null as any);
    };

    // One of any size is only taken.
    const second = found(player, 2, 5);

    while (game.cityGrowth.getByCity(second).size() < 3) {
      game.cityGrowth.getByCity(second).grow();
    }

    take(second, rival, player);
    expect(second.destroyed()).to.equal(false);
    expect(remembered(game, player, rival, 'RazedCity')).to.equal(0);

    take(home, rival, player);
    expect(home.destroyed()).to.equal(true);
    expect(remembered(game, player, rival, 'RazedCity')).to.equal(1);
    // Where their religion began, too.
    expect(remembered(game, player, rival, 'RazedHolyCity')).to.equal(1);
  });

  it('should hold nothing for or against anybody who’s gone', async (): Promise<void> => {
    const { begin, game, player, rival } = await play();

    begin(player, 2);
    plan(player, rival, 'total', game);
    game.rules.process(Defeated, rival, null as any);
    expect(remembered(game, player, rival, TURNS.peace)).to.equal(0);
    expect(planFor(player, rival, game)).to.equal(null);
  });
});

describe('wars computer players choose', (): void => {
  /** The player feels badly enough about the rival to fight, and is stronger. */
  const setUp = async (options = {}) => {
    const played = await play(options),
      { game, place, player, rival } = played;

    remember(game, player, rival, 'DeclaredWar', 4);
    [1, 2, 3, 4, 5].forEach(() => place(Swordman, player, 2, 3));
    expect(oddsAgainst(player, rival, game)).to.be.lessThan(0.6);

    return played;
  };

  /** Luck that lets each thing through, but for what a leader's nerve is worth. */
  const daring = (
    game: any,
    aim: 'joined' | 'limited' | 'total' = 'total'
  ): void => {
    // Above a quarter, and then which kind of war, each asked about in turn: the shared dice are read in order.
    const rolls = [
      0.3,
      0.3,
      ...{
        total: [0],
        limited: [0.99, 0],
        joined: [0.99, 0.99, 0],
      }[aim],
      0.99,
    ];
    let next = 0;

    game.rng = Object.assign(() => rolls[next++] ?? 0.99, game.rng);
  };

  it('should be planned for a while, and then declared', async (): Promise<void> => {
    const { begin, game, luck, player, rival } = await setUp();

    plan(player, rival, 'total', game);
    begin(player, 9);
    expect(areEnemies(player, rival, game)).to.equal(false);
    begin(player, 2);
    expect(areEnemies(player, rival, game)).to.equal(true);
    expect(enemiesOf(player, game).includes(rival)).to.equal(true);
    // What it's fighting for it still is.
    expect(planFor(player, rival, game)?.aim()).to.equal('total');
    luck(0.999);
  });

  it('should be with somebody near, disliked and no stronger', async (): Promise<void> => {
    const { game, home, player, rival } = await setUp();

    daring(game);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(planFor(player, rival, game)?.aim()).to.equal('total');
    expect(warWorth(player, rival, game)).to.be.greaterThan(0);
    expect(home.player()).to.equal(player);
  });

  it('should be for what’s at hand, or with others already at it, as luck has it', async (): Promise<void> => {
    const chosen = async (
      aim: 'joined' | 'limited',
      change: (played: Awaited<ReturnType<typeof setUp>>) => void = () => {}
    ) => {
      const played = await setUp(),
        { game, player, rival } = played;

      change(played);
      daring(game, aim);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      return planFor(player, rival, game)?.aim() ?? null;
    };

    expect(await chosen('limited')).to.equal('limited');
    expect(
      await chosen('joined', ({ game, join, rival }) =>
        goToWar(join(), rival, game)
      )
    ).to.equal('joined');
    // Nobody's at it to join.
    expect(await chosen('joined')).to.equal(null);
    // A person they'd have no way to make peace with isn't chosen.
    expect(
      await chosen('limited', ({ game, rival }) =>
        game.clients.register(new Client(rival))
      )
    ).to.equal(null);
  });

  it('should be dropped by somebody attacked first', async (): Promise<void> => {
    const { game, player, rival } = await setUp();

    plan(player, rival, 'total', game);
    plan(rival, player, 'limited', game);
    goToWar(rival, player, game);
    expect(planFor(player, rival, game)).to.equal(null);
    expect(planFor(rival, player, game)?.aim()).to.equal('limited');
    endWar(player, rival, game);
    expect(planFor(rival, player, game)).to.equal(null);
  });

  it('should be had enough of only after a good while', async (): Promise<void> => {
    const overAfter = async (
      turns: number,
      change: (game: Game, rival: Player) => void = () => {}
    ): Promise<boolean> => {
      const { game, luck, player, rival } = await setUp();

      plan(player, rival, 'limited', game);
      goToWar(player, rival, game);
      [
        [player, rival],
        [rival, player],
      ].forEach(([one, other]) =>
        setRemembered(game, one, other, TURNS.war, 50)
      );
      Array.from({ length: turns }, () => game.turn.increment());
      change(game, rival);
      luck(0);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      return !areEnemies(player, rival, game);
    };

    expect(await overAfter(35)).to.equal(false);
    expect(await overAfter(36)).to.equal(true);
    // A person has to be asked.
    expect(
      await overAfter(36, (game, rival) =>
        game.clients.register(new Client(rival))
      )
    ).to.equal(false);
  });

  it('should not be with a friend, nor with anybody much stronger', async (): Promise<void> => {
    const wars = async (
      change: (played: Awaited<ReturnType<typeof setUp>>) => void
    ) => {
      const played = await setUp(),
        { game, player, rival } = played;

      change(played);
      daring(game);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      return planFor(player, rival, game) !== null;
    };

    expect(await wars(() => {})).to.equal(true);
    expect(
      await wars(({ game, player, rival }) =>
        remember(game, player, rival, 'GiveHelp', 40)
      )
    ).to.equal(false);
    expect(
      await wars(({ place, rival }) =>
        Array.from({ length: 12 }, () => place(Swordman, rival, 6, 3))
      )
    ).to.equal(false);
    // Nor while it can barely pay for what it has.
    expect(
      await wars(
        ({ game, player }) =>
          game.playerTradeRates.getByPlayer(player) &&
          Array.from(
            { length: 60 },
            () =>
              new (Warrior as any)(
                null,
                player,
                game.cities.getByPlayer(player)[0].tile(),
                game.rules
              )
          )
      )
    ).to.equal(false);
    // One a person has is theirs to choose.
    expect(
      await wars(({ game, player }) =>
        game.clients.register(new Client(player))
      )
    ).to.equal(false);
  });

  it('should not wait for one with a person to end', async (): Promise<void> => {
    const { game, join, player, rival } = await setUp(),
      person = join();

    game.clients.register(new Client(person));
    goToWar(person, player, game);
    daring(game);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(planFor(player, rival, game)?.aim()).to.equal('total');
  });

  it('should be with a person, too, who has a way to ask for peace', async (): Promise<void> => {
    const chosen = async (talks: boolean) => {
      const { game, join, player, rival } = await setUp();

      game.clients.register(new Client(rival));

      if (talks) {
        game.rules.register(
          new MayOpenTalks(
            'test:may-open-talks',
            new Effect((by: Player, to: Player): boolean => by === rival)
          )
        );
      }

      daring(game);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      const first = planFor(player, rival, game)?.aim() ?? null,
        other = join();

      // One it can be asked to end keeps it from any other, as one with a computer player does.
      goToWar(rival, player, game);
      plansOf(player, game).forEach((each) =>
        game.interactions.unregister(each)
      );
      daring(game);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      return [first, planFor(player, other, game)?.aim() ?? null];
    };

    expect(await chosen(false)).to.eql([null, 'total']);
    expect(await chosen(true)).to.eql(['total', null]);
  });

  it('should not be kept from for ever by a person who never ends one', async (): Promise<void> => {
    const { game, join, player, rival } = await setUp(),
      person = join(),
      chooses = (turns: number): string | null => {
        setRemembered(game, player, person, TURNS.war, turns);
        daring(game);
        alone(game, TurnStart, 'player/turn-start/wars', player);

        return planFor(player, rival, game)?.aim() ?? null;
      };

    game.clients.register(new Client(person));
    game.rules.register(
      new MayOpenTalks('test:may-open-talks', new Effect((): boolean => true))
    );
    // One it chose, which it still has in mind.
    plan(player, person, 'total', game);
    goToWar(player, person, game);

    expect(chooses(39)).to.equal(null);
    expect(chooses(40)).to.equal('total');
  });

  it('should be for two people to end between themselves', async (): Promise<void> => {
    const { game, player, rival } = await setUp(),
      dependencies = dependenciesOf(game);

    goToWar(player, rival, game);

    const offer = makeOffer(
      dependencies,
      new Deal(
        player,
        rival,
        new PeaceTerm(player, rival),
        new PeaceTerm(rival, player)
      )
    ) as Offer;

    await startTurn(dependencies, rival);
    expect(offersPutTo(dependencies, rival)[0] === offer).to.equal(true);
    await answerOffer(dependencies, offer, true);
    expect(areEnemies(player, rival, game)).to.equal(false);
  });

  it('should have a price, from whoever has more to lose', async (): Promise<void> => {
    const { game, player, rival } = await setUp();

    goToWar(player, rival, game);

    const before = peacePrice(player, rival, game);

    setRemembered(game, player, rival, WAR_SUCCESS, 100);

    const price = peacePrice(player, rival, game);

    expect(price).to.be.greaterThan(Math.max(0, before));
    expect(peacePrice(rival, player, game)).to.equal(0 - price);
  });

  it('should go on, and may end, with somebody who has no city left', async (): Promise<void> => {
    const { begin, game, luck, player, rival, theirs } = await setUp();

    plan(player, rival, 'total', game);
    goToWar(player, rival, game);
    Array.from({ length: 60 }, () =>
      [player, rival].forEach((each) => begin(each))
    );
    theirs.destroy(null);
    luck(0.999);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(planFor(player, rival, game)?.aim()).to.equal('total');
    luck(0);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(areEnemies(player, rival, game)).to.equal(false);
  });

  it('should need a land in common, but for one for all they have', async (): Promise<void> => {
    const chosen = async (aim: 'joined' | 'limited' | 'total') => {
      const { game, home, join, player, rival } = await setUp();

      goToWar(join(), rival, game);
      // An island each.
      (game.landMasses as any).getByTile = (tile: unknown) =>
        tile === home.tile() ? 'ours' : 'theirs';
      daring(game, aim);
      alone(game, TurnStart, 'player/turn-start/wars', player);

      return planFor(player, rival, game)?.aim() ?? null;
    };

    expect(await chosen('limited')).to.equal(null);
    expect(await chosen('joined')).to.equal(null);
    expect(await chosen('total')).to.equal('total');
  });

  it('should take more nerve to join than to begin', async (): Promise<void> => {
    const chosen = async (aim: 'joined' | 'limited' | 'total') => {
      const { game, join, player, rival } = await setUp();

      goToWar(join(), rival, game);

      // Somebody it takes 85 in a hundred to fight.
      const probs = usualLeader.noWarAttitudeProbs as any,
        level = attitudeLevel(player, rival, game),
        before = probs[level];

      try {
        probs[level] = 85;
        daring(game, aim);
        alone(game, TurnStart, 'player/turn-start/wars', player);
      } finally {
        probs[level] = before;
      }

      return planFor(player, rival, game)?.aim() ?? null;
    };

    expect(await chosen('total')).to.equal('total');
    expect(await chosen('limited')).to.equal('limited');
    expect(await chosen('joined')).to.equal(null);
  });

  it('should be thought better of if they’ve become friends meanwhile', async (): Promise<void> => {
    const { begin, game, player, rival } = await setUp();

    plan(player, rival, 'limited', game);
    remember(game, player, rival, 'GiveHelp', 40);
    begin(player, 7);
    expect(areEnemies(player, rival, game)).to.equal(false);
    expect(planFor(player, rival, game)).to.equal(null);
  });

  it('should be thought better of if they’ve grown too strong meanwhile', async (): Promise<void> => {
    const { begin, game, place, player, rival } = await setUp();

    plan(player, rival, 'limited', game);
    Array.from({ length: 12 }, () => place(Swordman, rival, 6, 3));
    begin(player, 7);
    expect(areEnemies(player, rival, game)).to.equal(false);
    expect(planFor(player, rival, game)).to.equal(null);
  });

  it('should be worth more the less they’re liked', async (): Promise<void> => {
    const { game, player, rival } = await play(),
      before = warWorth(player, rival, game);

    expect(attitudeLevel(player, rival, game)).to.equal('Pleased');
    remember(game, player, rival, 'DeclaredWar', 6);
    expect(attitudeLevel(player, rival, game)).to.equal('Furious');
    expect(warWorth(player, rival, game)).to.equal(before * 8);
  });

  it('should be worth more the nearer what there is to gain', async (): Promise<void> => {
    const { found, game, player, rival } = await play(),
      before = warWorth(player, rival, game);

    found(player, 5, 5);
    expect(warWorth(player, rival, game)).to.be.greaterThan(before);
  });

  it('should be talked about later by whoever chose it', async (): Promise<void> => {
    const { game, player, rival } = await play(),
      wait = usualLeader.refuseToTalkWarThreshold!,
      after = (turns: number): boolean => {
        setRemembered(game, player, rival, TURNS.war, turns);

        return willTalk(player, rival, game);
      };

    goToWar(player, rival, game);
    expect(after(wait - 1)).to.equal(false);
    expect(after(wait)).to.equal(true);
    plan(player, rival, 'total', game);
    expect(after(2 * wait - 1)).to.equal(false);
    expect(after(2 * wait)).to.equal(true);
  });

  it('should make peace worth more to whoever has more to lose, and is losing', async (): Promise<void> => {
    const { found, game, place, player, rival } = await play(),
      worth = (): number => peaceWorth(player, rival, game);

    place(Swordman, player, 2, 3);
    place(Swordman, rival, 6, 3);
    goToWar(rival, player, game);

    // A city's, and nothing between them.
    expect(worth()).to.equal(25);
    remember(game, rival, player, WAR_SUCCESS, 4);
    expect(worth()).to.equal(65);
    found(player, 2, 5);
    expect(worth()).to.be.greaterThan(80);

    const before = worth();

    place(Swordman, rival, 6, 3);
    expect(worth()).to.be.greaterThan(before);
  });

  it('should be talked about sooner by whoever’s losing', async (): Promise<void> => {
    const { begin, game, player, rival } = await play();

    goToWar(rival, player, game);
    begin(player, 4);
    expect(willTalk(player, rival, game)).to.equal(false);
    remember(game, rival, player, WAR_SUCCESS, 40);
    expect(willTalk(player, rival, game)).to.equal(true);
  });

  it('should not end while either won’t talk', async (): Promise<void> => {
    for (const keen of [0, 1]) {
      const { begin, game, luck, player, rival } = await play(),
        sides = [player, rival],
        other = sides[1 - keen];

      goToWar(rival, player, game);
      begin(sides[keen], 20);
      expect(willTalk(sides[keen], other, game)).to.equal(true);
      expect(willTalk(other, sides[keen], game)).to.equal(false);
      luck(0);
      alone(game, TurnStart, 'player/turn-start/wars', player);
      expect(areEnemies(player, rival, game)).to.equal(true);
    }
  });

  it('should end for all they have where whoever needs peace more has too little', async (): Promise<void> => {
    const { begin, game, luck, place, player, rival } = await play(),
      gold = (each: Player) =>
        game.playerTreasuries.getByPlayerAndType(each, Gold);

    [1, 2, 3, 4, 5, 6].forEach(() => place(Swordman, player, 2, 3));
    goToWar(rival, player, game);
    remember(game, player, rival, WAR_SUCCESS, 20);
    Array.from({ length: 20 }, () =>
      [player, rival].forEach((each) => begin(each))
    );
    gold(player).set(0);
    gold(rival).set(7);
    luck(0);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(areEnemies(player, rival, game)).to.equal(false);
    expect([player, rival].map((each) => gold(each).value())).to.deep.equal([
      7, 0,
    ]);
  });

  it('should not be declared again for ten turns after a peace', async (): Promise<void> => {
    const { begin, game, player, rival } = await play();

    expect(mayDeclareWar(player, rival, game)).to.equal(true);
    goToWar(player, rival, game);
    expect(mayDeclareWar(player, rival, game)).to.equal(false);
    endWar(player, rival, game);
    expect(areEnemies(player, rival, game)).to.equal(false);
    expect(mayDeclareWar(rival, player, game)).to.equal(false);
    begin(rival, 9);
    expect(mayDeclareWar(rival, player, game)).to.equal(false);
    begin(rival);
    expect(mayDeclareWar(rival, player, game)).to.equal(true);
  });

  it('should end once both will talk, with whoever needs it more paying', async (): Promise<void> => {
    const { begin, game, luck, place, player, rival } = await play(),
      gold = (each: Player) =>
        game.playerTreasuries.getByPlayerAndType(each, Gold);

    [1, 2, 3, 4, 5, 6].forEach(() => place(Swordman, player, 2, 3));
    goToWar(rival, player, game);
    [player, rival].forEach((each) => gold(each).set(1000));
    luck(0);
    begin(player);
    // Nobody's ready to hear of it yet.
    expect(willTalk(player, rival, game)).to.equal(false);
    expect(areEnemies(player, rival, game)).to.equal(true);
    luck(0.999);
    Array.from({ length: 20 }, () =>
      [player, rival].forEach((each) => begin(each))
    );
    expect(willTalk(player, rival, game)).to.equal(true);

    const before = gold(rival).value() + gold(player).value();

    luck(0);
    alone(game, TurnStart, 'player/turn-start/wars', player);
    expect(areEnemies(player, rival, game)).to.equal(false);
    expect(gold(rival).value() + gold(player).value()).to.equal(before);
    expect(gold(player).value()).to.be.greaterThan(gold(rival).value());
  });
});

describe('an attack on somebody at peace', (): void => {
  const setUp = async () => {
    const played = await play({}, () => new Grassland()),
      { at, game, place, player, rival } = played;

    return {
      ...played,
      attacker: place(Swordman, player, 4, 5),
      offered: (unit: Unit, x: number, y: number): string[] =>
        unit.actions(at(x, y)).map(({ constructor }) => constructor.name),
      order: (unit: Unit, name: string, x: number, y: number): void =>
        unit.action(
          unit
            .actions(at(x, y))
            .find(({ constructor }) => constructor.name === name)!
        ),
      held: (): number => remembered(game, rival, player, 'DeclaredWar'),
      won: (by: Player, from: Player): number =>
        remembered(game, by, from, WAR_SUCCESS),
    };
  };

  it('should be a war declared, that its first blow counts in', async (): Promise<void> => {
    const { attacker, begin, game, held, order, place, player, rival, won } =
      await setUp();

    begin(rival, 12);
    place(Warrior, rival, 5, 5);
    attacker.setDamage(0);
    (game as any).rng = Object.assign(() => 0, game.rng);
    order(attacker, 'SneakAttack', 5, 5);
    expect(areEnemies(player, rival, game)).to.equal(true);
    expect(held()).to.equal(1);
    expect(remembered(game, rival, player, TURNS.peace)).to.equal(0);
    expect(won(player, rival) + won(rival, player)).to.be.oneOf([3, 4]);
  });

  it('should be one whoever wins it', async (): Promise<void> => {
    const { at, attack, game, held, luck, place, player, rival, won } =
        await setUp(),
      loser = place(Warrior, player, 4, 5);

    place(Swordman, rival, 5, 5);
    luck(0);
    attack(loser, at(5, 5));
    expect(loser.destroyed()).to.equal(true);
    expect(areEnemies(player, rival, game)).to.equal(true);
    expect(held()).to.equal(1);
    expect(remembered(game, player, rival, 'DeclaredWar')).to.equal(0);
    expect(won(rival, player)).to.equal(3);
  });

  it('should be one where there’s nobody to fight', async (): Promise<void> => {
    const { found, game, held, order, place, player, rival, won } =
      await setUp();

    found(rival, 6, 5);
    order(place(Swordman, player, 5, 5), 'SneakCaptureCity', 6, 5);
    expect(areEnemies(player, rival, game)).to.equal(true);
    expect(held()).to.equal(1);
    expect(won(player, rival)).to.equal(10);
  });

  it('should be one on their land, as soon as it’s walked onto', async (): Promise<void> => {
    const { at, attacker, game, held, order, player, rival, theirs } =
      await setUp();

    game.extension(tileOwners).claim(at(5, 5), theirs);
    order(attacker, 'SneakMove', 5, 5);
    expect(areEnemies(player, rival, game)).to.equal(true);
    expect(held()).to.equal(1);
  });

  it('should wait for ten turns after a war', async (): Promise<void> => {
    const { attacker, begin, game, offered, place, player, rival } =
      await setUp();

    place(Warrior, rival, 5, 5);
    goToWar(rival, player, game);
    endWar(player, rival, game);
    begin(player, 9);
    expect(offered(attacker, 5, 5).join()).not.to.match(/Attack|Sneak/);
    begin(player);
    expect(offered(attacker, 5, 5)).to.include('SneakAttack');
  });

  it('should wait on their land and in their cities, too', async (): Promise<void> => {
    const { at, attacker, found, game, offered, place, player, rival, theirs } =
        await setUp(),
      besieger = place(Swordman, player, 5, 5);

    found(rival, 6, 5);
    game.extension(tileOwners).claim(at(4, 4), theirs);
    goToWar(rival, player, game);
    endWar(player, rival, game);
    expect(offered(besieger, 6, 5)).not.to.include('SneakCaptureCity');
    expect(offered(attacker, 4, 4)).not.to.include('SneakMove');
    expect(offered(attacker, 4, 4)).to.include('AbortMove');
    // Ten turns on, with everything where it was.
    setRemembered(game, player, rival, TURNS.peace, 10);
    expect(offered(besieger, 6, 5)).to.include('SneakCaptureCity');
    expect(offered(attacker, 4, 4)).to.include('SneakMove');
  });
});

describe('what’s traded', (): void => {
  it('should be known to whoever has learnt the advance for it', async (): Promise<void> => {
    const { game, learn, player, rival } = await play(),
      known = (by: Player) =>
        (
          [
            'openBordersTrading',
            'techTrading',
            'goldTrading',
            'mapTrading',
            'defensivePactTrading',
          ] as const
        ).filter((what) => knowsTrading(by, what, game));

    expect(known(player)).to.eql([]);
    learn(player, 'Alphabet', 'Currency');
    expect(known(player)).to.eql(['techTrading', 'goldTrading']);
    learn(player, 'Writing', 'Paper', 'MilitaryTradition');
    expect(known(player)).to.have.length(5);
    expect(known(rival)).to.eql([]);
  });

  it('should be refused to somebody a leader feels no better about than its own limit', async (): Promise<void> => {
    const { game, player, rival } = await play(),
      what = 'techRefuseAttitudeThreshold',
      at = (memory: 'GiveHelp' | 'DeclaredWar', times: number): boolean => {
        setRemembered(game, player, rival, 'GiveHelp', 0);
        setRemembered(game, player, rival, 'DeclaredWar', 0);
        setRemembered(game, player, rival, memory, times);

        return refusesFor(player, rival, what, game);
      };

    expect(at('DeclaredWar', 20)).to.equal(true);
    expect(at('GiveHelp', 40)).to.equal(false);
  });
});

describe('open borders between computer players', (): void => {
  const setUp = async () => {
    const played = await play(),
      { game, learn, player } = played;

    learn(player, 'Writing');

    return {
      ...played,
      meet: (): void =>
        alone(game, TurnStart, 'player/turn-start/open-borders', player),
    };
  };

  it('should open once one of them has Writing, and both would', async (): Promise<void> => {
    const { begin, game, luck, meet, player, rival, why } = await setUp();

    luck(0);
    meet();
    expect(haveOpenBorders(player, rival, game)).to.equal(true);
    expect(game.extension(agreements).length).to.equal(1);
    luck(0.999);
    begin(player, 25);
    expect(why('open-borders')).to.equal(1);
    // It goes on for as long as they both like.
    expect(haveOpenBorders(player, rival, game)).to.equal(true);
  });

  it('should stay closed without it, or where a person has to be asked', async (): Promise<void> => {
    const without = await play();

    without.luck(0);
    without.begin(without.player);
    expect(
      haveOpenBorders(without.player, without.rival, without.game)
    ).to.equal(false);

    const { game, luck, meet, player, rival } = await setUp();

    game.clients.register(new Client(rival));
    luck(0);
    meet();
    expect(haveOpenBorders(player, rival, game)).to.equal(false);
  });

  it('should stay closed to those a leader can’t stand', async (): Promise<void> => {
    const openedTo = async (level: string, grudges: number) => {
      const { game, luck, meet, player, rival } = await setUp();

      remember(game, player, rival, 'DeclaredWar', grudges);
      expect(attitudeLevel(player, rival, game)).to.equal(level);
      luck(0);
      meet();

      return haveOpenBorders(player, rival, game);
    };

    expect(await openedTo('Cautious', 1)).to.equal(true);
    expect(await openedTo('Annoyed', 3)).to.equal(false);
  });

  it('should stay closed unless both would, or to whoever closed them before', async (): Promise<void> => {
    const openedAfter = async (
      change: (played: Awaited<ReturnType<typeof setUp>>) => void
    ) => {
      const played = await setUp(),
        { game, luck, meet, player, rival } = played;

      change(played);
      luck(0);
      meet();

      return haveOpenBorders(player, rival, game);
    };

    expect(
      await openedAfter(({ game, player, rival }) =>
        remember(game, rival, player, 'DeclaredWar', 3)
      )
    ).to.equal(false);
    expect(
      await openedAfter(({ game, player, rival }) => {
        remember(game, player, rival, 'CancelledOpenBorders', 1);
        expect(
          ['Furious', 'Annoyed'].includes(attitudeLevel(player, rival, game))
        ).to.equal(false);
      })
    ).to.equal(false);
  });

  it('should close to somebody they mean to fight, who’ll remember it', async (): Promise<void> => {
    const { game, luck, meet, player, rival } = await setUp();

    luck(0);
    meet();
    plan(player, rival, 'total', game);
    meet();
    // Not until the ten turns they agreed are up.
    expect(haveOpenBorders(player, rival, game)).to.equal(true);
    Array.from({ length: 10 }, () => game.turn.increment());
    meet();
    expect(haveOpenBorders(player, rival, game)).to.equal(false);
    expect(remembered(game, rival, player, 'CancelledOpenBorders')).to.equal(1);
    expect(remembered(game, player, rival, 'CancelledOpenBorders')).to.equal(0);
    // It's no promise broken, which everybody would trust them the less for.
    expect(game.extension(brokenAgreements).brokenBy(player)).to.have.length(0);
  });

  it('should end when there’s a war, which nobody broke them off for', async (): Promise<void> => {
    const { game, luck, meet, player, rival } = await setUp();

    luck(0);
    meet();
    goToWar(rival, player, game);
    expect(haveOpenBorders(player, rival, game)).to.equal(false);
    expect(remembered(game, player, rival, 'CancelledOpenBorders')).to.equal(0);
  });
});

describe('a game saved and loaded', (): void => {
  it('should have its units dug in as they were', async (): Promise<void> => {
    const { game, place, player } = await play({}, () => new Grassland()),
      unit = place(Warrior, player, 4, 5),
      dug = (each: Game): number =>
        each.unitImprovements
          .entries()
          .filter((improvement) => improvement instanceof Fortified).length;

    game.unitImprovements.register(new Fortified(unit));

    const before = dug(game);

    expect(dug(reload(game, register))).to.equal(before);
    expect(before).to.be.greaterThan(0);
  });

  it('should have everybody feel, and mean to do, as they did', async (): Promise<void> => {
    const { begin, game, player, rival } = await play(
      {},
      () => new Grassland()
    );

    begin(player, 3);
    remember(game, player, rival, 'DeclaredWar', 2);
    plan(player, rival, 'limited', game);

    const loaded = reload(game, register),
      [ours, theirs] = [player, rival].map(
        (each) =>
          loaded.players.entries().find((other) => other.id() === each.id())!
      );

    expect(remembered(loaded, ours, theirs, TURNS.peace)).to.equal(3);
    expect(attitudeReasons(ours, theirs, loaded)).to.eql(
      attitudeReasons(player, rival, game)
    );
    expect(planFor(ours, theirs, loaded)?.aim()).to.equal('limited');
    expect(planFor(ours, theirs, loaded)?.value()).to.equal(
      planFor(player, rival, game)?.value()
    );
  });

  it('should have those at war still at it, and a peace still sworn', async (): Promise<void> => {
    const { begin, game, join, player, rival } = await play(
        {},
        () => new Grassland()
      ),
      third = join();

    goToWar(player, rival, game);
    goToWar(player, third, game);
    begin(player, 3);
    endWar(player, third, game);

    const loaded = reload(game, register),
      [ours, theirs, other] = [player, rival, third].map(
        (each) =>
          loaded.players.entries().find((known) => known.id() === each.id())!
      );

    expect(areEnemies(ours, theirs, loaded)).to.equal(true);
    expect(remembered(loaded, ours, theirs, TURNS.war)).to.equal(3);
    expect(areEnemies(ours, other, loaded)).to.equal(false);
    expect(mayDeclareWar(ours, other, loaded)).to.equal(false);
  });
});
