import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import FeatureCleared from '../../../improvements/Rules/FeatureCleared';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { featureEntry } from '../../../world/terrainTable';

/** Whatever grows where a city is founded goes, and is no use to it. */
export const getRules = ({
  rules,
  terrainFeatures,
}: Pick<Game, 'rules' | 'terrainFeatures'>): Created[] => [
  new Created(
    'civ4-city:city/created/clear-feature',
    new High(),
    new Effect((city: City): void =>
      terrainFeatures
        .getByTerrain(city.tile().terrain())
        .map((feature) => featureEntry(feature)?.key)
        .filter((key): key is string => key !== undefined)
        .forEach((key) => {
          rules.process(FeatureCleared, city.tile(), key, null);
        })
    )
  ),
];

export default getRules;
