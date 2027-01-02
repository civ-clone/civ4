import VassalTerm from '../approaches/terms/VassalTerm';
import Terrain from '@civ-clone/core-terrain/Terrain';
import {
  PEACE_PROMISED,
  TURNS,
  WAR_SUCCESS,
  attitudeLevel,
  attitudeOf,
  attitudeReasons,
} from '../diplomacy/lib/attitude';
import {
  areOneSide,
  isVassal,
  masterOf,
  sharedWithMaster,
  sideOf,
  vassalsOf,
} from '../vassals/lib/vassals';
import {
  answerOffer,
  offersPutTo,
  startTurn,
} from '@civ-clone/base-diplomacy/lib/offers';
import {
  breakPeace,
  endWar,
  goToWar,
  isPeaceSworn,
  mayDeclareWar,
  oddsAgainst,
  plan,
  planFor,
  promisePeace,
} from '../diplomacy/lib/wars';
import { landCounted, landOf, peopleCounted } from '../score/lib/score';
import { mayRevolt, wouldLeave, wouldServe } from '../vassals/lib/willing';
import { mayServe, serve, setFree } from '../vassals/lib/become';
import { remembered, setRemembered } from '@civ-clone/base-attitude';
import { Axeman, Warrior } from '../unit/Units';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { advanceOf } from '../science/advanceTable';
import { register as registerGameEnd } from '../game-end/registerRules';
import { rulesAll } from '../game-end/lib/victory';
import { Aztec } from '../civilizations/Civilizations';
import { Client } from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Deal from '@civ-clone/core-deal/Deal';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Coast, Grassland } from '../world/Terrains';
import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import PeaceTerm from '@civ-clone/base-deal-term-peace/PeaceTerm';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { approach } from '../approaches/lib/approach';
import { areEnemies } from '../diplomacy/lib/enemies';
import { defines } from '../tables/defines';
import { dependenciesOf } from '../diplomacy/lib/dependencies';
import { expect } from 'chai';
import { hasMet } from '../diplomacy/lib/hasMet';
import { landPartnerOn } from '../unit/lib/territory';
import { maintenanceOf } from '../treasury/lib/maintenance';
import { moodOf } from '../happiness/lib/mood';
import { register } from '../vassals/registerRules';
import { register as registerApproaches } from '../approaches/registerRules';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { play as shared } from './lib/play';
import { reload } from './lib/reload';
import { temperOf } from '../diplomacy/lib/leaders';
import { heldBy, tileOwners } from '@civ-clone/core-territory/TileOwner';
import { vassalages } from '../vassals/Vassalage';

/** Has `player` serve `master`, which must already know how. */
const serveAnyway = (game: Game, player: Player, master: Player): void => {
  game.playerResearch.getByPlayer(master).addAdvance(advanceOf('Feudalism'));
  expect(serve(player, master, game)).to.equal(true);
};

