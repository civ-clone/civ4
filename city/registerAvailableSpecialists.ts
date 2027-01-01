import AvailableSpecialistRegistry from '@civ-clone/core-city/AvailableSpecialistRegistry';
import { Citizen } from './Specialists';
import { specialistTable } from './specialistTable';

/**
 * Offers Civilization IV's specialists, in the order a player goes through them, starting with the Citizen that anybody
 *  taken off a tile becomes. Kinds already there are left alone, so that a game registered twice has each once.
 */
export const registerAvailableSpecialists = (
  availableSpecialistRegistry: AvailableSpecialistRegistry
): void =>
  availableSpecialistRegistry.register(
    ...specialistTable
      .map(({ specialist }) => specialist)
      .sort((a, b) => Number(b === Citizen) - Number(a === Citizen))
      .filter(
        (SpecialistType) =>
          !availableSpecialistRegistry.includes(SpecialistType)
      )
  );

export default registerAvailableSpecialists;
