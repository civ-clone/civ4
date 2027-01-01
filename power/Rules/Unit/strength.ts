import Effect from '@civ-clone/core-rule/Effect';
import MilitaryStrength from '@civ-clone/core-power/Rules/MilitaryStrength';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../../unit/unitTable';

/** What a unit adds to its player's strength: what it's rated at, in attack only if it ever does. */
export const getRules = (): MilitaryStrength[] => [
  new MilitaryStrength(
    'civ4-power:unit/strength',
    new Effect((unit: Unit) => {
      const entry = unitEntry(unit),
        rating = entry?.powerRating ?? 0;

      return { attack: entry?.onlyDefensive ? 0 : rating, defence: rating };
    })
  ),
];

export default getRules;
