export interface SpecialistEntry {
  key: string;
  name: string;
  visible?: boolean;
  yields?: {
    production?: number;
    food?: number;
  };
  greatPeopleUnitClass?: string;
  greatPeopleRateChange?: number;
  commerces?: {
    gold?: number;
    research?: number;
    culture?: number;
    espionage?: number;
  };
  experience?: number;
}
export declare const specialists: SpecialistEntry[];
export default specialists;
