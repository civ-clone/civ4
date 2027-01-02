import {
  PEACE_PROMISED,
  attitudeReasons,
  worstEnemyOf,
} from '../diplomacy/lib/attitude';
import {
  OfferRefused,
  answerOffer,
  endTurn,
  makeOffer,
  offersPutTo,
  startTurn,
} from '@civ-clone/base-diplomacy/lib/offers';
import { approach, takeAnswers } from '../approaches/lib/approach';
import {
  endWar,
  goToWar,
  isPeaceSworn,
  mayDeclareWar,
  plan,
  planFor,
  plansOf,
} from '../diplomacy/lib/wars';
import { remember, remembered, setRemembered } from '@civ-clone/base-attitude';
import { AdvanceTerm } from '@civ-clone/base-deal-term-advance/AdvanceTerm';
import Approach, { ApproachKind } from '../approaches/Approach';
import { Aztec } from '../civilizations/Civilizations';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Deal from '@civ-clone/core-deal/Deal';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../city/Yields';
import { Grassland } from '../world/Terrains';
import Effect from '@civ-clone/core-rule/Effect';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import * as Traits from '@civ-clone/library-civilization/Traits';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { Swordman } from '../unit/Units';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { advanceOf } from '../science/advanceTable';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import { usualLeader } from '../diplomacy/lib/leaders';
import { areEnemies } from '../diplomacy/lib/enemies';
import { assetsOf } from '../power/lib/power';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { dependenciesOf } from '../diplomacy/lib/dependencies';
import { expect } from 'chai';
import { foundReligion } from '../religion/lib/found';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { hasCivic } from '../civics/lib/civics';
import { haveOpenBorders } from '../diplomacy/lib/borders';
import { leaderTable } from '../civilizations/leaderTable';
import { makeAgreement } from '@civ-clone/core-agreement/agreeing';
import { playerCivics } from '../civics/PlayerCivics';
import { playerReligions } from '../religion/PlayerReligion';
import { register } from '../approaches/registerRules';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { reload } from './lib/reload';
import { religionCalled } from '../religion/religionTable';
import { play as shared } from './lib/play';
import { stateReligionOf } from '../religion/lib/religions';
import { temperOf } from '../diplomacy/lib/leaders';

/** A person, and the leader `called` who has met them and is at peace with them, each with a city. */
const play = async (called = 'Washington', seed = 1, hasTalks = true) => {
  const played = await shared(seed, () => new Grassland()),
    { found, game, player: person, rival: leader, world } = played,
    dependencies = dependenciesOf(game);

  registerDiplomacy(game);
  register(game);

  // As the Deals add-on has it: a way for somebody to ask for a war to end.
  if (hasTalks) {
    game.rules.register(
      new MayOpenTalks('test:may-open-talks', new Effect((): boolean => true))
    );
  }

  game.clients.register(new Client(person));

  const known = leaderTable.find(({ entry }) => entry?.key === called)!;

  leader.civilization().setLeader(new (known.leader as any)());
  game.interactions.register(
    new Contact(person, leader, game.rules),
    new Peace(person, leader, game.rules)
  );

  // What's said of a leader, and no more than `only`, whatever it's like.
  const temper = temperOf(leader),
    luck = (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    };

  luck(0);

  return {
    ...played,
    dependencies,
    home: found(person, 2, 3),
    leader,
    luck,
    person,
    temper,
    theirs: found(leader, 6, 3),
    /** What the leader comes with of `why` alone, if anything. */
    comesWith: (why: ApproachKind): Approach | null => {
      const { contactRands } = temper;

      (temper as any).contactRands = { [why]: contactRands?.[why] };

      try {
        return approach(leader, person, game);
      } finally {
        (temper as any).contactRands = contactRands;
      }
    },
    /** The person's turn, in which they say so to what's put to them, or nothing at all. */
    says: async (accepted: boolean | null): Promise<void> => {
      await startTurn(dependencies, person);

      for (const offer of accepted === null
        ? []
        : offersPutTo(dependencies, person)) {
        await answerOffer(dependencies, offer, accepted === true);
      }

      endTurn(dependencies, person);
      game.turn.increment();
      takeAnswers(leader, game);
    },
    join: (x = 4, y = 1): Player => {
      const joined = new Player(game.rules);

      joined.setCivilization(new Aztec());
      game.players.register(joined);

      const seen = new PlayerWorld(joined, world, game.rules);

      seen.register(...world.entries());
      game.playerWorlds.register(seen);
      found(joined, x, y);
      game.interactions.register(
        ...[person, leader].flatMap((each) => [
          new Contact(joined, each, game.rules),
          new Peace(joined, each, game.rules),
        ])
      );

      return joined;
    },
    treasury: (of: Player) =>
      game.playerTreasuries.getByPlayerAndType(of, Gold),
    thinks: (cause: string): number => remembered(game, leader, person, cause),
  };
};