/** A strong player who knows how, and a weak computer player beside them, at peace. */
const play = async (
  terrain: (x: number) => Terrain = () => new Grassland()
) => {
  const played = await shared(1, terrain),
    { found, game, learn, place, player: master, rival: weak, world } = played,
    told: unknown[][] = [];

  registerDiplomacy(game);
  register(game);
  registerApproaches(game);
  learn(master, 'Feudalism');
  ['vassal:made', 'vassal:freed'].forEach((event) =>
    game.engine.on(event as any, (...args: unknown[]) =>
      told.push([event, ...args])
    )
  );
  (game as any).rng = Object.assign(() => 0, game.rng);

  const meet = (one: Player, other: Player): void =>
      game.interactions.register(
        new Contact(one, other, game.rules),
        new Peace(one, other, game.rules)
      ),
    home = found(master, 2, 3),
    theirs = found(weak, 6, 3);

  meet(master, weak);
  Array.from({ length: 8 }, () => place(Axeman, master, 2, 3));

  for (let size = 1; size < 10; size++) {
    game.cityGrowth.getByCity(home).grow();
  }

  return {
    ...played,
    home,
    master,
    meet,
    theirs,
    told,
    weak,
    /** Somebody else, whom only those given have met. */
    join: (x: number, y: number, ...known: Player[]): Player => {
      const joined = new Player(game.rules),
        seen = new PlayerWorld(joined, world, game.rules);

      joined.setCivilization(new Aztec());
      game.players.register(joined);
      seen.register(...world.entries());
      game.playerWorlds.register(seen);
      found(joined, x, y);
      known.forEach((each) => meet(joined, each));

      return joined;
    },
    begin: (player: Player): void => {
      game.rules
        .get(TurnStart)
        .filter((rule) => rule.id()!.startsWith('civ4-vassals'))
        .filter((rule) => rule.validate(player))
        .forEach((rule) => rule.process(player));
    },
    /** `by` has had that much the better of `other`, in a war that's gone on. */
    beats: (by: Player, other: Player, much: number): void => {
      setRemembered(game, by, other, WAR_SUCCESS, much);
      [
        [by, other],
        [other, by],
      ].forEach(([one, another]) =>
        setRemembered(game, one, another, TURNS.war, 11)
      );
    },
    likes: (player: Player, other: Player, much = 40): void =>
      setRemembered(game, player, other, 'GiveHelp', much * 10),
  };
};

