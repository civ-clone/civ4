import Vassalage, { vassalages } from '../Vassalage';
import { atWarWith, endWar, isPeaceSworn } from '../../diplomacy/lib/wars';
import { masterOf, sideOf, vassalsOf } from './vassals';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { declareWar } from '@civ-clone/base-diplomacy/lib/declareWar';
import { dependenciesOf } from '../../diplomacy/lib/dependencies';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { isComputer } from '../../diplomacy/lib/isComputer';
import { knowsTrading } from '../../diplomacy/lib/trading';
import { landOf } from '../../score/lib/score';
import { makeContact } from '@civ-clone/base-diplomacy-interaction-contact/makeContact';

/** Why somebody is no longer a vassal: they're strong enough not to be, they'd rather not be, or whoever they served is gone. */
export type FreedBy = 'revolt' | 'choice' | 'end';

const isIn = (player: Player, game: Game): boolean =>
  civilizations(game.players.entries(), game.rules).includes(player) &&
  game.cities.getByPlayer(player).length > 0;

/**
 * Whether `player` could come to serve `master`, were they willing. Nobody serves somebody who serves somebody else, and a
 *  person serves nobody.
 */
export const mayServe = (player: Player, master: Player, game: Game): boolean =>
  player !== master &&
  isComputer(player, game) &&
  [player, master].every(
    (each) => isIn(each, game) && masterOf(each, game) === null
  ) &&
  hasMet(player, master, game) &&
  knowsTrading(master, 'vassalTrading', game) &&
  // To protect somebody is to fight whoever they're fighting, which nobody does while anybody on their side has sworn peace with them.
  (areEnemies(player, master, game) ||
    atWarWith(player, game).every(
      (enemy) =>
        (hasMet(master, enemy, game) && areEnemies(master, enemy, game)) ||
        sideOf(master, game).every((one) =>
          sideOf(enemy, game).every((each) => !isPeaceSworn(one, each, game))
        )
    ));

/** `player` joins whoever they serve in every war they're in, with those they'd not met too, and is at peace with everybody else. */
export const followMaster = (player: Player, game: Game): void => {
  const master = masterOf(player, game);

  if (master === null) {
    return;
  }

  const theirs = atWarWith(master, game);

  civilizations(game.players.entries(), game.rules)
    .filter(
      (other) =>
        other !== player &&
        other !== master &&
        (hasMet(player, other, game) || theirs.includes(other))
    )
    .forEach((other): void => {
      const isMasters = theirs.includes(other);

      if (isMasters) {
        makeContact(game.interactions, player, other, game.rules, game.turn);
      }

      const isOurs = areEnemies(player, other, game);

      if (isMasters && !isOurs) {
        // It's no choice of theirs.
        declareWar(dependenciesOf(game), player, other, true);
      } else if (!isMasters && isOurs) {
        endWar(player, other, game);
      }
    });
};

const meetEachOthers = (player: Player, other: Player, game: Game): void =>
  civilizations(game.players.entries(), game.rules)
    .filter((third) => third !== player && third !== other)
    .forEach((third): void => {
      const unmet = [player, other].filter(
        (each) => !hasMet(each, third, game)
      );

      if (unmet.length === 1) {
        makeContact(game.interactions, unmet[0], third, game.rules, game.turn);
      }
    });

/** `player` is their own again. They go on with whatever wars they're in. */
export const setFree = (player: Player, why: FreedBy, game: Game): void => {
  const registry = game.extension(vassalages),
    vassalage = registry.getByVassal(player);

  if (vassalage === null) {
    return;
  }

  registry.unregister(vassalage);
  game.engine.emit('vassal:freed', player, vassalage.master(), why);
};

/**
 * `player` serves `master` from now on: having given in to them if the two were at war, which is over, and otherwise for
 *  their protection. Says whether it could be.
 */
export const serve = (player: Player, master: Player, game: Game): boolean => {
  if (!mayServe(player, master, game)) {
    return false;
  }

  const surrendered = areEnemies(player, master, game);

  if (surrendered) {
    endWar(player, master, game);
  }

  vassalsOf(player, game).forEach((each) => setFree(each, 'end', game));
  meetEachOthers(player, master, game);

  if (!surrendered) {
    // To protect somebody is to fight those they're fighting.
    atWarWith(player, game).forEach((enemy): void => {
      // They may be fighting them by now, as somebody before is on the same side.
      if (!areEnemies(master, enemy, game)) {
        declareWar(dependenciesOf(game), master, enemy, true);
      }
    });
  }

  game
    .extension(vassalages)
    .register(
      new Vassalage(
        player,
        master,
        surrendered,
        game.turn.value(),
        landOf(player, game)
      )
    );
  followMaster(player, game);
  game.engine.emit('vassal:made', player, master, surrendered);

  return true;
};
