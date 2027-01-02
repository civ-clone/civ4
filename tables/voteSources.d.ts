export interface VoteSourceEntry {
  key: string;
  name: string;
  voteInterval: number;
  religionYields?: {
    production: number;
  };
}
export declare const voteSources: VoteSourceEntry[];
export default voteSources;
