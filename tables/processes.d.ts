export interface ProcessEntry {
  key: string;
  name: string;
  techPrereq: string;
  productionToCommerceModifiers: {
    gold?: number;
    research?: number;
    culture?: number;
  };
}
export declare const processes: ProcessEntry[];
export default processes;
