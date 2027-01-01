"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addLeaders = exports.knownLeader = exports.leaderTable = void 0;
const Leaders = require("./Leaders");
const leaders_1 = require("../tables/leaders");
// The class of each leader the table calls something else.
const named = {
    Alexander: 'AlexanderTheGreat',
    Asoka: 'Ashoka',
    AugustusCaesar: 'Augustus',
    Bismarck: 'OttoVonBismarck',
    Catherine: 'CatherineTheGreat',
    Churchill: 'WinstonChurchill',
    Cyrus: 'CyrusTheGreat',
    DeGaulle: 'CharlesDeGaulle',
    Elizabeth: 'ElizabethI',
    Frederick: 'FrederickTheGreat',
    Gandhi: 'MahatmaGandhi',
    Hannibal: 'HannibalBarca',
    Isabella: 'IsabellaI',
    Lincoln: 'AbrahamLincoln',
    Montezuma: 'MoctezumaII',
    Napoleon: 'NapoleonI',
    PacalII: 'KinichJanaabPakal',
    Peter: 'PeterTheGreat',
    Ragnar: 'RagnarLodbrok',
    Roosevelt: 'FranklinDRoosevelt',
    Stalin: 'JosephStalin',
    Suleiman: 'SuleimanTheMagnificent',
    Tokugawa: 'TokugawaIeyasu',
    WangKon: 'TaejoWangGeon',
    Washington: 'GeorgeWashington',
    WillemVanOranje: 'WilliamOfOrange',
};
/** Every leader of the game's own, in its order. */
exports.leaderTable = leaders_1.leaders
    .filter(({ key }) => key !== 'Barbarian')
    .map((entry) => {
    var _a, _b;
    return ({
        leader: Leaders[(_a = named[entry.key]) !== null && _a !== void 0 ? _a : entry.key],
        entry,
        traits: Object.keys((_b = entry.traits) !== null && _b !== void 0 ? _b : {}),
    });
});
const byLeader = new Map(exports.leaderTable.map((known) => [known.leader, known]));
/** What's known of `leader`, or nothing for one the rules haven't been told of. */
const knownLeader = (leader) => { var _a; return leader === null ? null : (_a = byLeader.get(leader.constructor)) !== null && _a !== void 0 ? _a : null; };
exports.knownLeader = knownLeader;
/** Tells the rules of leaders of civilizations from elsewhere, and what they're good at, as the traits' table has it. */
const addLeaders = (known) => known.forEach(({ leader, traits }) => {
    byLeader.set(leader, { entry: null, leader, traits });
});
exports.addLeaders = addLeaders;
exports.default = exports.leaderTable;
//# sourceMappingURL=leaderTable.js.map