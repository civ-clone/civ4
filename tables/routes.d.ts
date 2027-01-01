export interface RouteEntry {
  key: string;
  name: string;
  movement: number;
  flatMovement: number;
  techMovementChanges?: {
    [name: string]: number;
  };
  prereqOrBonuses?: string[][];
}
export declare const routes: RouteEntry[];
export default routes;
