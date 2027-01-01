import { isInReach } from '../../../network/lib/resources';
import { canHave, growingOn } from '../../lib/canHave';
import { grownUp, knownImprovement, knownRoute } from '../../improvementTable';
import Advance from '@civ-clone/core-science/Advance';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { advanceOf } from '../../../science/advanceTable';
import { isPeak } from '../../../world/lib/onTile';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

type Arguments = [Tile, IConstructor<TileImprovement>, Player];

const isImprovement = (subject: IConstructor): boolean =>
  Object.prototype.isPrototypeOf.call(TileImprovement, subject);

/**
 * Makes the rule for each of `Requirements`: that `player` can build it on a tile, as they know how, know how to clear
 *  what it takes the place of, and the tile is theirs and somewhere it can be. A Fort may also be on nobody's tile, and
 *  a road on anybody's.
 */
export const deriveAvailableRules =
  (game: Game): Deriver =>
  (requirement: Requirement): Available[] => {
    const subject = requirement.subject as unknown as typeof TileImprovement,
      advances = requirement.targets as (typeof Advance)[];

    if (requirement.relation !== 'requires' || !isImprovement(subject)) {
      return [];
    }

    const known = knownImprovement(subject),
      route = knownRoute(subject),
      knows = (player: Player, advance: typeof Advance): boolean =>
        game.playerResearch.getByPlayer(player).completed(advance),
      onTile = (tile: Tile): TileImprovement[] =>
        game.tileImprovements.getByTile(tile);

    if (known === null && route === null) {
      return [];
    }

    return [
      new Available(
        requirement.id,
        new Criterion(
          (...[, Improvement]: Arguments): boolean =>
            (Improvement as unknown) === subject
        ),
        new Criterion((...[, , player]: Arguments): boolean =>
          requirement.mode === 'any'
            ? advances.some((advance) => knows(player, advance))
            : advances.every((advance) => knows(player, advance))
        ),
        ...(known === null
          ? [
              new Criterion(
                (...[tile]: Arguments): boolean =>
                  tile.isLand() &&
                  !isPeak(tile) &&
                  onTile(tile).every(
                    (other) =>
                      (knownRoute(other)?.entry.rank ?? -1) < route!.entry.rank
                  )
              ),
              // And a railroad needs Coal or Oil beside it.
              new Criterion(
                (...[tile, , player]: Arguments): boolean =>
                  route!.entry.prereqOrBonuses?.some((keys) =>
                    keys.every((key) => isInReach(key, tile, player, game))
                  ) ?? true
              ),
            ]
          : [
              new Criterion((...[tile, , player]: Arguments): boolean => {
                const owner = game.extension(tileOwners).ownerOf(tile);

                return (
                  owner === player ||
                  (owner === null && known.entry.outsideBorders === true)
                );
              }),
              // Not where it is already, or where it has grown.
              new Criterion((...[tile]: Arguments): boolean =>
                onTile(tile).every((other) => {
                  const there = knownImprovement(other);

                  return there === null || grownUp(there) !== grownUp(known);
                })
              ),
              new Criterion((...[tile, , player]: Arguments): boolean => {
                const growing = growingOn(game, tile)?.key,
                  clearing = known.build?.featureStructs?.find(
                    ({ featureType }) => featureType === growing
                  );

                return (
                  clearing === undefined ||
                  knows(player, advanceOf(clearing.prereqTech))
                );
              }),
              new Criterion((...[tile, , player]: Arguments): boolean =>
                canHave(game, tile, known, player)
              ),
            ])
      ),
    ];
  };

export default deriveAvailableRules;
