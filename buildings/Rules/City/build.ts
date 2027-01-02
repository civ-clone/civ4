import { religionCalled } from '../../../religion/religionTable';
import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { KnownBuilding, buildingTable } from '../../buildingTable';
import { buildingsIn, countOf, versionFor } from '../../lib/buildings';
import {
  hasReligion,
  hasStateReligion,
  isHolyCity,
} from '../../../religion/lib/religions';
import { corporationCalled } from '../../../corporations/corporationTable';
import { mayBeFoundedIn } from '../../../corporations/lib/found';
import { isOnRiver } from '../../../world/lib/onTile';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { NationalWonder } from '../../NationalWonders';
import { Production } from '../../../world/Yields';
import Tile from '@civ-clone/core-world/Tile';
import { isByWater } from '../../../world/lib/isByWater';
import { builtOnceRule } from '@civ-clone/base-wonder/lib/buildRules';
import { defines } from '../../../tables/defines';
import { bestLevelEver, civilizationsEver } from '../../lib/ever';
import { latitudeOf } from '../../../world/lib/latitude';
import {
  notBuiltRule,
  siteRule,
} from '@civ-clone/base-city-improvement-rules/lib/build';
import { oneEachRules } from '@civ-clone/base-wonder/lib/oneEach';
import { worldSizeOf } from '../../../world/lib/worldSize';

/** Whether a building of `entry`'s may stand where `tile` is: by the sea, by a river, or on land enough. */
export const isValidSite = (
  { entry }: KnownBuilding,
  tile: Tile,
  game: Pick<Game, 'landMasses' | 'terrainFeatures'>
): boolean => {
  const size = entry.minAreaSize ?? 1,
    byRiver = (): boolean => isOnRiver(tile, game.terrainFeatures);

  // With both, either does.
  return entry.water
    ? (entry.river === true && byRiver()) || isByWater(tile, size)
    : (game.landMasses.getByTile(tile)?.tiles().length ?? 0) >= size &&
        (!entry.river || byRiver());
};

/**
 * How many of each other class `player` needs in their cities to build another of `known`: a Cathedral two Temples and a
 *  second one four, but a national wonder the same however many it's asked for.
 */
export const classesNeeded = (
  { entry, kind, limit }: KnownBuilding,
  city: City,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'landMasses'>
): [string, number][] =>
  Object.entries(entry.prereqBuildingClasses ?? {}).map(([key, count]) => [
    key,
    Math.floor(
      (count *
        (100 +
          (worldSizeOf(game.landMasses).buildingClassPrereqModifier ?? 0))) /
        100
    ) * (limit === null ? countOf(city.player(), kind.key, game) + 1 : 1),
  ]);

/** What a city may build, besides what each thing needs (`Requirements`). */
export const getRules = (game: Game): ReturnType<typeof oneEachRules> => [
  notBuiltRule('civ4-buildings:city/build/not-built', game.cityImprovements),
  builtOnceRule('civ4-buildings', game.wonders, game.cityImprovements),
  ...oneEachRules('civ4-buildings', NationalWonder, Production, game),

  // A city has room for only so many national wonders.
  new Build(
    'civ4-buildings:city/build/national-wonders',
    NationalWonder,
    new Criterion((city: City, BuildItem: IConstructor): boolean =>
      Object.prototype.isPrototypeOf.call(NationalWonder, BuildItem)
    ),
    new Effect(
      (city: City): IBuildCriterion =>
        new Criterion(
          (): boolean =>
            buildingsIn(city, game).filter(
              ({ kind, limit }) => limit === 'nation' && !kind.noLimit
            ).length < defines.MAX_NATIONAL_WONDERS_PER_CITY
        )
    )
  ),

  ...buildingTable.flatMap((known): Build[] => {
    const { building, entry, kind, limit } = known,
      rule = (name: string, allows: (city: City) => boolean): Build =>
        siteRule(
          `civ4-buildings:city/build/${name}/${building.name}`,
          building,
          allows
        );

    return [
      rule(
        'own-version',
        (city) => versionFor(city.player(), kind)?.building === building
      ),
      ...(entry.water || entry.river || entry.minAreaSize
        ? [rule('site', (city) => isValidSite(known, city.tile(), game))]
        : []),
      ...(entry.maxLatitude !== undefined
        ? [
            rule(
              'latitude',
              (city) =>
                latitudeOf(city.tile(), city.tile().map()) <= entry.maxLatitude!
            ),
          ]
        : []),
      // One city of a player's at a time goes about a wonder.
      ...(limit !== null
        ? [
            rule(
              'under-way',
              (city) =>
                !game.cityBuilds.some(
                  (other) =>
                    other.city() !== city &&
                    other.city().player() === city.player() &&
                    !other.city().destroyed() &&
                    (other.building()?.item() as unknown) === building
                )
            ),
          ]
        : []),
      ...(entry.prereqReligion !== undefined
        ? [
            rule('religion', (city) =>
              hasReligion(city, entry.prereqReligion!, game)
            ),
          ]
        : []),
      // A shrine only stands where its religion began.
      ...(entry.holyCity !== undefined
        ? [
            rule('holy-city', (city) =>
              isHolyCity(city, religionCalled(entry.holyCity!), game)
            ),
          ]
        : []),
      // A corporation's are its headquarters, where there's something for it to work with.
      ...(entry.foundsCorporation !== undefined
        ? [
            rule('corporation', (city) =>
              mayBeFoundedIn(
                city,
                corporationCalled(entry.foundsCorporation!),
                game
              )
            ),
          ]
        : []),
      ...(entry.governmentCenter
        ? [
            rule('one-government', (city) =>
              buildingsIn(city, game).every(
                (has) => !has.entry.governmentCenter
              )
            ),
          ]
        : []),
      ...(entry.citiesPrereq !== undefined
        ? [
            rule(
              'cities',
              (city) =>
                game.cities.getByPlayer(city.player()).length >=
                entry.citiesPrereq!
            ),
          ]
        : []),
      ...(entry.prereqBuildingClasses !== undefined
        ? [
            rule('several', (city) =>
              classesNeeded(known, city, game).every(
                ([key, count]) => countOf(city.player(), key, game) >= count
              )
            ),
          ]
        : []),
      ...(entry.levelPrereq !== undefined
        ? [
            rule(
              'veteran',
              (city) => bestLevelEver(city.player(), game) >= entry.levelPrereq!
            ),
          ]
        : []),
      ...(entry.stateReligion
        ? [rule('state-religion', (city) => hasStateReligion(city, game))]
        : []),
      ...(entry.teamsPrereq !== undefined
        ? [
            rule(
              'civilizations',
              () => civilizationsEver(game) >= entry.teamsPrereq!
            ),
          ]
        : []),
    ];
  }),
];

export default getRules;
