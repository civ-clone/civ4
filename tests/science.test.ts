import '../index';
import * as classes from '../science/Advances';
import { Deity, Settler } from '../difficulty/Difficulties';
import { Game, defaultGame } from '@civ-clone/core-game';
import { advanceTable, eras } from '../science/advanceTable';
import { eraIndex, eraOf } from '../science/lib/era';
import { nearestSize, worldSizeOf } from '../world/lib/worldSize';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Action from '@civ-clone/core-player/Rules/Action';
import Advance from '@civ-clone/core-science/Advance';
import { ChooseResearch } from '../science/PlayerActions';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Requirements from '@civ-clone/core-science/Rules/Requirements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import { priceOf } from '../science/lib/cost';
import { register } from '../science/registerRules';

// A game of its own with these rules, and a person in it.
const newGame = () => {
  const game = new Game();

  game.advances.register(...defaultGame.advances.entries());
  register(game);

  const join = (
      client: (player: Player) => Client = (player) => new Client(player)
    ): [Player, PlayerResearch] => {
      const player = new Player(game.rules);

      game.players.register(player);
      game.clients.register(client(player));

      return [player, game.playerResearch.getByPlayer(player)];
    },
    price = (advance: typeof Advance, research: PlayerResearch): number =>
      game.rules.process(Cost, advance, research)[0] as number,
    // Whether somebody who knows `known` could learn `advance`.
    canLearn = (
      advance: typeof Advance,
      ...known: (typeof Advance)[]
    ): boolean =>
      game.rules
        .process(
          Requirements,
          advance,
          known.map((Known) => new Known())
        )
        .every((allowed: boolean) => allowed);

  return { game, join, price, canLearn };
};

