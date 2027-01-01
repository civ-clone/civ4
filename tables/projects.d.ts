export interface ProjectEntry {
  key: string;
  name: string;
  techPrereq: string;
  maxGlobalInstances?: number;
  cost: number;
  everyoneSpecialBuilding?: string;
  allowsNukes?: boolean;
  bonusProductionModifiers?: {
    [name: string]: number;
  };
  techShare?: number;
  anyonePrereqProject?: string;
  maxTeamInstances?: number;
  nukeInterception?: number;
  victoryPrereq?: string;
  spaceship?: boolean;
  prereqProjects?: {
    [name: string]: number;
  };
  victoryThresholds?: {
    [name: string]: number;
  };
  victoryMinThresholds?: {
    [name: string]: number;
  };
  victoryDelayPercent?: number;
  successRate?: number;
}
export declare const projects: ProjectEntry[];
export default projects;