const termsOf = (offer: Approach | null): string[] =>
  offer
    ?.deal()
    .terms()
    .map((term) => term.constructor.name) ?? [];

/** The leader has more soldiers than the person could stand up to. */
const arms = ({ leader, place }: Awaited<ReturnType<typeof play>>): void => {
  for (let index = 0; index < 4; index++) {
    place(Swordman, leader, 6, 3);
  }
};

/** `game`, saved and loaded, with what its leaders are like, where computer players go by it. */
const loadedAgain = (game: Game): Game => {
  const traits = Object.values(Traits).filter(
    (trait): trait is any => typeof trait === 'function'
  );

  game.classes.register(...traits);

  return reload(game, (each): void => {
    each.classes.register(...traits);
    registerDiplomacy(each);
    register(each);
  });
};

describe('leaders who come to people of their own accord', (): void => {
  it('should ask for an advance, and remember whether they were given it', async (): Promise<void> => {
    const played = await play(),
      { comesWith, game, leader, learn, person, says, thinks } = played;

    learn(person, 'Mysticism');
    // Nobody can trade one yet.
    expect(comesWith('AskForHelp')).to.equal(null);
    learn(person, 'Writing', 'Alphabet');

    const asked = comesWith('AskForHelp');

    expect(asked?.why()).to.equal('AskForHelp');
    expect([asked!.by() === leader, asked!.to() === person]).to.eql([
      true,
      true,
    ]);
    expect(termsOf(asked)).to.eql(['AdvanceTerm']);

    const [term] = asked!.deal().terms() as AdvanceTerm[];

    expect(term.from() === person).to.equal(true);
    await says(true);
    expect(
      game.playerResearch.getByPlayer(leader).completed(term.advance())
    ).to.equal(true);
    expect([
      thinks('GiveHelp'),
      thinks('RefusedHelp'),
      thinks('TradedTechToUs'),
    ]).to.eql([1, 0, 1]);
    expect(mayDeclareWar(leader, person, game)).to.equal(false);
    expect(mayDeclareWar(person, leader, game)).to.equal(false);

    // Nor does it come again for a while.
    expect(comesWith('AskForHelp')).to.equal(null);
  });

  it('should hold it against those who refuse, or say nothing', async (): Promise<void> => {
    for (const answer of [false, null]) {
      const { comesWith, game, leader, learn, person, says, thinks } =
        await play();

      learn(person, 'Mysticism', 'Writing', 'Alphabet');
      expect(comesWith('AskForHelp')).to.not.equal(null);
      await says(answer);
      expect([thinks('GiveHelp'), thinks('RefusedHelp')]).to.eql([0, 1]);
      expect(mayDeclareWar(leader, person, game)).to.equal(true);
    }
  });

  it('should hold nothing against them where it couldn’t be done any more', async (): Promise<void> => {
    const { comesWith, learn, leader, person, says, thinks } = await play(),
      asked = (learn(person, 'Mysticism', 'Writing', 'Alphabet'),
      comesWith('AskForHelp'))!,
      [term] = asked.deal().terms() as AdvanceTerm[];

    learn(leader, term.advance().name);
    await says(true);
    expect(asked.outcome()).to.equal('lapsed');
    expect([thinks('GiveHelp'), thinks('RefusedHelp')]).to.eql([0, 0]);
  });

  it('should come as often as its own numbers have it, with one thing at a time', async (): Promise<void> => {
    const {
      comesWith,
      dependencies,
      game,
      leader,
      learn,
      luck,
      person,
      says,
      temper,
    } = await play();

    learn(person, 'Mysticism', 'Writing', 'Alphabet');
    luck(1 / temper.contactRands!.AskForHelp);
    expect(comesWith('AskForHelp')).to.equal(null);
    luck(0);
    expect(comesWith('AskForHelp')).to.not.equal(null);
    expect(approach(leader, person, game)).to.equal(null);
    await says(false);

    for (let turn = 2; turn < temper.contactDelays!.AskForHelp; turn++) {
      game.turn.increment();
    }

    expect(comesWith('AskForHelp')).to.equal(null);
    game.turn.increment();
    expect(comesWith('AskForHelp')).to.not.equal(null);
    expect(offersPutTo(dependencies, person)).to.eql([]);
  });

  it('should give an advance to somebody it cares for who has far less', async (): Promise<void> => {
    const { comesWith, game, leader, learn, person, place, says, thinks } =
      await play();

    learn(leader, 'Writing', 'Alphabet', 'Mysticism', 'Meditation', 'Hunting');
    for (let index = 0; index < 10; index++) {
      place(Swordman, person, 2, 3);
    }

    // Not to those as well off as itself, however fond it is of them.
    expect(assetsOf(person, game)).to.be.greaterThan(
      assetsOf(leader, game) / 2
    );
    setRemembered(game, leader, person, 'GiveHelp', 20);
    expect(comesWith('GiveHelp')).to.equal(null);
    setRemembered(game, leader, person, 'GiveHelp', 0);

    for (let index = 0; index < 60; index++) {
      place(Swordman, leader, 6, 3);
    }

    expect(assetsOf(person, game)).to.be.lessThan(assetsOf(leader, game) / 2);
    // It has nothing to ask of somebody with so little.
    learn(person, 'TheWheel');
    expect(comesWith('AskForHelp')).to.equal(null);
    // Not to anybody.
    expect(comesWith('GiveHelp')).to.equal(null);
    setRemembered(game, leader, person, 'GiveHelp', 20);

    const gift = comesWith('GiveHelp');

    expect(termsOf(gift)).to.eql(['AdvanceTerm']);

    const [term] = gift!.deal().terms() as AdvanceTerm[];

    expect(term.from() === leader).to.equal(true);
    await says(false);
    // There's nothing to hold against them.
    expect([thinks('GiveHelp'), thinks('RefusedHelp')]).to.eql([20, 0]);
  });

  it('should demand gold of somebody weaker it doesn’t care for, as much as they could do without', async (): Promise<void> => {
    const played = await play('Montezuma'),
      { comesWith, game, leader, learn, person, says, thinks, treasury } =
        played;

    treasury(person).add(500 as any);
    learn(person, 'Writing', 'Alphabet', 'Currency');
    while (game.turn.value() < 200) {
      game.turn.increment();
    }

    // It's no stronger than they are.
    expect(comesWith('DemandTribute')).to.equal(null);
    arms(played);

    // Nor of anybody it's fond of.
    setRemembered(game, leader, person, 'AcceptedReligion', 30);
    expect(comesWith('DemandTribute')).to.equal(null);
    setRemembered(game, leader, person, 'AcceptedReligion', 0);

    const before = [person, leader].map((each) => treasury(each).value()),
      demand = comesWith('DemandTribute');

    expect(termsOf(demand)).to.eql(['GoldTerm']);

    const amount = (demand!.deal().terms()[0] as any).amount();

    // Three for a city and half the turns gone by, in tens.
    expect(amount).to.equal(100);
    await says(true);
    expect([person, leader].map((each) => treasury(each).value())).to.eql([
      before[0] - amount,
      before[1] + amount,
    ]);
    expect(thinks('AcceptDemand')).to.equal(1);
    expect(isPeaceSworn(leader, person, game)).to.equal(true);
    expect(remembered(game, leader, person, PEACE_PROMISED)).to.equal(
      // From the turn it was given.
      game.turn.value() - 1 + 10
    );
  });

  it('should demand an advance that somebody else has too, but not while it gets ready for a war', async (): Promise<void> => {
    const played = await play('Montezuma'),
      { comesWith, game, join, leader, learn, person } = played,
      third = join();

    arms(played);
    learn(person, 'Writing', 'Alphabet', 'Mysticism');
    expect(comesWith('DemandTribute')).to.equal(null);
    learn(third, 'Mysticism');
    plan(leader, person, 'limited', game);
    expect(comesWith('DemandTribute')).to.equal(null);
    game.interactions.unregister(planFor(leader, person, game)!);

    const demand = comesWith('DemandTribute');

    expect(
      (demand!.deal().terms() as AdvanceTerm[]).map(
        (term) => term.advance().name
      )
    ).to.eql(['Mysticism']);
  });

  it('should go to war over a demand refused, or get ready for one, or leave it', async (): Promise<void> => {
    for (const [value, war, planned, held] of [
      [0, true, true, 0],
      [0.3, false, true, 1],
      [0.99, false, false, 1],
    ] as [number, boolean, boolean, number][]) {
      const played = await play('Montezuma'),
        { comesWith, game, join, leader, learn, luck, person, says, temper } =
          played,
        { demandRebukedSneakProb, demandRebukedWarProb } = temper;

      Object.assign(temper, {
        demandRebukedSneakProb: 40,
        demandRebukedWarProb: 25,
      });
      arms(played);
      learn(person, 'Writing', 'Alphabet', 'Mysticism');
      learn(join(), 'Mysticism');
      expect(comesWith('DemandTribute')).to.not.equal(null);
      luck(value);
      await says(false);
      Object.assign(temper, { demandRebukedSneakProb, demandRebukedWarProb });
      expect(
        [
          areEnemies(leader, person, game),
          planFor(leader, person, game) !== null,
          remembered(game, leader, person, 'RejectedDemand'),
        ],
        `where the dice say ${value}`
      ).to.eql([war, planned, held]);
    }
  });

  it('should demand nothing where a war couldn’t be ended', async (): Promise<void> => {
    const played = await play('Montezuma', 1, false),
      { comesWith, join, learn, person } = played;

    arms(played);
    learn(person, 'Writing', 'Alphabet', 'Mysticism');
    learn(join(), 'Mysticism');
    expect(comesWith('DemandTribute')).to.equal(null);
  });

  it('should keep the peace from the moment it’s given what it asked for, whatever it had planned', async (): Promise<void> => {
    for (const accepted of [true, false]) {
      const played = await play(),
        { comesWith, dependencies, game, leader, learn, luck, person, thinks } =
          played;

      arms(played);
      learn(person, 'Mysticism', 'Writing', 'Alphabet');
      plan(leader, person, 'limited', game);

      for (let turn = 0; turn < 10; turn++) {
        game.turn.increment();
      }

      const asked = comesWith('AskForHelp')!;

      await startTurn(dependencies, person);
      await answerOffer(dependencies, asked, accepted);
      expect(mayDeclareWar(person, leader, game)).to.equal(!accepted);
      endTurn(dependencies, person);
      game.turn.increment();
      luck(0.999);
      game.rules.process(TurnStart, leader);
      expect([areEnemies(leader, person, game), thinks('GiveHelp')]).to.eql([
        !accepted,
        accepted ? 1 : 0,
      ]);
    }
  });

  it('should get ready for no second war where it had one in mind', async (): Promise<void> => {
    const played = await play('Montezuma'),
      { comesWith, game, join, leader, learn, luck, person, says } = played;

    arms(played);
    learn(person, 'Writing', 'Alphabet', 'Mysticism');
    learn(join(), 'Mysticism');
    expect(comesWith('DemandTribute')).to.not.equal(null);
    plan(leader, person, 'total', game);
    luck(0);
    await says(false);
    expect(plansOf(leader, game).map((each) => each.aim())).to.eql(['total']);
  });

  it('should be given nothing once there’s a war', async (): Promise<void> => {
    const { comesWith, dependencies, game, leader, learn, person, thinks } =
      await play();

    learn(person, 'Mysticism', 'Writing', 'Alphabet');

    const asked = comesWith('AskForHelp')!;

    await startTurn(dependencies, person);
    goToWar(person, leader, game);
    expect(await answerOffer(dependencies, asked, true)).to.equal('lapsed');
    expect([thinks('GiveHelp'), thinks(PEACE_PROMISED)]).to.eql([0, 0]);
  });

  it('should have them take up its religion', async (): Promise<void> => {
    const { comesWith, game, leader, person, says, thinks } = await play(),
      buddhism = religionCalled('Buddhism')!;

    foundReligion(leader, buddhism, game);

    const religion = game
      .extension(foundedReligions)
      .byReligion(buddhism.religion)!;

    game.extension(playerReligions).forPlayer(leader).change(religion, 0);
    expect(stateReligionOf(leader, game)).to.equal(buddhism);
    // None of their cities has it.
    expect(comesWith('ReligionPressure')).to.equal(null);
    game.cities
      .getByPlayer(person)
      .forEach((city) =>
        game.extension(cityPressures).add(city, religion, 1000)
      );

    const asked = comesWith('ReligionPressure');

    expect(termsOf(asked)).to.eql(['ConvertTerm']);
    await says(true);
    expect(stateReligionOf(person, game)).to.equal(buddhism);
    expect(thinks('AcceptedReligion')).to.equal(1);
  });

  it('should have them take up the civic it likes best', async (): Promise<void> => {
    const { comesWith, game, leader, learn, person, says, temper, thinks } =
        await play('Gandhi'),
      favourite = temper.favoriteCivic!,
      has = (player: Player): boolean =>
        hasCivic(player, ({ key }) => key === favourite, game);

    expect(comesWith('CivicPressure')).to.equal(null);
    learn(
      leader,
      'Democracy',
      'Liberalism',
      'Fascism',
      'Communism',
      'Constitution',
      'CodeOfLaws'
    );
    game
      .extension(playerCivics)
      .forPlayer(leader, [])
      .change([favourite], 0, 0);
    expect(has(leader)).to.equal(true);
    expect(comesWith('CivicPressure')).to.equal(null);
    learn(
      person,
      'Democracy',
      'Liberalism',
      'Fascism',
      'Communism',
      'Constitution',
      'CodeOfLaws'
    );
    expect(termsOf(comesWith('CivicPressure'))).to.eql(['AdoptCivicTerm']);
    await says(true);
    expect(has(person)).to.equal(true);
    expect(thinks('AcceptedCivic')).to.equal(1);
  });

  it('should have them join a war of its own, which the other side remembers it for', async (): Promise<void> => {
    const { comesWith, game, join, leader, person, says, thinks } =
        await play(),
      third = join();

    expect(comesWith('JoinWar')).to.equal(null);
    goToWar(third, leader, game);
    remember(game, leader, person, 'DeclaredWar', 1);
    expect(comesWith('JoinWar')).to.equal(null);
    setRemembered(game, leader, person, 'HiredWarAlly', 1);
    setRemembered(game, leader, person, 'DeclaredWar', 0);
    expect(comesWith('JoinWar')).to.equal(null);
    setRemembered(game, leader, person, 'HiredWarAlly', 0);
    setRemembered(game, leader, person, 'DeclaredWar', 0);

    const asked = comesWith('JoinWar');

    expect((asked!.deal().terms()[0] as any).against() === third).to.equal(
      true
    );
    await says(true);
    expect(areEnemies(person, third, game)).to.equal(true);
    expect(thinks('AcceptedJoinWar')).to.equal(1);
    // That's no promise of peace, as giving it something is.
    expect(thinks(PEACE_PROMISED)).to.equal(0);
    expect(remembered(game, third, leader, 'HiredWarAlly')).to.equal(1);
    expect(
      attitudeReasons(third, leader, game).some(
        ({ cause, value }) => cause === 'HiredWarAlly' && value < 0
      )
    ).to.equal(true);
  });

  it('should have them join no war that’s over, nor on anybody who’s gone', async (): Promise<void> => {
    for (const ends of [
      (game: Game, leader: Player, third: Player): void =>
        endWar(leader, third, game),
      (game: Game, leader: Player, third: Player): void =>
        game.players.unregister(third),
    ]) {
      const { comesWith, game, join, leader, person, says, thinks } =
          await play(),
        third = join();

      goToWar(third, leader, game);
      expect(comesWith('JoinWar')).to.not.equal(null);
      ends(game, leader, third);
      await says(true);
      expect(areEnemies(person, third, game)).to.equal(false);
      expect([thinks('AcceptedJoinWar'), thinks('DeniedJoinWar')]).to.eql([
        0, 0,
      ]);
    }
  });

  it('should ask nobody into a war they couldn’t end', async (): Promise<void> => {
    const { comesWith, game, join, leader } = await play(
      'Washington',
      1,
      false
    );

    goToWar(join(), leader, game);
    expect(comesWith('JoinWar')).to.equal(null);
  });

  it('should take gold spent since it was demanded for a refusal, unless it’s come to war', async (): Promise<void> => {
    for (const isWar of [false, true]) {
      const played = await play('Montezuma'),
        {
          comesWith,
          game,
          leader,
          learn,
          luck,
          person,
          says,
          thinks,
          treasury,
        } = played;

      arms(played);
      treasury(person).add(500 as any);
      learn(person, 'Writing', 'Alphabet', 'Currency');
      while (game.turn.value() < 200) {
        game.turn.increment();
      }

      expect(termsOf(comesWith('DemandTribute'))).to.eql(['GoldTerm']);
      luck(0.99);
      treasury(person).subtract(treasury(person).value() as any);
      if (isWar) {
        goToWar(person, leader, game);
      }

      await says(true);
      expect([thinks('AcceptDemand'), thinks('RejectedDemand')]).to.eql([
        0,
        isWar ? 0 : 1,
      ]);
    }
  });

  it('should leave as long between visits where the leader isn’t one of its own', (): void => {
    expect(Object.keys(usualLeader.contactDelays ?? {})).to.eql(
      Object.keys(usualLeader.contactRands ?? {})
    );
    expect(usualLeader.contactDelays?.AskForHelp).to.be.above(0);
  });

  it('should have them break off what they’ve agreed with whoever it likes least', async (): Promise<void> => {
    const { comesWith, game, join, leader, person, says, thinks } =
        await play(),
      third = join();

    makeAgreement(
      game,
      new Deal(
        person,
        third,
        new RightOfPassageTerm(person, third),
        new RightOfPassageTerm(third, person)
      )
    );
    expect(worstEnemyOf(leader, game)).to.equal(null);
    expect(comesWith('StopTrading')).to.equal(null);
    setRemembered(game, leader, third, 'RazedCity', 20);
    expect(worstEnemyOf(leader, game) === third).to.equal(true);
    expect(termsOf(comesWith('StopTrading'))).to.eql(['StopTradingTerm']);
    expect(haveOpenBorders(person, third, game)).to.equal(true);
    await says(true);
    expect(
      game.extension(agreements).getByPlayers(person, third)
    ).to.have.length(0);
    expect(thinks('AcceptedStopTrading')).to.equal(1);
    expect([
      remembered(game, third, person, 'StoppedTrading'),
      remembered(game, third, leader, 'HiredTradeEmbargo'),
    ]).to.eql([1, 1]);
    expect(comesWith('StopTrading')).to.equal(null);
  });

  it('should have nobody join a war on those they’ve never met', async (): Promise<void> => {
    const { comesWith, game, join, leader, person } = await play(),
      third = join();

    goToWar(third, leader, game);
    game.interactions.unregister(
      ...game.interactions.getByPlayers(person, third)
    );
    expect(comesWith('JoinWar')).to.equal(null);
  });

  it('should demand more of somebody at war, who has more put by', async (): Promise<void> => {
    const played = await play('Montezuma'),
      { comesWith, game, join, learn, person, treasury } = played;

    treasury(person).add(500 as any);
    learn(person, 'Writing', 'Alphabet', 'Currency');
    while (game.turn.value() < 200) {
      game.turn.increment();
    }

    arms(played);
    goToWar(join(), person, game);
    expect(
      (comesWith('DemandTribute')!.deal().terms()[0] as any).amount()
    ).to.equal(150);
  });

  it('should not ask them to break off with itself', async (): Promise<void> => {
    const { comesWith, game, leader, person } = await play();

    makeAgreement(
      game,
      new Deal(
        person,
        leader,
        new RightOfPassageTerm(person, leader),
        new RightOfPassageTerm(leader, person)
      )
    );
    setRemembered(game, leader, person, 'RazedCity', 20);
    expect(worstEnemyOf(leader, game) === person).to.equal(true);
    expect(comesWith('StopTrading')).to.equal(null);
  });

  it('should leave what two people may offer each other as it was', async (): Promise<void> => {
    const { dependencies, game, join, learn, person } = await play(),
      other = join();

    game.clients.register(new Client(other));
    learn(person, 'Mysticism', 'Writing', 'Alphabet');
    const { failure, reason } = makeOffer(
      dependencies,
      new Deal(
        person,
        other,
        new AdvanceTerm(person, other, advanceOf('Mysticism'))
      )
    ) as OfferRefused;

    expect([reason, failure?.reason]).to.eql(['deal', 'unavailable']);
  });

  it('should offer to open borders both ways', async (): Promise<void> => {
    const { comesWith, game, leader, learn, person, says } = await play();

    expect(comesWith('OpenBorders')).to.equal(null);
    learn(leader, 'Writing');
    expect(termsOf(comesWith('OpenBorders'))).to.eql([
      'RightOfPassageTerm',
      'RightOfPassageTerm',
    ]);
    await says(true);
    expect(haveOpenBorders(leader, person, game)).to.equal(true);
    expect(comesWith('OpenBorders')).to.equal(null);
  });

  it('should come to nobody at war, and to no computer player', async (): Promise<void> => {
    const { dependencies, game, leader, learn, person, join } = await play(),
      third = join();

    learn(person, 'Mysticism', 'Writing', 'Alphabet');
    learn(third, 'Mysticism', 'Writing', 'Alphabet');
    expect(approach(leader, third, game)).to.equal(null);
    goToWar(leader, person, game);
    expect(approach(leader, person, game)).to.equal(null);

    // Nor is a computer player offered anything outside talks, which would never be answered.
    expect(
      (
        makeOffer(
          dependencies,
          new Deal(person, third, new RightOfPassageTerm(person, third))
        ) as OfferRefused
      ).reason
    ).to.equal('may-not-offer');
  });

  it('should come as its turn starts, and be there still in a game loaded again', async (): Promise<void> => {
    const { dependencies, game, leader, learn, person } = await play();

    learn(person, 'Mysticism', 'Writing', 'Alphabet');
    game.rules.process(TurnStart, person);
    game.rules.process(TurnStart, leader);

    const put = async (each: Game): Promise<Approach[]> => {
      const who = each.players
        .entries()
        .find((player) => player.civilization().constructor.name === 'Roman')!;

      await startTurn(dependenciesOf(each), who);

      return offersPutTo(dependenciesOf(each), who) as Approach[];
    };
    const loaded = loadedAgain(game),
      [before] = await put(game),
      [after] = await put(loaded);

    expect(before.why()).to.equal('AskForHelp');
    expect(after).to.be.instanceOf(Approach);
    expect(after.why()).to.equal(before.why());
    expect(termsOf(after)).to.eql(termsOf(before));
    expect(dependencies.turn.value()).to.equal(loaded.turn.value());
  });

  it('should have what it asks of them answered as well in a game loaded again', async (): Promise<void> => {
    const { comesWith, game, join, leader, person } = await play(),
      third = join();

    goToWar(third, leader, game);
    expect(comesWith('JoinWar')).to.not.equal(null);

    const loaded = loadedAgain(game),
      dependencies = dependenciesOf(loaded),
      [theirs, , other] = loaded.players
        .entries()
        .filter((player) =>
          ['Roman', 'Arabian', 'Aztec'].includes(
            player.civilization().constructor.name
          )
        );

    // Who plays whom is for whatever loads the game to say.
    loaded.clients.register(new Client(theirs));
    await startTurn(dependencies, theirs);

    const [asked] = offersPutTo(dependencies, theirs);

    expect(await answerOffer(dependencies, asked, true)).to.equal('accepted');
    expect(areEnemies(theirs, other, loaded)).to.equal(true);
  });
});
