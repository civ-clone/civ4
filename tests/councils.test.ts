import { serve, setFree } from '../vassals/lib/become';
import { register as registerVassals } from '../vassals/registerRules';
import { Arabian, Aztec, Greek, Roman } from '../civilizations/Civilizations';
import { BuddhistTemple } from '../buildings/Buildings';
import { voteCalled } from '../councils/lib/inForce';
import { ApostolicPalace, UnitedNations } from '../buildings/Wonders';
import { Choice } from '@civ-clone/base-council/Ballot';
import {
  ManhattanProject,
  StrategicDefenceInitiative,
} from '../projects/Projects';
import {
  PROPOSE,
  canBeDone,
  mayDefy,
  motionsFor,
  mayBePut,
} from '../councils/lib/kinds';
import Motion, {
  About,
  motions,
  resolutions,
} from '@civ-clone/base-council/Motion';
import { Road } from '../improvements/TileImprovements';
import { Nuclear, Warrior } from '../unit/Units';
import { askPerson, Outcome, sit } from '../councils/lib/sessions';
import { PlayerCivics, playerCivics } from '../civics/PlayerCivics';
import {
  castVote,
  choiceOf,
  motionsBefore,
  put,
} from '@civ-clone/base-council/voting';
import { foundReligion } from '../religion/lib/found';
import { religionCalled } from '../religion/religionTable';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Council, { councils } from '@civ-clone/base-council/Council';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import { Production } from '../world/Yields';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { TURNS, WAR_SUCCESS, attitudeLevel } from '../diplomacy/lib/attitude';
import { areEnemies } from '../diplomacy/lib/enemies';
import { civicCalled } from '../civics/lib/civics';
import { civicWorth } from '../computer-player/lib/civicWorth';
import { buildingWorth } from '../computer-player/lib/buildingWorth';
import { knownBuilding } from '../buildings/buildingTable';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { chamberOf } from '../councils/lib/chamber';
import { cityStrains } from '@civ-clone/base-city-strain/CityStrain';
import { religionsIn } from '../religion/lib/religions';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { civicAnger } from '../civics/lib/anger';
import { computerVote } from '../councils/lib/computerVote';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { goToWar } from '../diplomacy/lib/wars';
import { hasMet } from '../diplomacy/lib/hasMet';
import { haveOpenBorders } from '../diplomacy/lib/borders';
import { openBordersBetween } from '../diplomacy/Rules/Player/openBorders';
import { play as playOn } from './lib/play';
import { playerReligions } from '../religion/PlayerReligion';
import { projectsDone } from '../projects/ProjectRegistry';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { register as registerGameEnd } from '../game-end/registerRules';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { reload } from './lib/reload';
import { remember, remembered, setRemembered } from '@civ-clone/base-attitude';
import { routesIn, routesOf } from '../trade/lib/routes';

/** One who says what they've been told to. */
class Delegate extends Client {
  public asked: { choices: any[]; data: any; key: string }[] = [];
  public says: (key: string, choices: any[], data: any) => any = () =>
    'abstain';

  chooseFromList(meta: any): Promise<any> {
    const choices = meta.choices().map((choice: any) => choice.value()),
      asked = { choices, data: meta.data(), key: meta.key() };

    // Of an advance they're owed, say, the first will do.
    if (!asked.key.startsWith('council.')) {
      return Promise.resolve(choices[0]);
    }

    this.asked.push(asked);

    return Promise.resolve(this.says(asked.key, choices, asked.data));
  }
}

/** Four who've yet to meet, with a city each, of which the first is a person's and has the United Nations. */
const play = async (Seat: any = UnitedNations) => {
  const played = await playOn(1, () => new Grassland(), {
      columns: 19,
      rows: 9,
    }),
    { found, game, player: person, rival, world } = played;

  registerDiplomacy(game);

  const client = new Delegate(person);

  game.clients.register(client);

  const [third, fourth] = [Aztec, Greek].map((Civilization) => {
      const joined = new Player(game.rules),
        seen = new PlayerWorld(joined, world, game.rules);

      joined.setCivilization(new Civilization());
      game.players.register(joined);
      seen.register(...world.entries());
      game.playerWorlds.register(seen);

      return joined;
    }),
    everybody = [person, rival, third, fourth],
    cities = everybody.map((player, index) => found(player, 2 + index * 5, 4)),
    grow = (size: number, ...of: City[]): void =>
      of.forEach((city) => {
        const growth = game.cityGrowth.getByCity(city);

        while (growth.size() < size) {
          growth.grow();
        }
      }),
    told: [string, Motion, Outcome | undefined][] = [],
    seat = new Seat(cities[0], game.rules);

  grow(5, ...cities);
  everybody.forEach((player) => {
    const civics = new PlayerCivics(player, []);

    game
      .extension(playerCivics)
      .unregister(
        ...game
          .extension(playerCivics)
          .filter((each) => each.player() === player)
      );
    game.extension(playerCivics).register(civics);
  });
  (['council:decided', 'council:cancelled'] as const).forEach((event) =>
    game.engine.on(event as any, (motion: Motion, outcome: Outcome) =>
      told.push([
        event,
        motion,
        event === 'council:decided' ? outcome : undefined,
      ])
    )
  );

  const council = (): Council => game.extension(councils).entries()[0],
    chamber = () => chamberOf(council(), game),
    pass = (turns = 1): void => {
      for (let turn = 0; turn < turns; turn++) {
        game.turn.increment();
        sit(game);
      }
    },
    before = (): Motion[] => motionsBefore(council().name(), game);

  return {
    ...played,
    before,
    chamber,
    cities,
    client,
    council,
    everybody,
    fourth,
    grow,
    pass,
    person,
    rival,
    seat,
    third,
    told,
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
    /** The person's turn starts, and they've answered whatever they're asked. */
    begin: async (): Promise<void> => {
      game.rules.process(TurnStart, person);
      await new Promise((resolve) => setTimeout(resolve, 5));
    },
    /** A council that has nothing before it, and nothing due for a good while. */
    quiet: (head: Player | null = null): void => {
      sit(game);
      before().forEach((motion) => game.extension(motions).unregister(motion));
      council().setHead(head);
      council().setHeadDue(4);
      council().setDue(1000);
      told.length = 0;
    },
    /** Has everybody say `choices` to a motion, in their order, and what came of it. */
    decide: (
      kind: string,
      about: About = {},
      ...choices: Choice[]
    ): Outcome | undefined => {
      const motion = new Motion(
        council().name(),
        kind,
        game.turn.value(),
        about
      );

      put(motion, game);
      everybody.forEach((player, index) =>
        castVote(motion, player, choices[index] ?? 'yes', game)
      );
      sit(game);

      return told.find(([, each]) => each === motion)?.[2];
    },
    /** How `player`, no person, would vote. */
    thinks: (player: Player, kind: string, about: About = {}): Choice =>
      computerVote(
        player,
        new Motion(council().name(), kind, game.turn.value(), about),
        chamber(),
        game
      ),
    /** What the council's head could put to it. */
    may: (): string[] => [
      ...new Set(motionsFor(chamber(), game).map((motion) => motion.kind())),
    ],
  };
};

