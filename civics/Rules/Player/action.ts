import {
  AdoptCivics,
  CompleteProduction,
  DraftCitizen,
  HurryWithCitizens,
} from '../../PlayerActions';
import { citizensToHurry, goldToHurry } from '../../lib/hurry';
import Action from '@civ-clone/core-player/Rules/Action';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { canDraft } from '../../lib/draft';
import { civicsToAdopt } from '../../lib/revolution';

/** What a player can do by how they govern: change it, and hurry or draft their people where it lets them. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-civics:player/action/adopt',
    // After what has to be done.
    new Low(),
    new Effect((player: Player): PlayerAction[] => {
      const civics = civicsToAdopt(player, game);

      return civics.length === 0
        ? []
        : [
            new AdoptCivics(
              player,
              civics.map(({ key }) => key)
            ),
          ];
    })
  ),
  new Action(
    'civ4-civics:player/action/cities',
    new Low(),
    new Effect((player: Player): PlayerAction[] =>
      game.cities.getByPlayer(player).flatMap((city: City): PlayerAction[] => {
        const cityBuild = game.cityBuilds.getByCity(city),
          gold = goldToHurry(cityBuild, game),
          citizens = citizensToHurry(city, game),
          unit = canDraft(city, game);

        return [
          ...(gold !== null &&
          game.playerTreasuries.getByPlayerAndType(player, Gold).value() >= gold
            ? [new CompleteProduction(player, cityBuild)]
            : []),
          ...(citizens === null
            ? []
            : [new HurryWithCitizens(player, city, citizens)]),
          ...(unit === null ? [] : [new DraftCitizen(player, city, unit)]),
        ];
      })
    )
  ),
];

export default getRules;
