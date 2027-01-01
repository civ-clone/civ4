import Added from '@civ-clone/core-player/Rules/Added';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import Player from '@civ-clone/core-player/Player';
import { addPlayerTreasury } from '@civ-clone/base-treasury/lib/treasury';
import { eras } from '../../../tables/eras';

/** The gold that everybody starts with, a game that starts later than the Ancient era not being one of ours yet. */
export const STARTING_GOLD = eras[0].startingGold ?? 0;

export const getRules = ({
  cityBuilds,
  playerTreasuries,
  rules,
}: Pick<Game, 'cityBuilds' | 'playerTreasuries' | 'rules'>): Added[] => [
  new Added(
    'civ4-treasury:player/added/treasury',
    new Effect((player: Player): void =>
      addPlayerTreasury(
        player,
        Gold,
        STARTING_GOLD,
        playerTreasuries,
        cityBuilds,
        rules
      )
    )
  ),
];

export default getRules;
