import AvailableSpecialistRegistry from '@civ-clone/core-city/AvailableSpecialistRegistry';
/**
 * Offers Civilization IV's specialists, in the order a player goes through them, starting with the Citizen that anybody
 *  taken off a tile becomes. Kinds already there are left alone, so that a game registered twice has each once.
 */
export declare const registerAvailableSpecialists: (
  availableSpecialistRegistry: AvailableSpecialistRegistry
) => void;
export default registerAvailableSpecialists;
