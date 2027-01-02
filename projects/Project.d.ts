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
export declare class Project extends Buildable {
  private _player;
  constructor(player: Player);
  static build(city: City): BuildableInstance;
  player(): Player;
}
export default Project;
