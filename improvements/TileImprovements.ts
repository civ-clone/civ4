import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';

export { Mine } from '@civ-clone/base-tile-improvement-mine/Mine';
export { Railroad } from '@civ-clone/base-tile-improvement-railroad/Railroad';
export { Road } from '@civ-clone/base-tile-improvement-road/Road';

export class Camp extends TileImprovement {}
export class Farm extends TileImprovement {}
export class FishingBoats extends TileImprovement {}
export class ForestPreserve extends TileImprovement {}
export class Fort extends TileImprovement {}
export class Lumbermill extends TileImprovement {}
export class OffshorePlatform extends TileImprovement {}
export class Pasture extends TileImprovement {}
export class Plantation extends TileImprovement {}
export class Quarry extends TileImprovement {}
export class Watermill extends TileImprovement {}
export class Well extends TileImprovement {}
export class WhalingBoats extends TileImprovement {}
export class Windmill extends TileImprovement {}
export class Winery extends TileImprovement {}
export class Workshop extends TileImprovement {}

// A Cottage grows into each of the others in turn as people work its tile.
export class Cottage extends TileImprovement {}
export class Hamlet extends TileImprovement {}
export class Village extends TileImprovement {}
export class Town extends TileImprovement {}
