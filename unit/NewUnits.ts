import Air from '@civ-clone/base-unit-type-air/Air';
import Land from '@civ-clone/base-unit-type-land/Land';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import WorkerType from '@civ-clone/base-unit-type-worker/Worker';

// The units Civilization IV has that the first two games don't. What each can do is in `unitTable`.

export class Airship extends Air {}
export class AntiTank extends Land {}
export class AttackSubmarine extends NavalTransport {}
export class Axeman extends Land {}
export class BallistaElephant extends Land {}
export class Bear extends Land {}
export class Berserker extends Land {}
export class Bowman extends Land {}
export class BuddhistMissionary extends Land {}
export class CamelArcher extends Land {}
export class Caravel extends NavalTransport {}
export class Carrack extends NavalTransport {}
export class Cataphract extends Land {}
export class ChoKoNu extends Land {}
export class ChristianMissionary extends Land {}
export class ConfucianMissionary extends Land {}
export class Conquistador extends Land {}
export class Cossack extends Land {}
export class Crossbowman extends Land {}
export class Cuirassier extends Land {}
export class DogSoldier extends Land {}
export class EastIndiaman extends NavalTransport {}
export class FastWorker extends WorkerType {}
export class Galley extends NavalTransport {}
export class GallicSwordsman extends Land {}
export class Grenadier extends Land {}
export class Gunship extends Land {}
export class HinduMissionary extends Land {}
export class Holkan extends Land {}
export class HorseArcher extends Land {}
export class Hwacha extends Land {}
export class Immortals extends Land {}
export class Impi extends Land {}
export class Infantry extends Land {}
export class IslamicMissionary extends Land {}
export class JaguarWarrior extends Land {}
export class Janissary extends Land {}
export class JetFighter extends Air {}
export class JewishMissionary extends Land {}
export class Keshik extends Land {}
export class Landsknecht extends Land {}
export class Lion extends Land {}
export class Longbowman extends Land {}
export class Maceman extends Land {}
export class MachineGun extends Land {}
export class MobileArtillery extends Land {}
export class MobileSam extends Land {}
export class ModernArmor extends Land {}
export class Musketeer extends Land {}
export class NavySEAL extends Land {}
export class NumidianCavalry extends Land {}
export class OromoWarrior extends Land {}
export class Panther extends Land {}
export class Panzer extends Land {}
export class Phalanx extends Land {}
export class Praetorian extends Land {}
export class Privateer extends Naval {}
export class Quechua extends Land {}
export class Redcoat extends Land {}
export class SAMInfantry extends Land {}
export class Samurai extends Land {}
export class Scout extends Land {}
export class ShipOfTheLine extends Naval {}
export class Skirmisher extends Land {}
export class Spy extends Land {}
export class StealthDestroyer extends Naval {}
export class TacticalNuclear extends Air {}
export class TaoistMissionary extends Land {}
export class Trebuchet extends Land {}
export class Trireme extends Naval {}
export class Vulture extends Land {}
export class WarChariot extends Land {}
export class WarElephant extends Land {}
export class Wolf extends Land {}
export class WorkBoat extends Naval {}
export class Workers extends WorkerType {}
// Another game's has nothing aboard.
export class MissileCruiser extends NavalTransport {}
