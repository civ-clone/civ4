"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Praetorian = exports.Phalanx = exports.Panzer = exports.Panther = exports.OromoWarrior = exports.NumidianCavalry = exports.NavySEAL = exports.Musketeer = exports.ModernArmor = exports.MobileSam = exports.MobileArtillery = exports.MachineGun = exports.Maceman = exports.Longbowman = exports.Lion = exports.Landsknecht = exports.Keshik = exports.JetFighter = exports.Janissary = exports.JaguarWarrior = exports.Infantry = exports.Impi = exports.Immortals = exports.Hwacha = exports.HorseArcher = exports.Holkan = exports.Gunship = exports.Grenadier = exports.GallicSwordsman = exports.Galley = exports.FastWorker = exports.EastIndiaman = exports.DogSoldier = exports.Cuirassier = exports.Crossbowman = exports.Cossack = exports.Conquistador = exports.ChoKoNu = exports.Cataphract = exports.Carrack = exports.Caravel = exports.CamelArcher = exports.Bowman = exports.Berserker = exports.Bear = exports.BallistaElephant = exports.Axeman = exports.AttackSubmarine = exports.AntiTank = exports.Airship = void 0;
exports.MissileCruiser = exports.Workers = exports.WorkBoat = exports.Wolf = exports.WarElephant = exports.WarChariot = exports.Vulture = exports.Trireme = exports.Trebuchet = exports.TacticalNuclear = exports.StealthDestroyer = exports.Spy = exports.Skirmisher = exports.ShipOfTheLine = exports.Scout = exports.Samurai = exports.SAMInfantry = exports.Redcoat = exports.Quechua = exports.Privateer = void 0;
const Air_1 = require("@civ-clone/base-unit-type-air/Air");
const Land_1 = require("@civ-clone/base-unit-type-land/Land");
const Naval_1 = require("@civ-clone/base-unit-type-naval/Naval");
const NavalTransport_1 = require("@civ-clone/base-unit-type-naval-transport/NavalTransport");
const Worker_1 = require("@civ-clone/base-unit-type-worker/Worker");
// The units Civilization IV has that the first two games don't. What each can do is in `unitTable`.
class Airship extends Air_1.default {
}
exports.Airship = Airship;
class AntiTank extends Land_1.default {
}
exports.AntiTank = AntiTank;
class AttackSubmarine extends NavalTransport_1.default {
}
exports.AttackSubmarine = AttackSubmarine;
class Axeman extends Land_1.default {
}
exports.Axeman = Axeman;
class BallistaElephant extends Land_1.default {
}
exports.BallistaElephant = BallistaElephant;
class Bear extends Land_1.default {
}
exports.Bear = Bear;
class Berserker extends Land_1.default {
}
exports.Berserker = Berserker;
class Bowman extends Land_1.default {
}
exports.Bowman = Bowman;
class CamelArcher extends Land_1.default {
}
exports.CamelArcher = CamelArcher;
class Caravel extends NavalTransport_1.default {
}
exports.Caravel = Caravel;
class Carrack extends NavalTransport_1.default {
}
exports.Carrack = Carrack;
class Cataphract extends Land_1.default {
}
exports.Cataphract = Cataphract;
class ChoKoNu extends Land_1.default {
}
exports.ChoKoNu = ChoKoNu;
class Conquistador extends Land_1.default {
}
exports.Conquistador = Conquistador;
class Cossack extends Land_1.default {
}
exports.Cossack = Cossack;
class Crossbowman extends Land_1.default {
}
exports.Crossbowman = Crossbowman;
class Cuirassier extends Land_1.default {
}
exports.Cuirassier = Cuirassier;
class DogSoldier extends Land_1.default {
}
exports.DogSoldier = DogSoldier;
class EastIndiaman extends NavalTransport_1.default {
}
exports.EastIndiaman = EastIndiaman;
class FastWorker extends Worker_1.default {
}
exports.FastWorker = FastWorker;
class Galley extends NavalTransport_1.default {
}
exports.Galley = Galley;
class GallicSwordsman extends Land_1.default {
}
exports.GallicSwordsman = GallicSwordsman;
class Grenadier extends Land_1.default {
}
exports.Grenadier = Grenadier;
class Gunship extends Land_1.default {
}
exports.Gunship = Gunship;
class Holkan extends Land_1.default {
}
exports.Holkan = Holkan;
class HorseArcher extends Land_1.default {
}
exports.HorseArcher = HorseArcher;
class Hwacha extends Land_1.default {
}
exports.Hwacha = Hwacha;
class Immortals extends Land_1.default {
}
exports.Immortals = Immortals;
class Impi extends Land_1.default {
}
exports.Impi = Impi;
class Infantry extends Land_1.default {
}
exports.Infantry = Infantry;
class JaguarWarrior extends Land_1.default {
}
exports.JaguarWarrior = JaguarWarrior;
class Janissary extends Land_1.default {
}
exports.Janissary = Janissary;
class JetFighter extends Air_1.default {
}
exports.JetFighter = JetFighter;
class Keshik extends Land_1.default {
}
exports.Keshik = Keshik;
class Landsknecht extends Land_1.default {
}
exports.Landsknecht = Landsknecht;
class Lion extends Land_1.default {
}
exports.Lion = Lion;
class Longbowman extends Land_1.default {
}
exports.Longbowman = Longbowman;
class Maceman extends Land_1.default {
}
exports.Maceman = Maceman;
class MachineGun extends Land_1.default {
}
exports.MachineGun = MachineGun;
class MobileArtillery extends Land_1.default {
}
exports.MobileArtillery = MobileArtillery;
class MobileSam extends Land_1.default {
}
exports.MobileSam = MobileSam;
class ModernArmor extends Land_1.default {
}
exports.ModernArmor = ModernArmor;
class Musketeer extends Land_1.default {
}
exports.Musketeer = Musketeer;
class NavySEAL extends Land_1.default {
}
exports.NavySEAL = NavySEAL;
class NumidianCavalry extends Land_1.default {
}
exports.NumidianCavalry = NumidianCavalry;
class OromoWarrior extends Land_1.default {
}
exports.OromoWarrior = OromoWarrior;
class Panther extends Land_1.default {
}
exports.Panther = Panther;
class Panzer extends Land_1.default {
}
exports.Panzer = Panzer;
class Phalanx extends Land_1.default {
}
exports.Phalanx = Phalanx;
class Praetorian extends Land_1.default {
}
exports.Praetorian = Praetorian;
class Privateer extends Naval_1.default {
}
exports.Privateer = Privateer;
class Quechua extends Land_1.default {
}
exports.Quechua = Quechua;
class Redcoat extends Land_1.default {
}
exports.Redcoat = Redcoat;
class SAMInfantry extends Land_1.default {
}
exports.SAMInfantry = SAMInfantry;
class Samurai extends Land_1.default {
}
exports.Samurai = Samurai;
class Scout extends Land_1.default {
}
exports.Scout = Scout;
class ShipOfTheLine extends Naval_1.default {
}
exports.ShipOfTheLine = ShipOfTheLine;
class Skirmisher extends Land_1.default {
}
exports.Skirmisher = Skirmisher;
class Spy extends Land_1.default {
}
exports.Spy = Spy;
class StealthDestroyer extends Naval_1.default {
}
exports.StealthDestroyer = StealthDestroyer;
class TacticalNuclear extends Air_1.default {
}
exports.TacticalNuclear = TacticalNuclear;
class Trebuchet extends Land_1.default {
}
exports.Trebuchet = Trebuchet;
class Trireme extends Naval_1.default {
}
exports.Trireme = Trireme;
class Vulture extends Land_1.default {
}
exports.Vulture = Vulture;
class WarChariot extends Land_1.default {
}
exports.WarChariot = WarChariot;
class WarElephant extends Land_1.default {
}
exports.WarElephant = WarElephant;
class Wolf extends Land_1.default {
}
exports.Wolf = Wolf;
class WorkBoat extends Naval_1.default {
}
exports.WorkBoat = WorkBoat;
class Workers extends Worker_1.default {
}
exports.Workers = Workers;
// Another game's has nothing aboard.
class MissileCruiser extends NavalTransport_1.default {
}
exports.MissileCruiser = MissileCruiser;
//# sourceMappingURL=NewUnits.js.map