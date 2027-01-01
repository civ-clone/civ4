import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Player from '@civ-clone/core-player/Player';
/** The religion a player has taken up, if any, and for how many turns yet they hold to that. */
export declare class PlayerReligion extends DataObject {
  private _player;
  private _religion;
  private _settling;
  constructor(player: Player);
  player(): Player;
  religion(): FoundedReligion | null;
  settling(): number;
  change(religion: FoundedReligion | null, settling: number): void;
  /** A turn nearer to being free to change again. */
  settle(): void;
}
export declare class PlayerReligionRegistry extends EntityRegistry<PlayerReligion> {
  private _byPlayer;
  constructor();
  getByPlayer(player: Player): PlayerReligion | null;
  /** The same, made the first time it's wanted. */
  forPlayer(player: Player): PlayerReligion;
}
/** Saved with the game. Whoever isn't among them has never taken one up. */
export declare const playerReligions: import('@civ-clone/core-game/Extension').Extension<PlayerReligionRegistry>;
export default PlayerReligion;
