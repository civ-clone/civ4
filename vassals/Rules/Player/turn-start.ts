import { followMaster, mayServe, serve, setFree } from '../../lib/become';
import {
  mayRevolt,
  wouldLeave,
  wouldServe,
  wouldSurrender,
  wouldTakeIn,
} from '../../lib/willing';
import { isVassal, vassalsOf } from '../../lib/vassals';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { atWarWith } from '../../../diplomacy/lib/wars';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { isComputer } from '../../../diplomacy/lib/isComputer';
import { temperOf } from '../../../diplomacy/lib/leaders';

/** When computer players come to serve each other, and when they've had enough of it. Who comes to a person waits to be taken in (`approaches`). */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-vassals:player/turn-start/serve',
    // Before anybody thinks of wars.
    new Low(),
    new Effect((player: Player): void => {
      if (!isComputer(player, game)) {
        // Nobody serves who's somebody to play them, such as who's just taken their seat.
        setFree(player, 'choice', game);

        return;
      }

      if (isVassal(player, game)) {
        // They may have met somebody their master's at war with.
        followMaster(player, game);

        if (wouldLeave(player, game)) {
          setFree(player, mayRevolt(player, game) ? 'revolt' : 'choice', game);
        }

        return;
      }

      const victor = atWarWith(player, game).find(
        (other) =>
          isComputer(other, game) &&
          wouldTakeIn(player, game) &&
          wouldSurrender(player, other, game)
      );

      if (victor !== undefined) {
        serve(player, victor, game);

        return;
      }

      const once = temperOf(player).contactRands?.PermanentAlliance ?? 0;

      if (once <= 0 || game.rng() * once >= 1) {
        return;
      }

      const protector = civilizations(game.players.entries(), game.rules).find(
        (other) =>
          isComputer(other, game) &&
          mayServe(player, other, game) &&
          !areEnemies(player, other, game) &&
          wouldServe(player, other, game)
      );

      if (protector !== undefined) {
        serve(player, protector, game);
      }
    })
  ),
  // They see whatever of the world is their vassals'.
  new TurnStart(
    'civ4-vassals:player/turn-start/sight',
    new Low(),
    new Criterion(
      (player: Player): boolean => vassalsOf(player, game).length > 0
    ),
    new Effect((player: Player): void =>
      game.playerWorlds.getByPlayer(player).register(
        ...vassalsOf(player, game)
          .flatMap((vassal) => game.cities.getByPlayer(vassal))
          .flatMap((city) => [city.tile(), ...(heldBy(city) ?? [])])
      )
    )
  ),
];

export default getRules;
