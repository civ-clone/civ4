export interface BuildEntry {
  key: string;
  name: string;
  prereqTech?: string;
  time?: number;
  routeType?: string;
  improvementType?: string;
  featureStructs?: {
    featureType: string;
    prereqTech: string;
    time: number;
    remove: boolean;
    production?: number;
  }[];
  kill?: boolean;
}
export declare const builds: BuildEntry[];
export default builds;
