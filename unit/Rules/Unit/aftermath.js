"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.canBombard = exports.mayAttackAgain = void 0;
const Actions_1 = require("../../Actions");
const Attack_1 = require("@civ-clone/base-unit-action-attack/Attack");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const unitTable_1 = require("../../unitTable");
const capture_1 = require("../../lib/capture");
const stepCost_1 = require("../../lib/stepCost");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Types_1 = require("../../Types");
const BombardCity_1 = require("../../BombardCity");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const defence_1 = require("../../../culture/lib/defence");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Actions_2 = require("@civ-clone/library-unit/Actions");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const battle_1 = require("../../lib/battle");
const barbarians_1 = require("../../lib/barbarians");
const moves_1 = require("../../lib/moves");
const modifiers_1 = require("../../lib/modifiers");
const attacks = (0, countedEachTurn_1.countedEachTurn)('civ4-unit:attacks');
/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
const mayAttackAgain = (unit, game) => attacks.of(unit, game) === 0 || (0, modifiers_1.isPromoted)(unit, 'blitz', game);
exports.mayAttackAgain = mayAttackAgain;
/** Whether `unit` can wear down `city`: it has the guns for it, has yet to attack this turn, and there's something left to wear. */
const canBombard = (unit, city, game) => {
    var _a, _b;
    return ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.bombardRate) !== null && _b !== void 0 ? _b : 0) > 0 &&
        !(unit instanceof Types_1.Air) &&
        !game.transports.hasUnit(unit) &&
        (0, exports.mayAttackAgain)(unit, game) &&
        city.player() !== unit.player() &&
        (0, enemies_1.areEnemies)(unit.player(), city.player(), game) &&
        (0, defence_1.cityDefence)(city, true, game) > 0;
};
exports.canBombard = canBombard;
/** What comes of an attack: what it costs, and the winner of a tile's last battle going in. */
const getRules = (game) => {
    // What each attack began with, as a winner that goes in pays for the step and not for the attack.
    const began = new WeakMap();
    return [
        new Attack_1.BattleFought('civ4-unit:unit/battle-fought/attacked', new Effect_1.default((winner, loser, action) => {
            began.set(action, action.unit().moves().value());
            attacks.add(action.unit(), game);
        })),
        new BombardCity_1.CityBombarded('civ4-unit:unit/city-bombarded', new Effect_1.default((unit, city) => {
            var _a;
            const entry = (0, unitTable_1.unitEntry)(unit);
            (0, defence_1.batter)(city, ((_a = entry === null || entry === void 0 ? void 0 : entry.bombardRate) !== null && _a !== void 0 ? _a : 0) + (0, modifiers_1.promoted)(unit, 'bombardRateChange', game), (entry === null || entry === void 0 ? void 0 : entry.ignoreBuildingDefense) === true, game);
            attacks.add(unit, game);
            (0, moves_1.leaveWith)(unit, unit.moves().value() - 1);
            game.engine.emit('city:bombarded', city, unit, (0, defence_1.cityDefence)(city, true, game));
        })),
        new Attack_1.Retreated('civ4-unit:unit/retreated/attacked', new Effect_1.default((unit, from, to, action) => attacks.add(action.unit(), game))),
        new Destroyed_1.default('civ4-unit:unit/destroyed/forget-attacks', new Effect_1.default((unit) => attacks.forget(unit, game))),
        // There's no battle with those who can't fight: whoever comes has them (`aftermath`, below). It's an attack all the
        //  same.
        new Attack_1.Unopposed('civ4-unit:unit/unopposed', new Criterion_1.default((unit, defender, action) => game.units
            .getByTile(action.to())
            .every((other) => !(0, battle_1.canDefend)(other) || !(0, seen_1.isSeenBy)(other, unit.player(), game.rules))), new Effect_1.default((unit, defender, action) => {
            began.set(action, unit.moves().value());
            attacks.add(unit, game);
            game.rules.process(Moved_1.default, unit, action);
            return true;
        })),
        new Moved_1.default('civ4-unit:unit/moved/aftermath', 
        // After all else that comes of the attack, such as the war it began.
        new Low_1.default(), new Criterion_1.default((unit, action) => (action instanceof Actions_1.Attack || action instanceof Actions_2.SneakAttack) &&
            !unit.destroyed()), new Effect_1.default((unit, action) => {
            const from = action.from(), to = action.to(), moves = began.get(action), city = game.cities.getByTile(to);
            if (moves === undefined ||
                !(0, capture_1.isUndefended)(to, unit, game) ||
                to.isLand() !== unit instanceof Types_1.Land ||
                (city !== null && !(0, capture_1.takesCities)(unit)) ||
                // It goes onto what it has emptied, which an animal wouldn't onto what it hasn't.
                (!(0, barbarians_1.isAnimal)(unit) && !(0, CanEnter_1.canEnter)(unit, to, from, game.rules))) {
                (0, moves_1.leaveWith)(unit, unit.moves().value() -
                    Math.max(0, (0, stepCost_1.stepCost)(unit, from, to, game) - 1));
                return;
            }
            unit.moves().set(moves);
            unit.setActive(true);
            if (city === null) {
                (0, capture_1.takeAll)(unit, to, game);
            }
            unit.action(city !== null && city.player() !== unit.player()
                ? new Actions_1.CaptureCity(from, to, unit, city, game.rules)
                : from.isWater() && game.transports.hasUnit(unit)
                    ? new Actions_1.Disembark(from, to, unit, game.transports.getByUnit(unit).transport(), game.rules)
                    : new Actions_1.Move(from, to, unit, game.rules));
        })),
        // Whoever takes a city has those left in it.
        new Captured_1.default('civ4-unit:city/captured/capture-units', new High_1.default(), new Effect_1.default((city, captor) => {
            const by = game.units
                .getByTile(city.tile())
                .find((unit) => { var _a; return unit.player() === captor && ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.invisible) !== true; });
            if (by !== undefined) {
                (0, capture_1.takeAll)(by, city.tile(), game);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=aftermath.js.map