export interface CivilizationEntry {
  key: string;
  name: string;
  buildings?: {
    [name: string]: string;
  };
  units?: {
    [name: string]: string;
  };
  freeUnitClasses?: {
    [name: string]: number;
  };
  freeBuildingClasses?: {
    [name: string]: number;
  };
  freeTechs?: {
    [name: string]: number;
  };
  initialCivics: string[];
  leaders: {
    [name: string]: number;
  };
  noUnits?: string[];
  noBuildings?: string[];
}
export declare const civilizations: CivilizationEntry[];
export default civilizations;
