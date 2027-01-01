import {
  Castle,
  CoalPlant,
  CustomsHouse,
  Forge,
  Grocer,
  Jail,
  Laboratory,
  Levee,
  Lighthouse,
  Observatory,
  Stable,
  Theatre,
} from './NewBuildings';
import Aqueduct from '@civ-clone/base-city-improvement-aqueduct/Aqueduct';
import Bank from '@civ-clone/base-city-improvement-bank/Bank';
import Barracks from '@civ-clone/base-city-improvement-barracks/Barracks';
import CityWalls from '@civ-clone/base-city-improvement-citywalls/CityWalls';
import Colosseum from '@civ-clone/base-city-improvement-colosseum/Colosseum';
import Courthouse from '@civ-clone/base-city-improvement-courthouse/Courthouse';
import Factory from '@civ-clone/base-city-improvement-factory/Factory';
import Granary from '@civ-clone/base-city-improvement-granary/Granary';
import Harbour from '@civ-clone/base-city-improvement-harbour/Harbour';
import Library from '@civ-clone/base-city-improvement-library/Library';
import Marketplace from '@civ-clone/base-city-improvement-marketplace/Marketplace';
import Monument from '@civ-clone/base-city-improvement-monument/Monument';
import Supermarket from '@civ-clone/base-city-improvement-supermarket/Supermarket';
import University from '@civ-clone/base-city-improvement-university/University';

// What one civilization each builds in place of another building. It's a kind of that building, so whatever asks for the
//  one is as happy with the other.

export class Apothecary extends Grocer {}
export class AssemblyPlant extends Factory {}
export class BallCourt extends Colosseum {}
export class Baray extends Aqueduct {}
export class Citadel extends Castle {}
export class Cothon extends Harbour {}
export class Dike extends Levee {}
export class Dun extends CityWalls {}
export class Feitoria extends CustomsHouse {}
export class Forum extends Marketplace {}
export class Garden extends Colosseum {}
export class Ger extends Stable {}
export class Hammam extends Aqueduct {}
export class Hippodrome extends Theatre {}
export class Ikhanda extends Barracks {}
export class Madrassa extends Library {}
export class Mall extends Supermarket {}
export class Mausoleum extends Jail {}
export class Mint extends Forge {}
export class Obelisk extends Monument {}
export class Odeon extends Colosseum {}
export class Pavilion extends Theatre {}
export class Rathaus extends Courthouse {}
export class ResearchInstitute extends Laboratory {}
export class SacrificialAltar extends Courthouse {}
export class Salon extends Observatory {}
export class Seowon extends University {}
export class ShalePlant extends CoalPlant {}
export class Stele extends Monument {}
export class StockExchange extends Bank {}
export class Terrace extends Granary {}
export class TotemPole extends Monument {}
export class TradingPost extends Lighthouse {}
export class Ziggurat extends Courthouse {}
