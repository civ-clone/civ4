import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { civicTotal } from '../../../civics/lib/civics';
import { growths } from '../../Growth';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { improvementTable, knownImprovement } from '../../improvementTable';
import Player from '@civ-clone/core-player/Player';

/** How much what `player` has worked grows each turn: twice as much, for those who let everybody go free. */
export const growthRate = (player: Player, game: Game): number =>
  Math.floor(
    Math.max(
      0,
      100 +
        civicTotal(
          player,
          ({ improvementUpgradeRateModifier }) =>
            improvementUpgradeRateModifier,
          game
        )
    ) / 100
  );

/** A Cottage somebody works becomes a Hamlet in time, and that a Village, and that a Town. */
export const getRules = (game: Game): End[] => [
  new End(
    'civ4-improvements:turn/end/growth',
    new Effect((): void =>
      game.tileImprovements.entries().forEach((improvement): void => {
        const { improvementUpgrade, upgradeTime } =
            knownImprovement(improvement)?.entry ?? {},
          tile = improvement.tile(),
          holder = holderOf(tile);

        if (
          improvementUpgrade === undefined ||
          holder === null ||
          !game.workedTiles.getByTile(tile)
        ) {
          return;
        }

        if (
          game.extension(growths).add(improvement, growthRate(holder, game)) >=
          (upgradeTime ?? 0)
        ) {
          const Next = improvementTable.find(
            ({ entry }) => entry.key === improvementUpgrade
          )!.improvement;

          new Next(tile, game.rules);
          game.engine.emit(
            'tile-improvement:grown',
            tile,
            game.tileImprovements
              .getByTile(tile)
              .find((other) => other instanceof Next),
            improvement
          );
        }
      })
    )
  ),
];

export default getRules;
