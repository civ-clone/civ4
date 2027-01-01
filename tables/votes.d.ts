export interface VoteEntry {
  key: string;
  name: string;
  populationThreshold: number;
  minVoters: number;
  secretaryGeneral?: boolean;
  diploVotes: {
    [name: string]: number;
  };
  victory?: boolean;
  tradeRoutes?: number;
  freeTrade?: boolean;
  noNukes?: boolean;
  forceCivics?: {
    [name: string]: number;
  };
  forcePeace?: boolean;
  forceNoTrade?: boolean;
  forceWar?: boolean;
  assignCity?: boolean;
  stateReligionVotePercent?: number;
  openBorders?: boolean;
  defensivePact?: boolean;
}
export declare const votes: VoteEntry[];
export default votes;
