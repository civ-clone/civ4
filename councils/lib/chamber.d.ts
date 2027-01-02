import { KnownReligion } from '../../religion/religionTable';
import City from '@civ-clone/core-city/City';
import Council from '@civ-clone/base-council/Council';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry } from '../../tables/votes';
/** A council as it stands: who sits in it, and what each has to say there. */
export interface Chamber {
  council: Council;
  /** Whose it is, by the religion it was founded on: the Apostolic Palace's. */
  religion: KnownReligion | null;
  /** Everybody with a vote. */
  members: Player[];
  /** Those with a say in everything: of the religion it's founded on, if any, and loyal to it. */
  full: Player[];
  /** Who stands when somebody's to be chosen. */
  candidates: Player[];
  /** How many votes `player` has on `vote`. */
  votesOf(player: Player, vote: VoteEntry): number;
  /** How many there are altogether. */
  possible(vote: VoteEntry): number;
  /** How many it takes. */
  needed(vote: VoteEntry): number;
}
/** The city whose building has `council` meet, while it stands and is of any use. */
export declare const seatOf: (
  name: string,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
) => City | null;
export declare const religionOf: (council: Council) => KnownReligion | null;
export declare const chamberOf: (council: Council, game: Game) => Chamber;
export default chamberOf;