describe('councils', (): void => {
  it('should sit once the United Nations stands, and choose who heads it', async (): Promise<void> => {
    const {
      before,
      begin,
      client,
      council,
      everybody,
      fourth,
      game,
      pass,
      person,
      rival,
      seat,
      third,
      told,
    } = await play();

    remember(game, third, rival, 'DeclaredWar', 4);
    remember(game, third, person, 'DeclaredWar', 4);
    remember(game, fourth, rival, 'DeclaredWar', 4);
    remember(game, fourth, person, 'DeclaredWar', 4);
    game.cityImprovements.unregister(seat);
    pass();
    expect(before()).to.eql([]);
    expect(hasMet(rival, third, game)).to.equal(false);

    game.cityImprovements.register(seat);
    pass();
    expect([council().name(), council().basis()]).to.eql(['Un', null]);

    // They all meet there, if they hadn't yet.
    everybody.forEach((player) =>
      everybody
        .filter((other) => other !== player)
        .forEach((other) => expect(hasMet(player, other, game)).to.equal(true))
    );

    const [election] = before();

    expect(election.kind()).to.equal('SecretaryGeneral');
    // Who has the United Nations stands, and of the others the one with the most people.
    expect(choiceOf(election, rival, game) === rival).to.equal(true);
    expect(choiceOf(election, third, game) === 'abstain').to.equal(true);
    expect(choiceOf(election, person, game)).to.equal(null);

    setRemembered(game, third, person, 'DeclaredWar', 0);
    remember(game, third, person, 'GiveHelp', 3);
    client.says = (key, [first]) => first;
    await begin();
    expect(client.asked.map(({ key }) => key)).to.eql(['council.vote']);
    expect(client.asked[0].choices.length).to.equal(3);
    expect(client.asked[0].choices[0] === person).to.equal(true);
    expect(client.asked[0].choices[1] === rival).to.equal(true);
    expect({
      ...client.asked[0].data,
      motion: client.asked[0].data.motion === election,
    }).to.eql({
      council: 'Un',
      motion: true,
      needed: 8,
      possible: 20,
      votes: 5,
    });
    // Nor are they asked again once they've said.
    await begin();
    expect(client.asked.length).to.equal(1);

    pass();
    // Five each, of the eight it takes.
    expect(told.length).to.equal(1);
    expect([told[0][2]!.passed, told[0][2]!.needed]).to.eql([false, 8]);
    expect(council().head()).to.equal(null);

    // With nobody to head it, it tries again the next time it sits.
    pass(4);
    expect(before()).to.eql([]);
    pass();

    const [again] = before();

    expect(again.kind()).to.equal('SecretaryGeneral');
    expect(choiceOf(again, third, game) === person).to.equal(true);
    await begin();
    pass();
    expect(told[1][2]!.passed).to.equal(true);
    expect(told[1][2]!.winner === person).to.equal(true);
    expect(council().head() === person).to.equal(true);
    expect(council().headDue()).to.equal(4);
    expect(remembered(game, person, third, 'VotedForUs')).to.equal(1);
    expect(remembered(game, person, person, 'VotedForUs')).to.equal(0);
  });

  it('should wait two turns for an answer, and no longer', async (): Promise<void> => {
    const { before, pass, told } = await play();

    pass();
    expect(before().length).to.equal(1);
    pass();
    expect(before().length).to.equal(1);
    pass();
    expect(before()).to.eql([]);
    expect(told.length).to.equal(1);
    expect(
      told[0][2]!.votes.map(({ choice }) =>
        typeof choice === 'string' ? choice : 'somebody'
      )
    ).to.eql(['abstain', 'somebody', 'somebody', 'somebody']);
  });

  it('should stop sitting once it has nowhere to, and go on from there if it has again', async (): Promise<void> => {
    const { before, cities, council, game, pass, person, seat } = await play();

    pass();
    council().setHead(person);
    seat.destroy();
    game.cityImprovements.unregister(seat);
    pass();
    expect(before()).to.eql([]);
    pass(20);
    expect(before()).to.eql([]);

    new UnitedNations(cities[0], game.rules);
    pass();
    expect(before().length + game.extension(councils).length).to.be.above(1);
    expect(council().head() === person).to.equal(true);
  });

  it('should have a computer player who heads it put something it favours to it', async (): Promise<void> => {
    const { before, council, game, luck, pass, quiet, rival, told } =
      await play();

    quiet(rival);
    council().setDue(0);
    luck(0);
    pass();

    const [motion] = before();

    expect(motion.kind()).to.equal('Victory');
    expect(council().headDue()).to.equal(3);
    pass(2);
    expect(told.length).to.equal(1);
    expect(game.gameResult.get()).to.equal(null);

    // And nothing it has carried already.
    luck(0.999);
    council().setDue(0);
    pass();

    const [other] = before();

    expect(other.kind()).not.to.equal('Victory');
    game.extension(motions).unregister(other);
    game.extension(resolutions).register(other);
    council().setDue(0);
    pass();
    expect(before()[0].kind()).not.to.equal(other.kind());
  });

  it('should ask a person who heads it what to put to it', async (): Promise<void> => {
    const { before, begin, client, council, game, pass, person, quiet } =
      await play();

    quiet(person);
    council().setDue(0);
    pass();
    expect(before()[0].kind()).to.equal('Propose');

    client.says = (key, choices) =>
      choices.find((choice: any) => choice?.kind() === 'SingleCurrency');
    await begin();

    const [{ choices, data, key }] = client.asked;

    expect(key).to.equal('council.propose');
    expect(choices[choices.length - 1]).to.equal(null);
    expect(data).to.eql({ council: 'Un', inForce: [] });

    const [motion] = before();

    expect(before().length).to.equal(1);
    expect(motion.kind()).to.equal('SingleCurrency');
    // They're for what they put, and aren't asked.
    expect(choiceOf(motion, person, game)).to.equal('yes');
    expect(client.asked.length).to.equal(1);
  });

  it('should settle once they have answered, whoever had them asked', async (): Promise<void> => {
    const { client, game, person, quiet, council } = await play();
    let answer: (choice: unknown) => void = () => {},
      settled = 0;

    quiet(person);
    game
      .extension(motions)
      .register(
        new Motion('Un', PROPOSE, game.turn.value(), { player: person })
      );
    client.says = () => new Promise((resolve) => (answer = resolve));
    client.asked = [];

    const all = [1, 2].map(() =>
      askPerson(person, game).then(() => void settled++)
    );

    await new Promise((resolve) => setTimeout(resolve, 5));
    expect([client.asked.length, settled]).to.eql([1, 0]);
    answer(null);
    await Promise.all(all);
    expect([settled, council().head() === person]).to.eql([2, true]);
  });

  it('should wait for the next answer, whatever went wrong with the last', async (): Promise<void> => {
    const { client, game, person, quiet } = await play(),
      propose = (): void =>
        void game
          .extension(motions)
          .register(
            new Motion('Un', PROPOSE, game.turn.value(), { player: person })
          ),
      reported: unknown[] = [],
      { error } = console;
    let answer: (choice: unknown) => void = () => {},
      settled = false;

    quiet(person);
    propose();
    client.says = (key, choices) => {
      choices[0].city = () => {
        throw new Error('There is no such city.');
      };

      return choices[0];
    };
    console.error = (each: unknown): void => void reported.push(each);

    try {
      await askPerson(person, game);
    } finally {
      console.error = error;
    }

    expect(reported.length).to.equal(1);

    propose();
    client.says = () => new Promise((resolve) => (answer = resolve));

    const asked = askPerson(person, game).then(() => void (settled = true));

    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(settled).to.equal(false);
    answer(null);
    await asked;
  });

  it('should have them put nothing, or say nothing', async (): Promise<void> => {
    const { before, begin, client, council, pass, person, quiet } =
      await play();

    quiet(person);
    council().setDue(0);
    pass();
    client.says = () => null;
    await begin();
    expect(before()).to.eql([]);

    council().setDue(0);
    pass();
    expect(before().length).to.equal(1);
    pass(2);
    expect(before()).to.eql([]);
  });

  it('should carry what has votes enough', async (): Promise<void> => {
    const { decide, game, quiet } = await play();

    quiet();

    // 51% of 20 is 10.
    const close = decide('SingleCurrency', {}, 'yes', 'yes', 'no', 'no')!;

    expect([close.needed, close.possible, close.passed]).to.eql([10, 20, true]);
    expect(game.extension(resolutions).length).to.equal(1);

    // And what holds is at an end once it isn't carried again.
    expect(
      decide('SingleCurrency', {}, 'yes', 'no', 'no', 'abstain')!.passed
    ).to.equal(false);
    expect(game.extension(resolutions).length).to.equal(0);
  });

  it('should be kept from it by whoever will have none of it, whose people are unhappy for that', async (): Promise<void> => {
    const { chamber, cities, council, decide, game, person, quiet, rival } =
      await play();

    quiet(person);

    // Not by itself, when it wouldn't have been carried in any case.
    decide('SingleCurrency', {}, 'yes', 'never', 'no', 'no');
    expect(council().isOutcast(rival)).to.equal(false);

    const { defiedBy, passed } = decide('SingleCurrency', {}, 'yes', 'never')!;

    expect(passed).to.equal(false);
    expect(defiedBy.length === 1 && defiedBy[0] === rival).to.equal(true);
    expect(game.extension(resolutions).length).to.equal(0);
    expect(council().isOutcast(rival)).to.equal(true);
    expect(chamber().members.includes(rival)).to.equal(true);
    expect(chamber().full.includes(rival)).to.equal(false);

    const anger = (city: City): number =>
      civicAnger(city, game).find(
        ([, cause]) => cause === 'defied-council'
      )![0];

    // Five of them, in thousandths of its five.
    expect(anger(cities[1])).to.equal(1001);
    expect(anger(cities[0])).to.equal(0);

    // Taken back once they're for something that's carried.
    decide('FreeTrade');
    expect(council().isOutcast(rival)).to.equal(false);
  });

  it('should let only those it asks something of have none of it', async (): Promise<void> => {
    const { chamber, game, person, quiet, rival, third } = await play();

    quiet(person);

    const may = (player: Player, kind: string, about: About = {}): boolean =>
      mayDefy(player, new Motion('Un', kind, 1, about), chamber(), game);

    expect(may(rival, 'FreeTrade')).to.equal(true);
    expect(may(person, 'FreeTrade')).to.equal(false);
    expect(may(rival, 'SecretaryGeneral')).to.equal(false);
    expect(may(rival, 'Victory')).to.equal(false);
    expect(may(rival, 'UnForceWar', { player: third })).to.equal(true);
    expect(may(rival, 'UnForceWar', { player: rival })).to.equal(false);
    expect(may(rival, 'UnForcePeace', { player: third })).to.equal(false);
    goToWar(rival, third, game);
    expect(may(rival, 'UnForceWar', { player: third })).to.equal(false);
    expect(may(rival, 'UnForcePeace', { player: third })).to.equal(true);
    expect(may(third, 'UnForcePeace', { player: third })).to.equal(true);
    expect(may(third, 'UnAssignCity', { player: third })).to.equal(true);
    expect(may(rival, 'UnAssignCity', { player: third })).to.equal(false);
  });

  it('should have everybody govern by what it says, with no Anarchy', async (): Promise<void> => {
    const { begin, decide, game, person, quiet } = await play(),
      civicsNow = (): string[] =>
        game.extension(playerCivics).getByPlayer(person)!.civics();

    quiet();
    await begin();
    expect(civicsNow()).not.to.include('Emancipation');
    decide('Emancipation');
    await begin();
    expect(civicsNow()).to.include('Emancipation');
    expect(
      game.extension(playerCivics).getByPlayer(person)!.anarchy()
    ).to.equal(0);

    // Once it's at an end, by what they know of.
    decide('Emancipation', {}, 'no', 'no', 'no', 'no');
    await begin();
    expect(civicsNow()).not.to.include('Emancipation');
  });

  it('should have them do so who have never changed a civic', async (): Promise<void> => {
    const { begin, decide, game, person, quiet } = await play(),
      all = game.extension(playerCivics);

    quiet();
    all.unregister(all.getByPlayer(person)!);
    decide('Emancipation');
    await begin();
    expect(all.getByPlayer(person)!.civics()).to.include('Emancipation');
  });

  it('should choose nobody who is out of the game', async (): Promise<void> => {
    const { cities, council, decide, game, quiet, rival } = await play();

    quiet();
    cities[1].destroy();
    game.players.unregister(rival);

    const outcome = decide('SecretaryGeneral', {}, rival, rival, rival, rival)!;

    expect([outcome.passed, outcome.winner]).to.eql([false, null]);
    expect(council().head()).to.equal(null);
  });

  it('should take no answer that comes too late', async (): Promise<void> => {
    const { begin, client, council, game, pass, person, quiet } = await play();

    let answer: (choice: any) => void = () => {};

    quiet(person);
    council().setDue(0);
    pass();
    client.says = (key, choices) =>
      new Promise((resolve) => {
        answer = () => resolve(choices[0]);
      });
    await begin();
    pass(2);
    answer(null);
    await begin();
    expect(game.extension(motions).length).to.equal(0);
  });

  it('should have a city go to those whose culture is most felt there, whoever has held it', async (): Promise<void> => {
    const { cities, council, game, may, person, quiet, rival, third } =
        await play(),
      [, , city] = cities;

    quiet(person);
    council().castOut(third);
    expect(may()).not.to.include('UnAssignCity');
    game.extension(cultureOnTiles).set(city.tile(), rival, 9999);
    expect(may()).to.include('UnAssignCity');
  });

  it('should have cities trade with more, and with those whose borders are closed', async (): Promise<void> => {
    const { cities, decide, at, fourth, game, person, quiet, rival, third } =
        await play(),
      routes = (): number => routesIn(cities[0], game);

    quiet();

    for (let x = 2; x <= 17; x++) {
      new Road(at(x, 4), game.rules);
    }

    const had = routes();

    decide('SingleCurrency');
    expect(routes()).to.equal(had + 1);

    // At peace, though nobody's borders are open.
    const partners = (): number => routesOf(cities[0], game).length;

    expect(partners()).to.equal(0);
    decide('FreeTrade');
    expect(partners()).to.equal(Math.min(3, had + 1));
    goToWar(person, rival, game);
    goToWar(person, third, game);
    goToWar(person, fourth, game);
    expect(partners()).to.equal(0);
  });

  it('should have nobody make nuclear weapons', async (): Promise<void> => {
    const { builds, cities, decide, game, learn, person, quiet } = await play(),
      [home] = cities;

    quiet();
    learn(
      person,
      ...game.advances.entries().map((advance: any) => advance.name)
    );
    expect(builds(home)).to.include('ManhattanProject');
    decide('NoNukes');
    expect(builds(home)).not.to.include('ManhattanProject');
    game.extension(projectsDone).register(new ManhattanProject(person));
    // They may still shelter from those there are.
    expect(builds(home)).to.include('BombShelters');
  });

  it('should have whoever serves somebody vote for them, and keep the wars they have', async (): Promise<void> => {
    const { chamber, everybody, game, learn, may, person, quiet, thinks } =
      await play();

    quiet(person);
    registerVassals(game);

    const { candidates } = chamber(),
      isComputer = (player: Player): boolean => player !== person,
      voter = everybody.find(
        (player) => isComputer(player) && !candidates.includes(player)
      )!,
      // Not whoever they'd have voted for.
      candidate = candidates.find(
        (player) => player !== thinks(voter, 'SecretaryGeneral')
      )!;

    learn(candidate, 'Feudalism');
    expect(serve(voter, candidate, game)).to.equal(true);
    // Not for liking them: those who gave in may not.
    setFree(voter, 'choice', game);
    goToWar(voter, candidate, game);
    serve(voter, candidate, game);
    expect(thinks(voter, 'SecretaryGeneral') === candidate).to.equal(true);

    const other = everybody.find(
      (player) => player !== candidate && player !== voter
    )!;

    expect(may()).not.to.include('UnForcePeace');
    goToWar(candidate, other, game);

    const about = chamber();

    expect(
      [voter, other].map((player) =>
        mayBePut(new Motion('Un', 'UnForcePeace', 1, { player }), about, game)
      )
    ).to.eql([false, true]);
  });

  it('should end wars, and start them', async (): Promise<void> => {
    const { decide, game, may, person, quiet, rival, third } = await play();

    quiet(person);
    expect(may()).not.to.include('UnForcePeace');
    goToWar(rival, third, game);
    expect(may()).to.include('UnForcePeace');
    decide('UnForcePeace', { player: third });
    expect(areEnemies(rival, third, game)).to.equal(false);

    // Only against one who has no say there, which whoever defies it loses.
    const war = { player: third };

    expect(may()).not.to.include('UnForceWar');
    game.extension(councils).entries()[0].castOut(third);
    // Nor while anybody there is at a peace they've sworn.
    expect(may()).not.to.include('UnForceWar');
    setRemembered(game, rival, third, TURNS.peace, 10);
    setRemembered(game, third, rival, TURNS.peace, 10);
    expect(may()).to.include('UnForceWar');

    decide('UnForceWar', war);
    expect(areEnemies(person, third, game)).to.equal(true);
    expect(areEnemies(rival, third, game)).to.equal(true);
  });

  it('should have nobody trade with one who has no say there', async (): Promise<void> => {
    const { council, decide, game, may, person, quiet, rival, third } =
      await play();

    quiet(person);
    openBordersBetween(rival, third, game);
    expect(may()).not.to.include('UnForceNoTrade');
    council().castOut(third);
    expect(may()).to.include('UnForceNoTrade');
    decide('UnForceNoTrade', { player: third });
    expect(haveOpenBorders(rival, third, game)).to.equal(false);
    expect(game.extension(agreements).length).to.equal(0);
    expect(remembered(game, third, rival, 'StoppedTrading')).to.equal(1);
    // Nor is it held against those who had nothing to do with them.
    expect(remembered(game, third, person, 'StoppedTrading')).to.equal(0);
  });

  it('should give a city to those it is more like', async (): Promise<void> => {
    const {
        before,
        cities,
        decide,
        fourth,
        game,
        place,
        quiet,
        rival,
        third,
        told,
      } = await play(),
      [, , city] = cities,
      about = { city, other: rival, player: third };

    quiet();
    city.transfer(fourth);
    decide('UnAssignCity', about);
    // It isn't theirs to give any more.
    expect(told.map(([event]) => event)).to.eql(['council:cancelled']);
    expect(before()).to.eql([]);

    city.transfer(third);

    const guard = place(Warrior as any, third, 12, 4);

    decide('UnAssignCity', about, 'yes', 'yes', 'no', 'yes');
    // Whoever held it for them goes.
    expect(guard.tile() === city.tile()).to.equal(false);
    expect(remembered(game, third, fourth, 'VotedAgainstUs')).to.equal(0);
    expect(city.player() === rival).to.equal(true);
  });

  it('should have one win whom nearly everybody wants to', async (): Promise<void> => {
    const { decide, game, grow, cities, may, quiet, rival } = await play();

    quiet(rival);
    expect(may()).to.include('Victory');
    decide('Victory', {}, rival, rival, rival, rival);
    registerGameEnd(game);
    game.rules.process(End, game.turn);
    expect(game.gameResult.get()!.reason()).to.equal('diplomacy');
    expect(game.gameResult.get()!.winner() === rival).to.equal(true);

    // Not where somebody could have it alone.
    grow(40, cities[1]);
    expect(may()).not.to.include('Victory');
  });

  it('should go on in a game loaded again', async (): Promise<void> => {
    const { council, decide, game, pass, quiet, rival, third } = await play();

    quiet(rival);
    decide('SingleCurrency');
    decide('FreeTrade', {}, 'yes', 'yes', 'yes', 'never');
    council().castOut(third);
    council().setDue(0);
    council().setHeadDue(0);
    pass();

    const loaded = reload(game, registerDiplomacy),
      [again] = loaded.extension(councils).entries(),
      [motion] = motionsBefore('Un', loaded);

    expect([again.name(), again.due(), again.headDue()]).to.eql([
      'Un',
      council().due(),
      4,
    ]);
    expect(again.head()!.civilization()).to.be.instanceOf(Arabian);
    expect(
      loaded.players
        .filter((player) => again.isOutcast(player))
        .map((player) => player.civilization().constructor.name)
    ).to.have.members(['Aztec', 'Greek']);
    expect(motion.kind()).to.equal('SecretaryGeneral');
    expect(
      loaded.extension(resolutions).map((each: Motion) => each.kind())
    ).to.eql(['SingleCurrency']);
    loaded.turn.increment();
    loaded.turn.increment();
    sit(loaded);
    expect(motionsBefore('Un', loaded)).to.eql([]);
  });

  describe("the Apostolic Palace's", (): void => {
    const buddhism = religionCalled('Buddhism');

    /** With Buddhism in the first two's cities, and the third's, whose state religion it isn't. */
    const playHoly = async () => {
      const played = await play(ApostolicPalace),
        { cities, game, grow, person, rival } = played;

      game.cityImprovements.unregister(played.seat);
      foundReligion(person, buddhism, game);

      const faith = game
        .extension(foundedReligions)
        .byReligion(buddhism.religion)!;

      cities
        .slice(1, 3)
        .forEach((city) =>
          game.extension(cityPressures).add(city, faith, 1000)
        );

      [person, rival].forEach((player) =>
        game.extension(playerReligions).forPlayer(player).change(faith, 0)
      );
      game.cityImprovements.register(played.seat);
      grow(5, ...cities);

      return { ...played, faith };
    };

    it('should need a state religion, and that in the city', async (): Promise<void> => {
      const { builds, cities, game, learn, person, seat } = await playHoly();

      seat.destroy();
      game.cityImprovements.unregister(seat);
      learn(person, 'Theology');
      // Three civilizations have to have been in the game.
      expect(builds(cities[0])).to.include('ApostolicPalace');
      game
        .extension(playerReligions)
        .forPlayer(person)
        .change(null as any, 0);
      expect(builds(cities[0])).not.to.include('ApostolicPalace');
    });

    it("should be of its builder's religion for good, and of those who have it", async (): Promise<void> => {
      const {
          chamber,
          council,
          everybody,
          fourth,
          game,
          pass,
          person,
          rival,
          third,
        } = await playHoly(),
        names = (players: Player[]): string[] =>
          players.map((player) => player.civilization().constructor.name);

      pass();
      expect([council().name(), council().basis()]).to.eql([
        'Pope',
        'Buddhism',
      ]);

      const { candidates, full, members, needed, possible, votesOf } =
          chamber(),
        election = voteCalled('Pope');

      // Those of it count for twice as much.
      expect(everybody.map((player) => votesOf(player, election))).to.eql([
        10, 10, 5, 0,
      ]);
      expect([possible(election), needed(election)]).to.eql([25, 10]);
      expect(names(members)).to.eql(['Roman', 'Arabian', 'Aztec']);
      expect(names(full)).to.eql(['Roman', 'Arabian']);
      expect(names(candidates)).to.eql(['Roman', 'Arabian']);
      expect(hasMet(person, fourth, game)).to.equal(false);
      expect(hasMet(rival, third, game)).to.equal(true);

      game
        .extension(playerReligions)
        .forPlayer(person)
        .change(null as any, 0);
      pass();
      expect(council().basis()).to.equal('Buddhism');
      expect(names(chamber().candidates)).to.eql(['Roman', 'Arabian']);
      expect(names(chamber().full)).to.eql(['Arabian']);
    });

    it("should have its religion's buildings make more, for those who keep to it", async (): Promise<void> => {
      const { cities, council, game, makes, pass, rival, seat } =
          await playHoly(),
        [, city] = cities,
        made = (): number => makes(city, Production),
        had = made();

      new BuddhistTemple(city, game.rules);
      pass();

      expect(made()).to.equal(had + 2);
      council().castOut(rival);
      expect(made()).to.equal(had);
      council().forgive(rival);
      expect(made()).to.equal(had + 2);
      seat.destroy();
      game.cityImprovements.unregister(seat);
      pass();
      expect(made()).to.equal(had);
    });

    it('should have those who come to it meet the rest before they hear of them', async (): Promise<void> => {
      const {
          begin,
          cities,
          client,
          council,
          faith,
          fourth,
          game,
          pass,
          person,
          quiet,
          told,
        } = await playHoly(),
        put = (kind: string, player: Player | null): Motion => {
          const motion = new Motion(council().name(), kind, game.turn.value(), {
            player,
          });

          game.extension(motions).register(motion);

          return motion;
        };

      // What's about somebody outside it isn't told of to one who doesn't know them: it's called off.
      quiet();
      client.asked = [];
      expect(hasMet(person, fourth, game)).to.equal(false);

      const war = put('ForceWar', fourth);

      await begin();
      expect(client.asked).to.eql([]);
      pass();
      expect(told.map(([event, motion]) => [event, motion === war])).to.eql([
        ['council:cancelled', true],
      ]);

      // Then they come to be of it while there's a vote on.
      put('Pope', null);
      game.extension(cityPressures).add(cities[3], faith, 1000);
      await begin();
      expect(client.asked[0].choices.includes(person)).to.equal(true);
      expect(hasMet(person, fourth, game)).to.equal(true);
    });

    it('should have them meet by the time it is decided, if they are not asked first', async (): Promise<void> => {
      const { cities, council, faith, fourth, game, pass, person, quiet } =
        await playHoly();

      quiet();
      game
        .extension(motions)
        .register(new Motion(council().name(), 'Pope', game.turn.value()));
      game.extension(cityPressures).add(cities[3], faith, 1000);
      pass();
      expect(hasMet(person, fourth, game)).to.equal(true);
    });

    it('should have whoever heads it meet them before choosing what to put to it', async (): Promise<void> => {
      const {
        begin,
        cities,
        client,
        council,
        faith,
        fourth,
        game,
        person,
        quiet,
      } = await playHoly();

      quiet(person);
      game.extension(motions).register(
        new Motion(council().name(), PROPOSE, game.turn.value(), {
          player: person,
        })
      );
      game.extension(cityPressures).add(cities[3], faith, 1000);
      client.asked = [];
      client.says = () => null;
      await begin();
      expect(hasMet(person, fourth, game)).to.equal(true);
      expect(
        client.asked[0].choices.some((motion) => motion?.kind() === 'ForceWar')
      ).to.equal(true);
    });

    it('should have whoever it chooses win by faith', async (): Promise<void> => {
      const { game, rival } = await playHoly();

      game
        .extension(resolutions)
        .register(new Motion('Pope', 'ReligiousVictory', 1, { player: rival }));
      registerGameEnd(game);
      game.rules.process(End, game.turn);
      expect(game.gameResult.get()!.reason()).to.equal('faith');
      expect(game.gameResult.get()!.winner() === rival).to.equal(true);
    });

    it('should be worth more to build, the more there are of its religion', async (): Promise<void> => {
      const { cities, faith, game, person, rival } = await playHoly(),
        worth = (Building: any, entry = {}): number => {
          const known = knownBuilding(Building)!;

          return buildingWorth(
            cities[0],
            { ...known, entry: { ...known.entry, ...entry } },
            cities[0].yields(),
            game
          );
        },
        // What it's worth for the council that meets there, and nothing else.
        seat = (Building: any): number =>
          worth(Building) - worth(Building, { diploVoteType: undefined });

      expect(seat(UnitedNations)).to.equal(10);
      // Two of four.
      expect(seat(ApostolicPalace)).to.equal(10);
      game
        .extension(playerReligions)
        .forPlayer(rival)
        .change(null as any, 0);
      expect(seat(ApostolicPalace)).to.equal(5);
      game.players
        .entries()
        .forEach((player) =>
          game.extension(playerReligions).forPlayer(player).change(faith, 0)
        );
      expect(seat(ApostolicPalace)).to.equal(20);
      expect(person === rival).to.equal(false);
    });

    it('should be of the religion it was built with, whatever its builder turns to', async (): Promise<void> => {
      const { cities, council, game, person, seat } = await playHoly(),
        own = game.extension(playerReligions).forPlayer(person);

      expect(game.extension(councils).length).to.equal(0);
      game.cityImprovements.unregister(seat);
      new ApostolicPalace(cities[0], game.rules);
      own.change(null as any, 0);
      sit(game);
      expect(council().basis()).to.equal('Buddhism');
    });

    it('should wait for a religion, where its owner has none', async (): Promise<void> => {
      const { council, faith, game, pass, person } = await playHoly(),
        own = game.extension(playerReligions).forPlayer(person);

      own.change(null as any, 0);
      pass();
      expect(game.extension(councils).length).to.equal(0);
      own.change(faith, 0);
      pass();
      expect(council().basis()).to.equal('Buddhism');
    });

    it('should have its members open their borders', async (): Promise<void> => {
      const { decide, game, learn, may, person, quiet, rival, third, fourth } =
        await playHoly();

      quiet(person);
      expect(may()).not.to.include('OpenBorders');
      learn(person, 'Writing');
      learn(rival, 'Writing');
      expect(may()).to.include('OpenBorders');
      decide('OpenBorders');
      expect(haveOpenBorders(person, rival, game)).to.equal(true);
      expect(haveOpenBorders(rival, third, game)).to.equal(true);
      expect(haveOpenBorders(rival, fourth, game)).to.equal(false);
      expect(may()).not.to.include('OpenBorders');
    });

    it('should have only those of its religion mind a ruler who defies it', async (): Promise<void> => {
      const { cities, decide, found, game, quiet, rival } = await playHoly(),
        other = found(rival, 7, 1),
        anger = (city: City): number =>
          civicAnger(city, game).find(
            ([, cause]) => cause === 'defied-council'
          )![0];

      quiet();
      decide('OpenBorders', {}, 'yes', 'never', 'yes');
      // Nobody knows how to open them.
      expect(anger(cities[1])).to.equal(0);
      decide(
        'ForceNoTrade',
        { player: cities[2].player() },
        'yes',
        'never',
        'yes'
      );
      expect(anger(cities[1])).to.equal(1001);
      expect(anger(other)).to.equal(0);

      const strain = game.extension(cityStrains).forCity(cities[1]);

      expect(strain.defied()).to.equal(20);

      // Half as long where half of them have something else to believe in.
      for (let turn = 0; turn < 20; turn++) {
        strain.pass();
      }

      const hinduism = religionCalled('Hinduism');

      foundReligion(rival, hinduism, game);
      game
        .extension(cityPressures)
        .add(
          cities[1],
          game.extension(foundedReligions).byReligion(hinduism.religion)!,
          1000
        );
      expect(religionsIn(cities[1], game).length).to.equal(2);
      decide(
        'ForceNoTrade',
        { player: cities[2].player() },
        'yes',
        'never',
        'yes'
      );
      expect(strain.defied()).to.equal(10);
    });

    it('should put nothing to fewer than three, nor about those they have not met', async (): Promise<void> => {
      const {
          cities,
          chamber,
          fourth,
          game,
          learn,
          may,
          person,
          quiet,
          rival,
        } = await playHoly(),
        peace = new Motion('Pope', 'ForceWar', 1, { player: fourth });

      quiet(person);
      learn(person, 'Writing');
      learn(rival, 'Writing');
      expect(may()).to.include('OpenBorders');
      expect(hasMet(rival, fourth, game)).to.equal(false);
      expect(canBeDone(peace, chamber(), game)).to.equal(false);
      cities[2].destroy();
      expect(may()).to.eql([]);
    });
  });

  describe('computer players in them', (): void => {
    it('should stand by what they put, and by their friends', async (): Promise<void> => {
      const { game, quiet, rival, thinks, third } = await play();

      quiet(rival);
      // It has more to lose than to gain from it, and would say no.
      remember(game, third, rival, 'DeclaredWar', 4);
      expect(thinks(third, 'UnForcePeace', { player: third })).to.equal('no');
      expect(thinks(rival, 'UnForcePeace', { player: third })).to.equal('yes');
      setRemembered(game, third, rival, 'DeclaredWar', 0);
      remember(game, third, rival, 'GiveHelp', 20);
      expect(attitudeLevel(third, rival, game)).to.equal('Friendly');
      expect(thinks(third, 'UnForcePeace', { player: third })).to.equal('yes');
    });

    it('should have those win whom they like well enough', async (): Promise<void> => {
      const { game, quiet, rival, thinks, third } = await play();

      quiet();
      expect(thinks(rival, 'Victory') === rival).to.equal(true);
      setRemembered(game, third, rival, 'GiveHelp', 1);

      const head = thinks(third, 'SecretaryGeneral');

      expect(head === rival).to.equal(true);
      expect(thinks(third, 'Victory') === 'abstain').to.equal(true);
      setRemembered(game, third, rival, 'GiveHelp', 20);
      expect(thinks(third, 'Victory') === rival).to.equal(true);
    });

    it('should want a currency where they have no more cities than most', async (): Promise<void> => {
      const { found, quiet, rival, thinks } = await play();

      quiet();
      // Of four among four, one: of six, two.
      expect(thinks(rival, 'SingleCurrency')).to.equal('yes');
      found(rival, 7, 1);
      found(rival, 7, 7);
      expect(thinks(rival, 'SingleCurrency')).to.equal('no');
    });

    it('should make up their minds on a war by who is winning it', async (): Promise<void> => {
      const { game, luck, quiet, rival, thinks, third } = await play(),
        about = { player: rival };

      quiet();
      goToWar(rival, third, game);
      luck(0.9);
      // The one it's about, who's losing, wants it over, and who's winning doesn't.
      remember(game, third, rival, WAR_SUCCESS, 10);
      expect(thinks(rival, 'UnForcePeace', about)).to.equal('yes');
      setRemembered(game, third, rival, WAR_SUCCESS, 0);
      remember(game, rival, third, WAR_SUCCESS, 10);
      expect(thinks(rival, 'UnForcePeace', about)).to.equal('no');
      luck(0.1);
      expect(thinks(rival, 'UnForcePeace', about)).to.equal('never');
    });

    it('should turn on those they think little of', async (): Promise<void> => {
      const { council, game, luck, quiet, rival, thinks, third, fourth } =
          await play(),
        about = { player: fourth };

      quiet();
      luck(0.9);
      expect(thinks(fourth, 'UnForceNoTrade', about)).to.equal('never');
      setRemembered(game, third, fourth, 'GiveHelp', 20);
      expect(thinks(third, 'UnForceNoTrade', about)).to.equal('no');
      setRemembered(game, third, fourth, 'GiveHelp', 0);
      setRemembered(game, third, fourth, 'DeclaredWar', 6);
      expect(attitudeLevel(third, fourth, game)).to.equal('Furious');
      expect(thinks(third, 'UnForceNoTrade', about)).to.equal('yes');

      // To war only for somebody they'd go for, and with nobody to ask, for nobody.
      expect(thinks(fourth, 'UnForceWar', about)).to.equal('no');
      expect(thinks(third, 'UnForceWar', about)).to.equal('no');
      council().setHead(rival);
      setRemembered(game, third, rival, 'GiveHelp', 4);
      expect(thinks(third, 'UnForceWar', about)).to.equal('yes');
    });

    it('should see a city go to those they like better', async (): Promise<void> => {
      const {
          cities,
          fourth,
          game,
          luck,
          person,
          quiet,
          rival,
          thinks,
          third,
        } = await play(),
        about = { city: cities[2], other: rival, player: third };

      quiet();
      luck(0.9);
      expect(thinks(rival, 'UnAssignCity', about)).to.equal('yes');
      expect(thinks(third, 'UnAssignCity', about)).to.equal('no');
      luck(0.1);
      expect(thinks(third, 'UnAssignCity', about)).to.equal('never');
      setRemembered(game, fourth, third, 'GiveHelp', 20);
      expect(thinks(fourth, 'UnAssignCity', about)).to.equal('no');
      setRemembered(game, fourth, third, 'GiveHelp', 0);
      setRemembered(game, fourth, third, 'DeclaredWar', 6);
      expect(thinks(fourth, 'UnAssignCity', about)).to.equal('yes');
      expect(person === fourth).to.equal(false);
    });

    it('should give up nuclear weapons more readily than make them', async (): Promise<void> => {
      const { game, luck, place, quiet, rival, thinks, third } = await play();

      quiet();
      luck(0.99);
      expect(thinks(rival, 'NoNukes')).to.equal('yes');
      luck(0);
      expect(thinks(rival, 'NoNukes')).to.equal('no');
      place(Nuclear as any, rival, 7, 4);
      expect(thinks(rival, 'NoNukes')).to.equal('never');
      // Those with fewer than most won't be held to it.
      luck(0.99);
      [1, 2, 3, 4].forEach(() => place(Nuclear as any, third, 12, 4));
      expect(thinks(third, 'NoNukes')).to.equal('yes');
      place(Nuclear as any, third, 12, 4);
      place(Nuclear as any, third, 12, 4);
      place(Nuclear as any, third, 12, 4);
      expect(thinks(rival, 'NoNukes')).to.equal('no');
      game.units.getByPlayer(third).forEach((unit) => unit.destroy());

      // And the more so for having the only defence against them.
      luck(0.6);
      expect(thinks(rival, 'NoNukes')).to.equal('yes');
      game
        .extension(projectsDone)
        .register(new StrategicDefenceInitiative(rival));
      expect(thinks(rival, 'NoNukes')).to.equal('no');
    });

    it('should not mind a civic that is no worse than what they could have, whatever it costs them', async (): Promise<void> => {
      const { cities, game, grow, luck, rival, thinks } = await play();

      grow(40, ...cities.filter((city) => city.player() === rival));
      luck(0);

      const worth = civicWorth(rival, civicCalled('Emancipation')!, game);

      // It has an upkeep, and does nothing for them.
      expect(worth).to.be.below(0);
      expect(thinks(rival, 'Emancipation')).to.equal('yes');
    });

    it('should be for a way to govern that suits them', async (): Promise<void> => {
      const { game, learn, luck, quiet, rival, thinks } = await play();

      quiet();
      luck(0);

      learn(rival, ...game.advances.entries().map((each: any) => each.name));

      const thoughts = [
        'UniversalSuffrage',
        'FreeSpeech',
        'Emancipation',
        'Environmentalism',
        'FreeReligion',
      ].map((kind) => thinks(rival, kind));

      // There's something they'd sooner have, by a little or by a lot.
      expect(thoughts).to.include('never');
      game
        .extension(playerCivics)
        .getByPlayer(rival)!
        .change(['Environmentalism'], 0, 0);
      expect(thinks(rival, 'Environmentalism')).to.equal('yes');
    });
  });
});
