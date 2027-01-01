import '../index';
import * as classes from '../science/Advances';
import { advanceTable, eras } from '../science/advanceTable';
import Advance from '@civ-clone/core-science/Advance';
import { Deity, Settler } from '../difficulty/Difficulties';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Requirements from '@civ-clone/core-science/Rules/Requirements';
import { defaultGame as game } from '@civ-clone/core-game';
import { expect } from 'chai';
import { nearestSize } from '../world/lib/worldSize';
import { priceOf } from '../science/lib/cost';

// Whether somebody who knows `known` could learn `advance`.
const canLearn = (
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

describe('science', (): void => {
  it('should have every advance, each with a class and an era of its own', (): void => {
    expect(game.advances.length).to.equal(92);
    expect(new Set(advanceTable.map(({ advance }) => advance)).size).to.equal(
      92
    );
    expect(Object.keys(classes).length).to.equal(92);
    expect(
      eras.map((_, index) => advanceTable.some(({ era }) => era === index))
    ).to.eql(eras.map(() => true));
  });

  it('should need every one of some advances and any one of others', (): void => {
    const { Alphabet, AnimalHusbandry, Aesthetics, Pottery, Writing } = classes,
      { Mathematics, Masonry, Construction } = classes,
      { Priesthood } = classes;

    // Any one way to it is enough.
    expect(canLearn(Writing)).to.equal(false);
    [Pottery, AnimalHusbandry, Priesthood].forEach((way) =>
      expect(canLearn(Writing, way), way.name).to.equal(true)
    );
    expect(canLearn(Writing, Alphabet, Aesthetics)).to.equal(false);

    // Every one it must have.
    expect(canLearn(Construction, Masonry)).to.equal(false);
    expect(canLearn(Construction, Masonry, Mathematics)).to.equal(true);
  });

  it('should cost what the level and the world make it, and less the more know it and the more ways there are to it', (): void => {
    const terms = {
      cost: 300,
      rates: [100, 130],
      knownBy: 0,
      others: 6,
      ways: 0,
    };

    expect(priceOf(terms)).to.equal(390);
    expect(priceOf({ ...terms, rates: [60, 130] })).to.equal(234);
    // Each way known is a fifth quicker, and everybody else's knowing it three tenths.
    expect(priceOf({ ...terms, ways: 1 })).to.equal(325);
    expect(priceOf({ ...terms, ways: 2 })).to.equal(Math.ceil(39000 / 140));
    expect(priceOf({ ...terms, knownBy: 6 })).to.equal(300);
    expect(priceOf({ ...terms, knownBy: 3, ways: 1 })).to.equal(
      Math.ceil(39000 / 135)
    );
    expect(priceOf({ ...terms, others: 0 })).to.equal(390);
  });

  it('should ask each player the price at the game’s level', (): void => {
    const research = new PlayerResearch(
        new Player(game.rules),
        game.advances,
        game.rules
      ),
      cost = (): number =>
        game.rules.process(Cost, classes.Writing, research)[0] as number,
      noble = cost();

    game.difficulty.set(Settler);

    const settler = cost();

    game.difficulty.set(Deity);

    const deity = cost();

    expect(settler).to.be.lessThan(noble);
    expect(deity).to.be.greaterThan(noble);
    expect([settler, deity]).to.eql([
      Math.floor((Math.floor((120 * 60) / 100) * 130) / 100),
      Math.floor((Math.floor((120 * 130) / 100) * 130) / 100),
    ]);
  });

  it('should play a world of any size as the nearest of the game’s', (): void => {
    expect(nearestSize(84 * 52).key).to.equal('Standard');
    expect(nearestSize(10).key).to.equal('Duel');
    expect(nearestSize(100000).key).to.equal('Huge');
  });
});
