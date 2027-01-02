import { Game } from '@civ-clone/core-game';
import { IInteraction } from '@civ-clone/core-diplomacy/Interaction';
import Effect from '@civ-clone/core-rule/Effect';
import Interaction from '@civ-clone/core-diplomacy/Rules/Negotiation/Interaction';

/** What's said in talks is kept, as the talks are. */
export const getRules = (game: Pick<Game, 'interactions'>): Interaction[] => [
  new Interaction(
    'civ4-diplomacy:negotiation/interaction/register',
    new Effect((interaction: IInteraction): void =>
      game.interactions.register(interaction)
    )
  ),
];

export default getRules;
