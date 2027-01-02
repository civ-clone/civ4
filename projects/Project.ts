import {
  Buildable,
  BuildableInstance,
} from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';

/**
 * Something a whole civilization carries out, though one of its cities does the work. It stands nowhere, so it's nobody's
 *  to take and isn't lost with the city.
 */
export class Project extends Buildable {
  private _player: Player;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player');
  }

  static build(city: City): BuildableInstance {
    return new this(city.player());
  }

  player(): Player {
    return this._player;
  }
}

export default Project;
