export interface ReligionEntry {
  key: string;
  name: string;
  techPrereq: string;
  freeUnitClass: string;
  spreadFactor: number;
  globalReligionCommerces: {
    gold: number;
  };
  holyCityCommerces: {
    culture: number;
  };
  stateReligionCommerces: {
    culture: number;
  };
  freeUnits?: number;
}
export declare const religions: ReligionEntry[];
export default religions;
