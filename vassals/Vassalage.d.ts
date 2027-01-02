import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** One player serving another: whether they were beaten into it, when it began, and how much land each had then. */
export declare class Vassalage extends DataObject {
  private _vassal;
  private _master;
  private _surrendered;
  private _began;
  private _landThen;
  constructor(
    vassal: Player,
    master: Player,
    surrendered: boolean,
    began: number,
    landThen: number
  );
  vassal(): Player;
  master(): Player;
  /** Whether the vassal gave in to them in a war, rather than asking for their protection. */
  surrendered(): boolean;
  /** The turn it began. */
  began(): number;
  /** How many tiles of land the vassal held then. */
  landThen(): number;
}
export declare class VassalageRegistry extends EntityRegistry<Vassalage> {
  private _byVassal;
  private _byMaster;
  constructor();
  getByVassal(player: Player): Vassalage | null;
  getByMaster(player: Player): Vassalage[];
}
/** Saved with the game: everybody who serves somebody else. */
export declare const vassalages: import('@civ-clone/core-game/Extension').Extension<VassalageRegistry>;
export default Vassalage;
