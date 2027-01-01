import Advance from '@civ-clone/core-science/Advance';

// The advances Civilization IV has that no shared package does.

export class Aesthetics extends Advance {}
export class Agriculture extends Advance {}
export class AnimalHusbandry extends Advance {}
export class Archery extends Advance {}
export class Artillery extends Advance {
  // Something else here has the name, and a save tells classes apart by this.
  static readonly type: string = 'ArtilleryAdvance';
}
export class AssemblyLine extends Advance {}
export class Biology extends Advance {}
export class Calendar extends Advance {}
export class CivilService extends Advance {}
export class Compass extends Advance {}
export class Composites extends Advance {}
export class Constitution extends Advance {}
export class DivineRight extends Advance {}
export class Drama extends Advance {}
export class Ecology extends Advance {}
export class Education extends Advance {}
export class Fascism extends Advance {
  // Something else here has the name, and a save tells classes apart by this.
  static readonly type: string = 'FascismAdvance';
}
export class FiberOptics extends Advance {}
export class Fishing extends Advance {}
export class Fission extends Advance {}
export class Fusion extends Advance {}
export class Genetics extends Advance {}
export class Guilds extends Advance {}
export class Hunting extends Advance {}
export class Industrialism extends Advance {}
export class Liberalism extends Advance {}
export class Literature extends Advance {}
export class Machinery extends Advance {}
export class MassMedia extends Advance {}
export class Meditation extends Advance {}
export class MetalCasting extends Advance {}
export class MilitaryScience extends Advance {}
export class MilitaryTradition extends Advance {}
export class Mining extends Advance {}
export class Music extends Advance {}
export class Nationalism extends Advance {}
export class Optics extends Advance {}
export class Paper extends Advance {}
export class Priesthood extends Advance {}
export class PrintingPress extends Advance {}
export class ReplaceableParts extends Advance {}
export class Rifling extends Advance {}
export class Sailing extends Advance {}
export class Satellites extends Advance {}
export class ScientificMethod extends Advance {}
export class SteamPower extends Advance {}
export class Superconductors extends Advance {}
