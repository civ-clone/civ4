export interface VictoryEntry {
  key: string;
  name: string;
  targetScore?: boolean;
  permanent?: boolean;
  endScore?: boolean;
  conquest?: boolean;
  populationPercentLead?: number;
  landPercent?: number;
  minLandPercent?: number;
  cityCulture?: string;
  numCultureCities?: number;
  victoryDelayTurns?: number;
  diploVote?: boolean;
}
export declare const victories: VictoryEntry[];
export default victories;
