import { followMaster, setFree } from '../../lib/become';
import { masterOf, vassalsOf } from '../../lib/vassals';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import PeaceTerm from '@civ-clone/base-deal-term-peace/PeaceTerm';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { declareWar } from '@civ-clone/base-diplomacy/lib/declareWar';
import { dependenciesOf } from '../../../diplomacy/lib/dependencies';
import { endWar } from '../../../diplomacy/lib/wars';
import { makeContact } from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import { termIs } from '@civ-clone/core-deal/criteria';

/** Whoever serves somebody has the wars they have, and no others, for as long as they do. */
export const getRules = (
  game: Game
): (DeclaredWar | Defeated | MayEnterLand | TermCarriedOut | TermValid)[] => {
  const follow = (...players: Player[]): void =>
      players
        .flatMap((player) => [player, ...vassalsOf(player, game)])
        .forEach((player) => followMaster(player, game)),
    bothServeNobody = (player: Player, other: Player): boolean =>
      [player, other].every((each) => masterOf(each, game) === null);

  return [
    new DeclaredWar(
      'civ4-vassals:declared-war/together',
      new Low(),
      new Effect((by: Player, against: Player, forced: boolean): void => {
        // Who goes for somebody has whoever protects them to reckon with.
        const [first, other] = [by, against].map(
          (player) => masterOf(player, game) ?? player
        );

        if (first === other) {
          return;
        }

        // Until they've met they can't be at war, though nor are they at peace.
        makeContact(game.interactions, first, other, game.rules, game.turn);

        if (!areEnemies(first, other, game)) {
          declareWar(
            dependenciesOf(game),
            first,
            other,
            forced || first !== by
          );
        }

        follow(first, other);
      })
    ),
    // A peace two people agree to is everybody's on either side too.
    new TermCarriedOut(
      'civ4-vassals:term/carried-out/peace',
      new Low(),
      termIs(PeaceTerm),
      new Effect((term: Term): void => endWar(term.from(), term.to(), game))
    ),
    new Defeated(
      'civ4-vassals:player/defeated/free',
      new Effect((player: Player): void => {
        setFree(player, 'end', game);
        vassalsOf(player, game).forEach((vassal) =>
          setFree(vassal, 'end', game)
        );
      })
    ),
    // It's not for them to say, nor for anybody to make peace with them alone.
    new TermValid(
      'civ4-vassals:term/valid/peace',
      termIs(PeaceTerm),
      new Effect((term: Term): boolean =>
        bothServeNobody(term.from(), term.to())
      )
    ),
    // The other way round needs their borders open.
    new MayEnterLand(
      'civ4-vassals:unit/may-enter-land',
      new Effect(
        (unit: Unit, tile: Tile, partner: Player): boolean =>
          masterOf(partner, game) === unit.player()
      )
    ),
  ];
};

export default getRules;
