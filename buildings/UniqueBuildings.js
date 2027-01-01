"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ziggurat = exports.TradingPost = exports.TotemPole = exports.Terrace = exports.StockExchange = exports.Stele = exports.ShalePlant = exports.Seowon = exports.Salon = exports.SacrificialAltar = exports.ResearchInstitute = exports.Rathaus = exports.Pavilion = exports.Odeon = exports.Obelisk = exports.Mint = exports.Mausoleum = exports.Mall = exports.Madrassa = exports.Ikhanda = exports.Hippodrome = exports.Hammam = exports.Ger = exports.Garden = exports.Forum = exports.Feitoria = exports.Dun = exports.Dike = exports.Cothon = exports.Citadel = exports.Baray = exports.BallCourt = exports.AssemblyPlant = exports.Apothecary = void 0;
const NewBuildings_1 = require("./NewBuildings");
const Aqueduct_1 = require("@civ-clone/base-city-improvement-aqueduct/Aqueduct");
const Bank_1 = require("@civ-clone/base-city-improvement-bank/Bank");
const Barracks_1 = require("@civ-clone/base-city-improvement-barracks/Barracks");
const CityWalls_1 = require("@civ-clone/base-city-improvement-citywalls/CityWalls");
const Colosseum_1 = require("@civ-clone/base-city-improvement-colosseum/Colosseum");
const Courthouse_1 = require("@civ-clone/base-city-improvement-courthouse/Courthouse");
const Factory_1 = require("@civ-clone/base-city-improvement-factory/Factory");
const Granary_1 = require("@civ-clone/base-city-improvement-granary/Granary");
const Harbour_1 = require("@civ-clone/base-city-improvement-harbour/Harbour");
const Library_1 = require("@civ-clone/base-city-improvement-library/Library");
const Marketplace_1 = require("@civ-clone/base-city-improvement-marketplace/Marketplace");
const Monument_1 = require("@civ-clone/base-city-improvement-monument/Monument");
const Supermarket_1 = require("@civ-clone/base-city-improvement-supermarket/Supermarket");
const University_1 = require("@civ-clone/base-city-improvement-university/University");
// What one civilization each builds in place of another building. It's a kind of that building, so whatever asks for the
//  one is as happy with the other.
class Apothecary extends NewBuildings_1.Grocer {
}
exports.Apothecary = Apothecary;
class AssemblyPlant extends Factory_1.default {
}
exports.AssemblyPlant = AssemblyPlant;
class BallCourt extends Colosseum_1.default {
}
exports.BallCourt = BallCourt;
class Baray extends Aqueduct_1.default {
}
exports.Baray = Baray;
class Citadel extends NewBuildings_1.Castle {
}
exports.Citadel = Citadel;
class Cothon extends Harbour_1.default {
}
exports.Cothon = Cothon;
class Dike extends NewBuildings_1.Levee {
}
exports.Dike = Dike;
class Dun extends CityWalls_1.default {
}
exports.Dun = Dun;
class Feitoria extends NewBuildings_1.CustomsHouse {
}
exports.Feitoria = Feitoria;
class Forum extends Marketplace_1.default {
}
exports.Forum = Forum;
class Garden extends Colosseum_1.default {
}
exports.Garden = Garden;
class Ger extends NewBuildings_1.Stable {
}
exports.Ger = Ger;
class Hammam extends Aqueduct_1.default {
}
exports.Hammam = Hammam;
class Hippodrome extends NewBuildings_1.Theatre {
}
exports.Hippodrome = Hippodrome;
class Ikhanda extends Barracks_1.default {
}
exports.Ikhanda = Ikhanda;
class Madrassa extends Library_1.default {
}
exports.Madrassa = Madrassa;
class Mall extends Supermarket_1.default {
}
exports.Mall = Mall;
class Mausoleum extends NewBuildings_1.Jail {
}
exports.Mausoleum = Mausoleum;
class Mint extends NewBuildings_1.Forge {
}
exports.Mint = Mint;
class Obelisk extends Monument_1.default {
}
exports.Obelisk = Obelisk;
class Odeon extends Colosseum_1.default {
}
exports.Odeon = Odeon;
class Pavilion extends NewBuildings_1.Theatre {
}
exports.Pavilion = Pavilion;
class Rathaus extends Courthouse_1.default {
}
exports.Rathaus = Rathaus;
class ResearchInstitute extends NewBuildings_1.Laboratory {
}
exports.ResearchInstitute = ResearchInstitute;
class SacrificialAltar extends Courthouse_1.default {
}
exports.SacrificialAltar = SacrificialAltar;
class Salon extends NewBuildings_1.Observatory {
}
exports.Salon = Salon;
class Seowon extends University_1.default {
}
exports.Seowon = Seowon;
class ShalePlant extends NewBuildings_1.CoalPlant {
}
exports.ShalePlant = ShalePlant;
class Stele extends Monument_1.default {
}
exports.Stele = Stele;
class StockExchange extends Bank_1.default {
}
exports.StockExchange = StockExchange;
class Terrace extends Granary_1.default {
}
exports.Terrace = Terrace;
class TotemPole extends Monument_1.default {
}
exports.TotemPole = TotemPole;
class TradingPost extends NewBuildings_1.Lighthouse {
}
exports.TradingPost = TradingPost;
class Ziggurat extends Courthouse_1.default {
}
exports.Ziggurat = Ziggurat;
//# sourceMappingURL=UniqueBuildings.js.map