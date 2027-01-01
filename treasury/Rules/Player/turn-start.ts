import { Gold, Research } from '../../../city/Yields';
import { firstToGo, setTurnsOnStrike, turnsOnStrike } from '../../lib/strike';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { defines } from '../../../tables/defines';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { totalsOf } from '../../lib/totals';

/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-treasury:player/turn-start/collect',
    new Priority(950),
    new Effect((player: Player): void => {
      const treasury = game.playerTreasuries.getByPlayerAndType(player, Gold),
        cities = game.cities.getByPlayer(player),
        [research] = totalsOf(cities, Research);

      treasury
        .income()
        .forEach(({ source, value }) => treasury.add(new Gold(value, source)));
      game.playerResearch
        .getByPlayer(player)
        .add(new Research(defines.BASE_RESEARCH_RATE + research, City.name));

      const unpaid = treasury.value() < 0;

      if (unpaid) {
        treasury.set(0);
      }

      if (!unpaid || cities.length === 0 || isBarbarian(player)) {
        setTurnsOnStrike(player, 0, game);

        return;
      }

      const turns = turnsOnStrike(player, game) + 1;

      setTurnsOnStrike(player, turns, game);

      // One goes the second turn, and more the longer it lasts, until the rest can be paid.
      for (
        let count = 0;
        count < Math.floor(turns / 2) &&
        (count === 0 || treasury.perTurn() < 0);
        count++
      ) {
        const unit = firstToGo(player, game);

        if (unit === null) {
          return;
        }

        game.engine.emit('unit:unpaid', unit);
        unit.destroy();
      }
    })
  ),
];

export default getRules;
