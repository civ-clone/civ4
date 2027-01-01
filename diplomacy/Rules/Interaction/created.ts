import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';

/** People meet in peace, and stay in it until one of them declares war. */
export const getRules = (
  game: Pick<Game, 'interactions' | 'rules'>
): Created[] => [
  new Created(
    'civ4-diplomacy:interaction/created/meets-in-peace',
    new Criterion(
      (interaction: Interaction): boolean => interaction instanceof Contact
    ),
    new Effect((interaction: Interaction): void => {
      const [player, other] = interaction.players();

      makePeace(
        {
          interactionRegistry: game.interactions,
          ruleRegistry: game.rules,
        } as Dependencies,
        player,
        other
      );
    })
  ),
];

export default getRules;