describe('vassals', (): void => {
  it('should be only of somebody who knows how, who serves nobody, and never people', async (): Promise<void> => {
    const { game, join, master, weak } = await play(),
      third = join(4, 1, master, weak);

    expect(mayServe(weak, master, game)).to.equal(true);
    expect(mayServe(master, weak, game)).to.equal(false);
    expect(mayServe(weak, weak, game)).to.equal(false);
    game.clients.register(new Client(weak));
    expect(mayServe(weak, master, game)).to.equal(false);
    expect(serve(weak, master, game)).to.equal(false);
    expect(serve(third, master, game)).to.equal(true);
    expect(mayServe(third, master, game)).to.equal(false);
  });

  it('should be of one side with whoever they serve', async (): Promise<void> => {
    const { game, join, master, told, weak } = await play(),
      third = join(4, 1, master, weak),
      fourth = join(4, 5, master, weak, third);

    expect(serve(weak, master, game)).to.equal(true);
    expect(told[0]!.slice(1).map((each) => each === weak)).to.eql([
      true,
      false,
      false,
    ]);
    expect(told[0][3]).to.equal(false);
    expect(masterOf(weak, game) === master).to.equal(true);
    expect(vassalsOf(master, game)).to.have.lengthOf(1);
    serve(third, master, game);
    expect(sideOf(third, game)).to.have.lengthOf(3);
    expect(areOneSide(weak, third, game)).to.equal(true);
    expect(areOneSide(weak, fourth, game)).to.equal(false);
    expect(areOneSide(fourth, fourth, game)).to.equal(false);
    setFree(weak, 'choice', game);
    expect(isVassal(weak, game)).to.equal(false);
    expect(told[told.length - 1][3]).to.equal('choice');
  });

  it('should have the wars of whoever they serve, and no others', async (): Promise<void> => {
    const { game, join, master, weak } = await play(),
      third = join(4, 1, master, weak),
      fourth = join(4, 5, master, weak, third);

    serve(weak, master, game);
    expect(mayDeclareWar(weak, third, game)).to.equal(false);
    expect(mayDeclareWar(master, weak, game)).to.equal(false);
    breakPeace(master, weak, game);
    expect(areEnemies(master, weak, game)).to.equal(false);

    // Whoever goes for them has their master to fight too, and is thought the worse of for it by both.
    expect(goToWar(third, weak, game)).to.equal(true);
    expect(areEnemies(third, master, game)).to.equal(true);
    expect(remembered(game, master, third, 'DeclaredWar')).to.equal(1);

    // Their master's wars are theirs, which nobody holds against them.
    goToWar(master, fourth, game);
    expect(areEnemies(weak, fourth, game)).to.equal(true);
    expect(remembered(game, fourth, master, 'DeclaredWar')).to.equal(1);
    expect(remembered(game, fourth, weak, 'DeclaredWar')).to.equal(0);
    expect(remembered(game, weak, weak, 'DeclaredWar')).to.equal(0);

    // Nor is their own doing held against whoever they serve.
    endWar(fourth, master, game);
    setRemembered(game, fourth, master, 'DeclaredWar', 0);
    breakPeace(weak, fourth, game);
    expect(areEnemies(fourth, master, game)).to.equal(true);
    expect(remembered(game, fourth, master, 'DeclaredWar')).to.equal(0);

    // As is the peace.
    endWar(third, master, game);
    expect(areEnemies(third, weak, game)).to.equal(false);
    expect(areEnemies(fourth, weak, game)).to.equal(true);

    // Nobody may make one with them alone.
    const peace = (to: Player): boolean => {
      const term = new PeaceTerm(fourth, to),
        deal = new Deal(fourth, to, term);

      return game.rules
        .process(TermValid, term, deal, null as any)
        .every((valid) => valid !== false);
    };

    expect([peace(weak), peace(master)]).to.eql([false, true]);
  });

  it('should be at war between two of each side', async (): Promise<void> => {
    const { game, join, learn, master, weak } = await play(),
      third = join(4, 1, master, weak),
      fourth = join(4, 5, master, weak, third);

    learn(third, 'Feudalism');
    serve(weak, master, game);
    serve(fourth, third, game);
    goToWar(master, fourth, game);
    [master, weak].forEach((one) =>
      [third, fourth].forEach((other) =>
        expect(areEnemies(one, other, game)).to.equal(true)
      )
    );
    endWar(master, third, game);
    [master, weak].forEach((one) =>
      [third, fourth].forEach((other) =>
        expect(areEnemies(one, other, game)).to.equal(false)
      )
    );
  });

  it('should be fought for by whoever takes them in, and meet whoever they’ve met', async (): Promise<void> => {
    const { begin, game, join, master, weak } = await play(),
      enemy = join(4, 1, weak),
      friend = join(4, 5, master);

    goToWar(weak, enemy, game);
    serve(weak, master, game);
    expect(hasMet(master, enemy, game)).to.equal(true);
    expect(hasMet(weak, friend, game)).to.equal(true);
    expect(areEnemies(master, enemy, game)).to.equal(true);
    expect(areEnemies(weak, enemy, game)).to.equal(true);
    expect(areEnemies(weak, friend, game)).to.equal(false);

    // Somebody met later is their enemy if they're their master's.
    const late = join(7, 6, master);

    goToWar(master, late, game);
    expect(hasMet(weak, late, game)).to.equal(true);
    expect(areEnemies(weak, late, game)).to.equal(true);
    begin(weak);
    expect(masterOf(weak, game) === master).to.equal(true);
  });

  it('should be fought for against somebody whoever they serve hasn’t met', async (): Promise<void> => {
    const { game, join, master, weak } = await play();

    serve(weak, master, game);

    const stranger = join(4, 1, weak);

    expect(hasMet(master, stranger, game)).to.equal(false);
    expect(goToWar(stranger, weak, game)).to.equal(true);
    expect(hasMet(master, stranger, game)).to.equal(true);
    [master, weak].forEach((one) =>
      expect(areEnemies(one, stranger, game)).to.equal(true)
    );

    // And so the other way round.
    endWar(master, stranger, game);
    setRemembered(game, master, stranger, TURNS.peace, 20);

    const last = join(4, 5),
      theirs = join(7, 6, last, master);

    serveAnyway(game, theirs, last);
    expect(goToWar(master, theirs, game)).to.equal(true);
    [master, weak].forEach((one) =>
      [last, theirs].forEach((other) =>
        expect(areEnemies(one, other, game)).to.equal(true)
      )
    );
  });

  it('should not be taken in by who has sworn peace with an enemy of theirs', async (): Promise<void> => {
    const { game, join, master, weak } = await play(),
      enemy = join(4, 1, master, weak);

    goToWar(weak, enemy, game);
    expect(mayServe(weak, master, game)).to.equal(true);
    promisePeace(master, enemy, game);
    expect(mayServe(weak, master, game)).to.equal(false);

    // Giving in ends that war, so there it doesn't matter.
    goToWar(master, weak, game);
    expect(mayServe(weak, master, game)).to.equal(true);
  });

  it('should not be taken in by who has a vassal sworn to peace with an enemy of theirs', async (): Promise<void> => {
    const { game, join, master, weak } = await play(),
      enemy = join(4, 1, master, weak),
      asks = join(4, 5, master, weak, enemy);

    goToWar(weak, enemy, game);
    goToWar(asks, enemy, game);
    goToWar(master, weak, game);
    // Which ends their war with the enemy, for now.
    serve(weak, master, game);
    expect(isPeaceSworn(weak, enemy, game)).to.equal(true);
    expect(isPeaceSworn(master, enemy, game)).to.equal(false);
    expect(mayServe(asks, master, game)).to.equal(false);

    setRemembered(game, weak, enemy, TURNS.peace, 10);
    expect(mayServe(asks, master, game)).to.equal(true);
  });

  it('should have nobody blamed for who they’re made to fight, whoever of the other side comes first', async (): Promise<void> => {
    const { game, join, learn, master, weak } = await play(),
      second = join(4, 1, master, weak),
      head = join(4, 5, master, weak, second),
      wars = (one: Player, other: Player): number =>
        game.interactions
          .getByPlayers(one, other)
          .filter((interaction) => interaction instanceof War).length;

    learn(head, 'Feudalism');
    serve(second, head, game);
    goToWar(weak, head, game);
    serve(weak, master, game);
    expect(areEnemies(master, second, game)).to.equal(true);
    [second, head].forEach((enemy) => {
      expect(remembered(game, enemy, master, 'DeclaredWar')).to.equal(0);
      expect(wars(master, enemy)).to.equal(1);
      expect(wars(weak, enemy)).to.equal(1);
    });
  });

  it('should be attacked by nobody on their side, nor attack anybody they’re at peace with, nor be where peace is sworn', async (): Promise<void> => {
    const { game, join, master, place, theirs, weak } = await play(),
      third = join(4, 1, master, weak),
      beside = theirs.tile().getNeighbours()[0],
      may = (by: Player): boolean => {
        const unit = place(Axeman, by, beside.x(), beside.y());

        const names = unit
          .actions(theirs.tile())
          .map(({ constructor }) => constructor.name);

        unit.destroy();

        return names.some((name) => /Sneak/.test(name));
      };

    expect(may(master)).to.equal(true);
    serve(weak, master, game);
    expect(may(master)).to.equal(false);
    expect(may(third)).to.equal(true);
    promisePeace(third, master, game);
    expect(may(third)).to.equal(false);
    place(Warrior, weak, 6, 3);
    expect(may(master)).to.equal(false);
    setFree(weak, 'choice', game);
    expect(may(master)).to.equal(true);
  });

  it('should be their own again once there’s somebody to play them', async (): Promise<void> => {
    const { begin, game, master, told, weak } = await play();

    serve(weak, master, game);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(true);
    game.clients.register(new Client(weak));
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
    expect(told[told.length - 1][3]).to.equal('choice');
  });

  it('should be as good as conquered, for whoever everybody else serves', async (): Promise<void> => {
    const { found, game, join, master, place, weak } = await play();

    expect(rulesAll(master, game)).to.equal(false);
    serve(weak, master, game);
    expect(rulesAll(master, game)).to.equal(true);
    expect(rulesAll(weak, game)).to.equal(false);

    const third = join(4, 1, master, weak);

    expect(rulesAll(master, game)).to.equal(false);

    // Somebody with units and no city stands in the way as much.
    game.cities.getByPlayer(third).forEach((city) => city.destroy());
    place(Axeman, third, 4, 1);
    expect(rulesAll(master, game)).to.equal(false);
    found(third, 4, 1);
    registerGameEnd(game);
    game.rules.process(End, game.turn);
    expect(game.gameResult.get()).to.equal(null);
    serve(third, master, game);
    game.rules.process(End, game.turn);
    expect(game.gameResult.get()?.reason()).to.equal('conquest');
    expect(game.gameResult.get()?.winner() === master).to.equal(true);
  });

  it('should have only the wars of whoever they gave in to', async (): Promise<void> => {
    const { game, join, learn, master, weak } = await play(),
      enemy = join(4, 1, master, weak),
      own = join(4, 5, weak);

    learn(weak, 'Feudalism');
    serve(own, weak, game);
    goToWar(weak, enemy, game);
    goToWar(master, weak, game);
    serve(weak, master, game);
    expect(
      game.extension(vassalages).getByVassal(weak)?.surrendered()
    ).to.equal(true);
    expect(isVassal(own, game)).to.equal(false);
    expect(areEnemies(master, weak, game)).to.equal(false);
    expect(areEnemies(master, enemy, game)).to.equal(false);
    expect(areEnemies(weak, enemy, game)).to.equal(false);
  });

  it('should be as safe as whoever they serve where peace is sworn', async (): Promise<void> => {
    const { game, join, master, weak } = await play(),
      third = join(4, 1, master, weak);

    serve(weak, master, game);
    expect(mayDeclareWar(third, weak, game)).to.equal(true);
    promisePeace(third, master, game);
    expect(remembered(game, third, master, PEACE_PROMISED)).to.be.greaterThan(
      0
    );
    expect(isPeaceSworn(third, weak, game)).to.equal(false);
    expect(mayDeclareWar(third, weak, game)).to.equal(false);

    // And so is anybody from them, where it's who serves them that has sworn it.
    const fourth = join(4, 5, master, weak);

    expect(mayDeclareWar(master, fourth, game)).to.equal(true);
    promisePeace(weak, fourth, game);
    expect(mayDeclareWar(master, fourth, game)).to.equal(false);
  });

  it('should count with whoever they serve', async (): Promise<void> => {
    const { game, home, join, master, theirs, weak } = await play(),
      third = join(4, 1, master, weak),
      mood = (city: typeof home, source: string): number =>
        moodOf(city, game)
          .filter(([, each]) => each === source)
          .reduce((total, [amount]) => total + amount, 0),
      odds = oddsAgainst(third, weak, game),
      upkeep = maintenanceOf(home, game),
      [ours, others] = [master, weak].map((each) => landOf(each, game));

    expect(mood(home, 'vassals')).to.equal(0);
    serve(weak, master, game);
    expect(mood(home, 'vassals')).to.equal(defines.VASSAL_HAPPINESS);
    expect(mood(theirs, 'master')).to.equal(-defines.VASSAL_HAPPINESS);
    expect(maintenanceOf(home, game)).to.be.greaterThan(upkeep);
    expect(landCounted(master, game)).to.equal(ours + Math.floor(others / 2));
    expect(landCounted(weak, game)).to.equal(Math.floor(others / 2));
    expect(peopleCounted(master, game)).to.equal(10);
    expect(sharedWithMaster(third, () => 7, game)).to.equal(7);
    expect(oddsAgainst(third, weak, game)).to.be.greaterThan(odds);
  });

  it('should let in whoever they serve, who doesn’t let them in', async (): Promise<void> => {
    const { game, home, master, place, theirs, weak } = await play(),
      near = theirs
        .tile()
        .getNeighbours()
        .find((tile) => (heldBy(theirs) ?? []).includes(tile))!,
      far = home
        .tile()
        .getNeighbours()
        .find((tile) => (heldBy(home) ?? []).includes(tile))!,
      ours = place(Warrior, master, 2, 3),
      other = place(Warrior, weak, 6, 3);

    expect(landPartnerOn(ours, near, game) === weak).to.equal(true);
    serve(weak, master, game);
    expect(landPartnerOn(ours, near, game)).to.equal(null);
    expect(landPartnerOn(other, far, game) === master).to.equal(true);
  });

  it('should show whoever they serve their land', async (): Promise<void> => {
    const { begin, game, master, theirs, weak, world } = await play(),
      seen = new PlayerWorld(master, world, game.rules);

    game.playerWorlds.unregister(game.playerWorlds.getByPlayer(master));
    game.playerWorlds.register(seen);
    expect(seen.getByTile(theirs.tile())).to.equal(null);
    serve(weak, master, game);
    begin(master);
    expect(seen.getByTile(theirs.tile())).to.not.equal(null);
  });

  it('should think nobody better, where it was their own idea, and have others think less of whoever they serve', async (): Promise<void> => {
    const { game, join, master, place, weak } = await play(),
      third = join(4, 1, master, weak),
      minds = (): number =>
        attitudeReasons(third, master, game).find(
          ({ cause }) => cause === 'vassals'
        )?.value ?? 0;

    Array.from({ length: 4 }, () => place(Axeman, weak, 6, 3));
    expect(minds()).to.equal(0);
    serve(weak, master, game);
    expect(attitudeOf(weak, master, game)).to.equal(100);
    expect(minds()).to.be.lessThan(0);
    setFree(weak, 'choice', game);
    goToWar(master, weak, game);
    serve(weak, master, game);
    expect(attitudeOf(weak, master, game)).to.be.lessThan(100);
  });

  it('should be freed by the end of whoever they serve', async (): Promise<void> => {
    const { game, master, told, weak } = await play();

    serve(weak, master, game);
    game.rules.process(Defeated, master, null as any);
    expect(isVassal(weak, game)).to.equal(false);
    expect(told[told.length - 1][3]).to.equal('end');
  });

  it('should be saved', async (): Promise<void> => {
    const { game, master, weak } = await play();

    serve(weak, master, game);

    const loaded = reload(game, (each) => {
        registerDiplomacy(each);
        register(each);
      }),
      [vassalage] = loaded.extension(vassalages).entries(),
      before = game.extension(vassalages).getByVassal(weak)!;

    expect(vassalage.vassal().id()).to.equal(weak.id());
    expect(vassalage.master().id()).to.equal(master.id());
    expect([
      vassalage.surrendered(),
      vassalage.began(),
      vassalage.landThen(),
    ]).to.eql([before.surrendered(), before.began(), before.landThen()]);
  });
});

