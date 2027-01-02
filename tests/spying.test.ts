import '../index';
import { Gold, Production } from '../city/Yields';
import { Spy, Warrior, Workers } from '../unit/Units';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { takeAll } from '../unit/lib/capture';
import {
  bestMission,
  marksOf,
  spiesWanted,
} from '../computer-player/lib/spies';
import { carryOut, offersFor } from '../espionage/lib/spies';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Coast, Grassland } from '../world/Terrains';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { Aztec } from '../civilizations/Civilizations';
import { dossiers } from '../espionage/Dossier';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { expect } from 'chai';
import { gather } from '../espionage/lib/points';
import { play as playOn } from './lib/play';
import { register as registerComputers } from '../computer-player/registerRules';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { remember } from '@civ-clone/base-attitude';
import { unitsWanted } from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';

describe('computer players’ spies', (): void => {
  const play = async () => {
    const played = await playOn(1, () => new Grassland()),
      { found, game, place, player, rival } = played;

    registerDiplomacy(game);
    registerComputers(game);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    (game as any).rng = Object.assign(() => 0.99, game.rng);

    const home = found(player, 1, 1),
      theirs = found(rival, 4, 1);

    return {
      ...played,
      home,
      theirs,
      gold: game.playerTreasuries.getByPlayerAndType(rival, Gold),
      spy: place(Spy, player, 1, 1),
      wanted: () =>
        unitsWanted(game.rules, home, [
          { unit: Spy, cost: 40, turns: 5 },
        ]).filter(({ have, wanted }) => have < wanted).length,
    };
  };

  it('should go where there’s something to spend, lie low, and do the most they can', async (): Promise<void> => {
    const { game, gold, player, rival, spy, theirs } = await play(),
      order = async (): Promise<void> => {
        spy.moves().set(1);
        await game.strategies.attempt(new PlayerAction(player, spy));
        game.turn.increment();
      };

    await order();
    expect(spy.tile() === theirs.tile()).to.equal(false);
    expect(marksOf(player, game)).to.have.lengthOf(0);
    gather(player, rival, 1000, game);
    expect(marksOf(player, game)).to.have.lengthOf(1);

    for (let turn = 0; turn < 4; turn++) {
      await order();
    }

    expect(spy.tile() === theirs.tile()).to.equal(true);
    gold.set(300);

    await order();
    expect(gold.value()).to.equal(300);

    for (let turn = 0; turn < 6; turn++) {
      await order();
    }

    expect(gold.value()).to.equal(0);
  });

  it('should leave those they like alone, and do no harm to those they’re at peace with', async (): Promise<void> => {
    const { game, gold, learn, player, rival, spy, theirs } = await play();

    gather(player, rival, 10000, game);
    spy.setTile(theirs.tile());
    spy.moves().set(1);
    expect(offersFor(spy, game).map(({ mission }) => mission)).to.include(
      'CityPoisonWater'
    );
    // Nor is the last of their gold worth a spy, or what they're making theirs to spoil.
    gold.set(1);
    game.cityBuilds.getByCity(theirs).add(new Production(50));
    expect(
      offersFor(spy, game).map(({ mission }) => mission)
    ).to.include.members(['DestroyProduction', 'StealTreasury']);
    expect(bestMission(spy, rival, game)).to.equal(null);
    learn(rival, 'Mysticism');
    expect(bestMission(spy, rival, game)?.target).to.equal('Mysticism');
    remember(game, player, rival, 'GiveHelp', 40);
    expect(marksOf(player, game)).to.have.lengthOf(0);
    expect(carryOut(spy, 'Nonsense', null, game)).to.equal(false);
  });

  it('should be built while there’s somebody to spy on', async (): Promise<void> => {
    const { game, home, place, player, rival, spy, wanted } = await play();

    place(Warrior, player, 1, 1);
    spy.destroy();
    expect([spiesWanted(home, game), wanted()]).to.eql([0, 0]);
    gather(player, rival, 1000, game);
    expect([spiesWanted(home, game), wanted()]).to.eql([1, 1]);
    place(Spy, player, 1, 1);
    expect(wanted()).to.equal(0);
  });

  it('should be wanted only where there’s a way in', async (): Promise<void> => {
    // Water down the middle.
    const { found, game, player, rival } = await playOn(1, (x: number) =>
        x === 4 || x === 8 ? new Coast() : new Grassland()
      ),
      far = found(player, 1, 1),
      near = found(player, 7, 6);

    found(rival, 6, 2);
    game.interactions.register(
      new Contact(player, rival, game.rules),
      new Peace(player, rival, game.rules)
    );
    gather(player, rival, 1000, game);
    expect([far, near].map((city) => spiesWanted(city, game))).to.eql([0, 1]);
  });

  it('should get away when those they’re among in the open are taken', async (): Promise<void> => {
    const { at, game, place, player, rival } = await playOn();

    place(Spy, player, 4, 3);

    const spy = place(Spy, rival, 5, 3),
      workers = place(Workers, rival, 5, 3),
      warrior = place(Warrior, player, 4, 3);

    expect(isSeenBy(spy, player, game.rules)).to.equal(false);
    takeAll(warrior, at(5, 3), game);
    expect(workers.destroyed()).to.equal(true);
    expect(spy.destroyed()).to.equal(false);
  });

  it('should each go to somebody else, keep to them, and come home when there’s nobody', async (): Promise<void> => {
    const { found, game, home, place, player, rival, spy, theirs, world } =
        await play(),
      third = new Player(game.rules),
      seen = new PlayerWorld(third, world, game.rules),
      second = place(Spy, player, 1, 1),
      order = async (): Promise<void> => {
        for (const each of [spy, second]) {
          each.moves().set(1);
          await game.strategies.attempt(new PlayerAction(player, each));
        }

        game.turn.increment();
      },
      at = (): boolean[] =>
        [spy, second].map((each) => each.tile() === theirs.tile());

    third.setCivilization(new Aztec());
    game.players.register(third);
    seen.register(...world.entries());
    game.playerWorlds.register(seen);

    const far = found(third, 1, 5);

    game.interactions.register(
      new Contact(player, third, game.rules),
      new Peace(player, third, game.rules)
    );
    gather(player, rival, 1000, game);
    gather(player, third, 900, game);

    for (let turn = 0; turn < 5; turn++) {
      await order();
    }

    expect(at()).to.eql([true, false]);
    expect(second.tile() === far.tile()).to.equal(true);

    // With nothing left to spend there's nothing to stay for.
    [rival, third].forEach((each) => {
      const dossier = game.extension(dossiers).of(player, each)!;

      dossier.spend(dossier.points());
    });

    for (let turn = 0; turn < 6; turn++) {
      await order();
    }

    expect([spy, second].map((each) => each.tile() === home.tile())).to.eql([
      true,
      true,
    ]);
  });
});
