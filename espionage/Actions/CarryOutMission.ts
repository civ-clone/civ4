import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import { MissionOffer } from '../lib/missions';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { carryOut } from '../lib/spies';

/** What one mission is called among the rest: what it is, and what it's done to. */
export const missionKey = ({
  mission,
  target,
}: Pick<MissionOffer, 'mission' | 'target'>): string =>
  target === null ? mission : `${mission}:${target}`;

/** A spy does one of what they could where they are: whichever is chosen. */
export class CarryOutMission extends Action {
  static readonly transient = ['_game'];

  private _game: Game;
  private _offers: MissionOffer[];

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    offers: MissionOffer[],
    game: Game
  ) {
    super(from, to, unit, game.rules);

    this._game = game;
    this._offers = offers;
  }

  /** What there is to choose from: a page asks for it with what else it says of each, so it isn't among the keys. */
  offers(): MissionOffer[] {
    return this._offers;
  }

  // `Action.forUnit` would put the rules where the missions go.
  forUnit(unit: Unit): Action {
    return new CarryOutMission(
      this.from(),
      this.to(),
      unit,
      this._offers,
      this._game
    ) as unknown as Action;
  }

  /** `choice` is one of theirs by its `missionKey`: without one that is, nothing's done. */
  perform(choice?: string): void {
    const chosen = this._offers.find((offer) => missionKey(offer) === choice);

    if (chosen !== undefined) {
      carryOut(this.unit(), chosen.mission, chosen.target, this._game);
    }
  }
}

export default CarryOutMission;
