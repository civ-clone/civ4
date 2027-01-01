export interface SpecialBuildingEntry {
  key: string;
  name: string;
  techPrereq?: string;
  valid?: boolean;
  productionTraits?: {
    [name: string]: number;
  };
  obsoleteTech?: string;
}
export declare const specialBuildings: SpecialBuildingEntry[];
export default specialBuildings;
