import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** One player serving another: whether they were beaten into it, when it began, and how much land each had then. */
export class Vassalage extends DataObject {
  private _vassal: Player;
  private _master: Player;
  private _surrendered: boolean;
  private _began: number;
  private _landThen: number;

  constructor(
    vassal: Player,
    master: Player,
    surrendered: boolean,
    began: number,
    landThen: number
  ) {
    super();

    this._vassal = vassal;
    this._master = master;
    this._surrendered = surrendered;
    this._began = began;
    this._landThen = landThen;

    this.addKey('vassal', 'master', 'surrendered', 'began', 'landThen');
  }

  vassal(): Player {
    return this._vassal;
  }

  master(): Player {
    return this._master;
  }

  /** Whether the vassal gave in to them in a war, rather than asking for their protection. */
  surrendered(): boolean {
    return this._surrendered;
  }

  /** The turn it began. */
  began(): number {
    return this._began;
  }

  /** How many tiles of land the vassal held then. */
  landThen(): number {
    return this._landThen;
  }
}

export class VassalageRegistry extends EntityRegistry<Vassalage> {
  private _byVassal = this.index(
    (vassalage: Vassalage): Player => vassalage.vassal()
  );
  private _byMaster = this.index(
    (vassalage: Vassalage): Player => vassalage.master()
  );

  constructor() {
    super(Vassalage);
  }

  getByVassal(player: Player): Vassalage | null {
    return this._byVassal.get(player)[0] ?? null;
  }

  getByMaster(player: Player): Vassalage[] {
    return this._byMaster.get(player);
  }
}

/** Saved with the game: everybody who serves somebody else. */
export const vassalages = defineExtension('civ4-vassals:vassalages', {
  create: () => new VassalageRegistry(),
  disposition: 'state',
});

export default Vassalage;