describe('science', (): void => {
  it('should have every advance, each with a class and an era of its own', (): void => {
    expect(defaultGame.advances.length).to.equal(92);
    expect(new Set(advanceTable.map(({ advance }) => advance)).size).to.equal(
      92
    );
    expect(Object.keys(classes).length).to.equal(92);
    expect(
      eras.map((_, index) => advanceTable.some(({ era }) => era === index))
    ).to.eql(eras.map(() => true));
  });

  it('should tell an advance apart in a save from what else has its name', (): void => {
    const names = advanceTable.map(
      ({ advance }) => (advance as any).type ?? advance.name
    );

    expect(new Set(names).size).to.equal(92);
    expect((classes.Artillery as any).type).to.equal('ArtilleryAdvance');
    expect((classes.Fascism as any).type).to.equal('FascismAdvance');
    expect((classes.Railroad as any).type).not.to.equal(undefined);
  });

  it('should need every one of some advances and any one of others', (): void => {
    const { canLearn } = newGame(),
      {
        Aesthetics,
        Alphabet,
        AnimalHusbandry,
        Construction,
        Masonry,
        Mathematics,
        Pottery,
        Priesthood,
        Writing,
      } = classes;

    // Any one way to it is enough.
    expect(canLearn(Writing)).to.equal(false);
    [Pottery, AnimalHusbandry, Priesthood].forEach((way) =>
      expect(canLearn(Writing, way), way.name).to.equal(true)
    );
    expect(canLearn(Writing, Alphabet, Aesthetics)).to.equal(false);

    // Every one it must have.
    expect(canLearn(Construction, Masonry)).to.equal(false);
    expect(canLearn(Construction, Mathematics)).to.equal(false);
    expect(canLearn(Construction, Masonry, Mathematics)).to.equal(true);
  });

  it('should have the last advance learnt again and again, and no other', (): void => {
    const { FutureTechnology } = classes;

    expect(
      advanceTable
        .filter(({ advance }) => (advance as any).repeatable)
        .map(({ advance }) => advance)
    ).to.eql([FutureTechnology]);

    const { join } = newGame(),
      [, research] = join();

    advanceTable
      .filter(({ advance }) => advance !== FutureTechnology)
      .forEach(({ advance }) => research.addAdvance(advance));

    expect(research.available()).to.eql([FutureTechnology]);

    research.addAdvance(FutureTechnology);

    expect(research.available()).to.eql([FutureTechnology]);
  });

  it('should cost what the level and the world make it, and less the more know it and the more ways there are to it', (): void => {
    const terms = {
      cost: 300,
      rates: [100, 130],
      knownBy: 0,
      civilizations: 7,
      ways: 0,
    };

    expect(priceOf(terms)).to.equal(390);
    expect(priceOf({ ...terms, rates: [60, 130] })).to.equal(234);
    // Each way known is a fifth quicker, and everybody's knowing it three tenths: the player's own civilization is one
    //  of those counted, and never knows it.
    expect(priceOf({ ...terms, ways: 1 })).to.equal(325);
    expect(priceOf({ ...terms, ways: 2 })).to.equal(Math.ceil(39000 / 140));
    expect(priceOf({ ...terms, knownBy: 6 })).to.equal(312);
    expect(priceOf({ ...terms, knownBy: 3, ways: 1 })).to.equal(
      Math.ceil(39000 / 132)
    );
  });

  it('should have a person pay by the game’s level, and a computer player always as at Noble', (): void => {
    const { game, join, price } = newGame(),
      [, person] = join(),
      [, computer] = join((player) => new AIClient(player)),
      prices = (): number[] =>
        [person, computer].map((research) => price(classes.Writing, research)),
      at = (percent: number): number =>
        Math.floor((Math.floor((120 * percent) / 100) * 130) / 100);

    expect(prices()).to.eql([at(100), at(100)]);

    game.difficulty.set(Settler);

    expect(prices()).to.eql([at(60), at(100)]);

    game.difficulty.set(Deity);

    expect(prices()).to.eql([at(130), at(100)]);
  });

  it('should cost less for each way known to it, and for each civilization met that knows it', (): void => {
    const { game, join, price } = newGame(),
      [player, research] = join(),
      others = [join(), join(), join()],
      writing = (): number => price(classes.Writing, research);

    expect(writing()).to.equal(156);

    others.forEach(([, other]) => other.addAdvance(classes.Writing));

    // Nobody the player has met.
    expect(writing()).to.equal(156);

    game.interactions.register(new Contact(player, others[0][0], game.rules));

    // One of four civilizations.
    expect(writing()).to.equal(Math.ceil(15600 / 107));

    research.addAdvance(classes.Pottery);

    expect(writing()).to.equal(Math.ceil(15600 / 127));

    // What the player has learnt themselves makes learning it again no cheaper.
    const future = price(classes.FutureTechnology, research);

    research.addAdvance(classes.FutureTechnology);

    others[0][1].addAdvance(classes.FutureTechnology);

    expect(price(classes.FutureTechnology, research)).to.equal(future);
  });

  it('should ask for something to research, and go by the price as it is each turn', (): void => {
    const { game, join } = newGame(),
      [player, research] = join(),
      asked = (): boolean =>
        game.rules
          .process(Action, player)
          .flat()
          .some((action: unknown) => action instanceof ChooseResearch);

    expect(asked()).to.equal(true);

    research.research(classes.Fishing);

    expect(asked()).to.equal(false);

    const before = research.cost().value();

    game.difficulty.set(Deity);
    game.rules.process(TurnStart, player);

    expect(research.cost().value()).to.be.greaterThan(before);
  });

  it('should have a player in the latest era they know an advance of', (): void => {
    const { join } = newGame(),
      [, research] = join();

    expect(eraIndex(research)).to.equal(0);

    research.addAdvance(classes.Pottery);
    expect(eraOf(research)).to.equal('Ancient');

    research.addAdvance(classes.Construction);
    research.addAdvance(classes.Masonry);
    expect(eraOf(research)).to.equal('Classical');
  });

  it('should play a world of any size as the nearest of the game’s', (): void => {
    expect(nearestSize(84 * 52).key).to.equal('Standard');
    expect(nearestSize(10).key).to.equal('Duel');
    expect(nearestSize(100000).key).to.equal('Huge');

    const world = (width: number, height: number): any => ({
      entries: () => [
        {
          tiles: () => [
            { map: () => ({ width: () => width, height: () => height }) },
          ],
        },
      ],
    });

    expect(worldSizeOf(world(40, 24)).key).to.equal('Duel');
    expect(worldSizeOf(world(128, 80)).key).to.equal('Huge');
    expect(worldSizeOf({ entries: () => [] } as any).key).to.equal('Standard');
  });
});
