import Action from '@civ-clone/core-goody-hut/Action';
import { Game } from '@civ-clone/core-game';
import { GoodyEntry } from '../tables/goodies';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';
export { Advance } from '@civ-clone/base-goody-hut-advance/Advance';
export { Gold } from '@civ-clone/base-goody-hut-gold/Gold';
export { Nomads } from '@civ-clone/base-goody-hut-nomads/Nomads';
/** What a village comes to, as the table has it. */
declare class VillageOutcome extends Action {
  static readonly transient: string[];
  protected _entry: GoodyEntry;
  protected _game: Game;
  constructor(goodyHut: GoodyHut, unit: Unit, entry: GoodyEntry, game: Game);
}
/** The villagers tell of somewhere not far off. */
export declare class VillageMap extends VillageOutcome {
  perform(): void;
}
/** The villagers teach the unit to fight. */
export declare class VillageLesson extends VillageOutcome {
  perform(): void;
}
/** The villagers tend to the unit. */
export declare class VillageHealing extends VillageOutcome {
  perform(): void;
}
/** The villagers fight: some of them come out on each side, and never fewer than so many where there's room. */
export declare class VillageAmbush extends VillageOutcome {
  perform(): void;
}
