export interface GoodyEntry {
  key: string;
  name: string;
  gold?: number;
  goldRand1?: number;
  goldRand2?: number;
  mapOffset?: number;
  mapRange?: number;
  mapProb?: number;
  unitClass?: string;
  experience?: number;
  healing?: number;
  damagePrereq?: number;
  tech?: boolean;
  bad?: boolean;
  barbarianClass?: string;
  barbarianUnitProb?: number;
  minBarbarians?: number;
}
export declare const goodies: GoodyEntry[];
export default goodies;
