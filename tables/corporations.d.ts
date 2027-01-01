export interface CorporationEntry {
  key: string;
  name: string;
  spreadFactor: number;
  spreadCost: number;
  maintenance: number;
  prereqBonuses: string[];
  headquarterCommerces: {
    gold: number;
  };
  yieldsProduced?: {
    food?: number;
    production?: number;
  };
  commercesProduced?: {
    culture?: number;
    research?: number;
    gold?: number;
  };
  bonusProduced?: string;
}
export declare const corporations: CorporationEntry[];
export default corporations;
