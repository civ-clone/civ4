import Specialist from '@civ-clone/core-city/Specialist';

export { Scientist } from '@civ-clone/library-city/Specialists';

export class Artist extends Specialist {}
/** What anybody is who works no tile, and for whom no building has better work. */
export class Citizen extends Specialist {}
export class Engineer extends Specialist {}
export class Merchant extends Specialist {}
export class Priest extends Specialist {}
/** The tables' Spy, which the unit already is. */
export class SpySpecialist extends Specialist {}