describe('computer players as vassals', (): void => {
  it('should give in to somebody who’s beaten them, once it’s gone on', async (): Promise<void> => {
    const { beats, begin, found, game, master, weak } = await play();

    found(weak, 7, 6);
    goToWar(master, weak, game);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
    beats(master, weak, 4 * defines.WAR_SUCCESS_CITY_CAPTURING - 1);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
    beats(master, weak, 4 * defines.WAR_SUCCESS_CITY_CAPTURING + 20);
    begin(weak);
    expect(masterOf(weak, game) === master).to.equal(true);
    expect(areEnemies(master, weak, game)).to.equal(false);
  });

  it('should be taken over, not taken in, with a last city', async (): Promise<void> => {
    const { beats, begin, game, master, weak } = await play();

    goToWar(master, weak, game);
    beats(master, weak, 100);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
  });

  it('should want protection from somebody stronger they think well of', async (): Promise<void> => {
    const { begin, game, join, likes, master, place, weak } = await play();

    setRemembered(game, weak, master, 'DeclaredWar', 10);
    expect(wouldServe(weak, master, game)).to.equal(false);
    setRemembered(game, weak, master, 'DeclaredWar', 0);
    likes(weak, master);
    expect(wouldServe(weak, master, game)).to.equal(true);

    // Nor does it matter that they're fighting somebody yet to be met.
    goToWar(master, join(7, 6, master), game);
    expect(wouldServe(weak, master, game)).to.equal(true);
    begin(weak);
    expect(masterOf(weak, game) === master).to.equal(true);

    // As strong, they'd not.
    setFree(weak, 'choice', game);
    Array.from({ length: 8 }, () => place(Axeman, weak, 6, 3));
    expect(wouldServe(weak, master, game)).to.equal(false);
  });

  it('should serve nobody they’ve cause not to', async (): Promise<void> => {
    const { game, home, join, likes, master, theirs, weak } = await play(),
      tiles = game.extension(tileOwners),
      would = (): boolean => wouldServe(weak, master, game),
      hold = (city: typeof home, share: number): void =>
        game.landMasses
          .getByTile(home.tile())!
          .tiles()
          .filter((_, index) => index % 10 < share * 10)
          .forEach((tile) => {
            tiles.release(tile);
            tiles.claim(tile, city);
          });

    likes(weak, master);
    expect(would()).to.equal(true);

    // They mean to fight them.
    plan(weak, master, 'limited', game);
    expect(would()).to.equal(false);
    game.interactions.unregister(planFor(weak, master, game)!);
    expect(would()).to.equal(true);

    // Their wars would be ones they've sworn not to have.
    const third = join(4, 1, master, weak);

    expect(would()).to.equal(true);
    goToWar(master, third, game);
    expect(would()).to.equal(true);
    promisePeace(weak, third, game);
    expect(would()).to.equal(false);
    endWar(master, third, game);
    expect(would()).to.equal(true);

    // One or the other is close to having the world.
    hold(home, 0.9);
    expect(would()).to.equal(false);
    hold(home, 0.2);
    hold(theirs, 0.9);
    expect(would()).to.equal(false);
  });

  it('should fear who’s beside them, but nobody they can’t stand', async (): Promise<void> => {
    const { game, join, master, place, weak } = await play(),
      would = (): boolean => wouldServe(weak, master, game),
      third = join(4, 1, master, weak);

    place(Warrior, weak, 6, 3);
    expect(would()).to.equal(false);
    Array.from({ length: 8 }, () => place(Axeman, third, 4, 1));
    expect(would()).to.equal(true);
    setRemembered(game, weak, master, 'DeclaredWar', 10);
    expect(attitudeLevel(weak, master, game)).to.equal('Furious');
    expect(would()).to.equal(false);
  });

  it('should think of themselves beside everybody, not only who they’d serve', async (): Promise<void> => {
    const { game, join, likes, master, place, weak } = await play();

    likes(weak, master);
    Array.from({ length: 4 }, () => place(Axeman, weak, 6, 3));
    expect(wouldServe(weak, master, game)).to.equal(true);
    join(4, 1, master, weak);
    join(4, 5, master, weak);
    join(7, 6, master, weak);
    expect(wouldServe(weak, master, game)).to.equal(false);
  });

  it('should serve nobody overseas', async (): Promise<void> => {
    const { game, likes, master, weak } = await play((x) =>
      x === 4 || x === 8 ? new Coast() : new Grassland()
    );

    likes(weak, master);
    expect(wouldServe(weak, master, game)).to.equal(false);
  });

  it('should leave peace to whoever they serve', async (): Promise<void> => {
    const { beats, game, join, master, weak } = await play(),
      third = join(4, 1, master, weak),
      think = (player: Player): void =>
        game.rules
          .get(TurnStart)
          .filter(
            (rule) => rule.id() === 'civ4-diplomacy:player/turn-start/wars'
          )
          .forEach((rule) => rule.process(player));

    serve(weak, master, game);
    goToWar(master, third, game);
    [master, weak].forEach((each) => {
      beats(each, third, 0);
      [
        [each, third],
        [third, each],
      ].forEach(([one, other]) =>
        setRemembered(game, one, other, TURNS.war, 100)
      );
    });
    think(weak);
    expect(areEnemies(master, third, game)).to.equal(true);
    think(master);
    expect(areEnemies(weak, third, game)).to.equal(false);
  });

  it('should leave once they’d rather, or if they gave in, once they can', async (): Promise<void> => {
    const { begin, found, game, likes, master, told, weak } = await play(),
      later = (): void => {
        for (let turn = 0; turn < 11; turn++) {
          game.turn.increment();
        }
      };

    likes(weak, master);
    serve(weak, master, game);
    setRemembered(game, weak, master, 'GiveHelp', 0);
    setRemembered(game, weak, master, 'DeclaredWar', 10);
    expect(wouldLeave(weak, game)).to.equal(false);
    later();
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
    expect(told[told.length - 1][3]).to.equal('choice');

    // Nothing but strength frees those who gave in.
    goToWar(master, weak, game);
    serve(weak, master, game);
    later();
    expect(mayRevolt(weak, game)).to.equal(false);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(true);

    const more = found(weak, 7, 6);

    for (let size = 1; size < 10; size++) {
      game.cityGrowth.getByCity(more).grow();
    }

    expect(mayRevolt(weak, game)).to.equal(true);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);
    expect(told[told.length - 1][3]).to.equal('revolt');
  });

  it('should be able to go once they’ve lost half their land', async (): Promise<void> => {
    const { game, master, theirs, weak } = await play(),
      tiles = game.extension(tileOwners);

    serve(weak, master, game);
    expect(mayRevolt(weak, game)).to.equal(false);
    theirs
      .tile()
      .getNeighbours()
      .filter((tile) => (heldBy(theirs) ?? []).includes(tile))
      .forEach((tile) => tiles.release(tile));
    expect(mayRevolt(weak, game)).to.equal(true);
  });

  it('should ask it of people, who have to agree', async (): Promise<void> => {
    const { beats, begin, found, game, likes, master, weak } = await play(),
      dependencies = dependenciesOf(game);

    found(weak, 7, 6);
    game.clients.register(new Client(master));
    likes(weak, master);
    begin(weak);
    expect(isVassal(weak, game)).to.equal(false);

    const temper = temperOf(weak),
      rands = temper.contactRands;

    (temper as any).contactRands = { PermanentAlliance: 1, PeaceTreaty: 1 };

    const may = (surrendering: boolean): boolean => {
      const term = new VassalTerm(weak, master, surrendering);

      return game.rules
        .process(TermValid, term, new Deal(weak, master, term), null as any)
        .every((valid) => valid !== false);
    };

    expect([may(true), may(false)]).to.eql([false, true]);

    try {
      const offer = approach(weak, master, game)!;

      expect(offer.why()).to.equal('Vassalage');
      await startTurn(dependencies, master);
      await answerOffer(
        dependencies,
        offersPutTo(dependencies, master)[0],
        true
      );
      expect(masterOf(weak, game) === master).to.equal(true);

      // Beaten, they come to an enemy, and about nothing else.
      setFree(weak, 'choice', game);
      goToWar(master, weak, game);
      expect(approach(weak, master, game)).to.equal(null);
      beats(master, weak, 100);

      const surrender = approach(weak, master, game)!;

      expect(surrender.why()).to.equal('Surrender');
      await startTurn(dependencies, master);
      await answerOffer(
        dependencies,
        offersPutTo(dependencies, master)[0],
        true
      );
      expect(areEnemies(weak, master, game)).to.equal(false);
      expect(
        game.extension(vassalages).getByVassal(weak)?.surrendered()
      ).to.equal(true);
    } finally {
      (temper as any).contactRands = rands;
    }
  });
});
