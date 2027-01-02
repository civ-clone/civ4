import { KnownReligion, religionCalled } from '../../religion/religionTable';
import { religionsIn, stateReligionOf } from '../../religion/lib/religions';
import City from '@civ-clone/core-city/City';
import Council from '@civ-clone/base-council/Council';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry } from '../../tables/votes';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { workingIn } from '../../buildings/lib/buildings';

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
export const seatOf = (
  name: string,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
): City | null =>
  game.cities
    .entries()
    .find(
      (city) =>
        !city.destroyed() &&
        workingIn(city, game).some(
          ({ entry: { diploVoteType } }) => diploVoteType === name
        )
    ) ?? null;

export const religionOf = (council: Council): KnownReligion | null => {
  const basis = council.basis();

  return basis === null ? null : religionCalled(basis);
};

export const chamberOf = (council: Council, game: Game): Chamber => {
  const religion = religionOf(council),
    everybody = civilizations(game.players.entries(), game.rules),
    isOfIt = (player: Player): boolean =>
      religion !== null && stateReligionOf(player, game) === religion,
    people = new Map(
      everybody.map((player): [Player, number] => [
        player,
        game.cities
          .getByPlayer(player)
          .filter(
            (city) =>
              !city.destroyed() &&
              (religion === null || religionsIn(city, game).includes(religion))
          )
          .reduce(
            (total, city) => total + game.cityGrowth.getByCity(city).size(),
            0
          ),
      ])
    ),
    members = everybody.filter((player) => people.get(player)! > 0),
    full = members.filter(
      (player) =>
        (religion === null || isOfIt(player)) && !council.isOutcast(player)
    ),
    holder = seatOf(council.name(), game)?.player() ?? null,
    // Whoever has the building always does, and then those with the most people.
    standing = holder !== null && everybody.includes(holder) ? [holder] : [],
    candidates = [
      ...standing,
      ...full
        .filter((player) => player !== holder)
        .sort((one, other) => people.get(other)! - people.get(one)!)
        .slice(0, defines.TEAM_VOTE_MIN_CANDIDATES - standing.length),
    ],
    votesOf = (
      player: Player,
      { stateReligionVotePercent = 0 }: VoteEntry
    ): number =>
      Math.floor(
        ((people.get(player) ?? 0) *
          (100 + (isOfIt(player) ? stateReligionVotePercent : 0))) /
          100
      ),
    possible = (vote: VoteEntry): number =>
      everybody.reduce((total, player) => total + votesOf(player, vote), 0);

  return {
    candidates,
    council,
    full,
    members,
    needed: (vote) =>
      Math.floor((possible(vote) * vote.populationThreshold) / 100),
    possible,
    religion,
    votesOf,
  };
};

export default chamberOf;
