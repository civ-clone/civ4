import { CivilizationEntry, civilizations } from '../tables/civilizations';
import Player from '@civ-clone/core-player/Player';

// The class of each civilization, by its name, where it isn't the table's own less its "Empire".
const named: { [key: string]: string } = {
    America: 'American',
    BarbarianState: 'Barbarian',
    IncanEmpire: 'Inca',
    MalineseEmpire: 'Malian',
    MayaEmpire: 'Mayan',
    MongolianEmpire: 'Mongol',
  },
  byClass = new Map<string, CivilizationEntry>(
    civilizations.map((entry) => [
      named[entry.key] ?? entry.key.replace(/Empire$/, ''),
      entry,
    ])
  );

/** What the table has of `player`'s civilization, or nothing for one of another game's. */
export const civilizationOf = (player: Player): CivilizationEntry | null =>
  byClass.get(player.civilization()?.constructor.name ?? '') ?? null;

export default civilizationOf;
