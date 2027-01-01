export interface BuildingClassEntry {
  key: string;
  name: string;
  maxPlayerInstances?: number;
  extraPlayerInstances?: number;
  noLimit?: boolean;
  defaultBuilding: string;
  maxGlobalInstances?: number;
  monument?: boolean;
}
export declare const buildingClasses: BuildingClassEntry[];
export default buildingClasses;
