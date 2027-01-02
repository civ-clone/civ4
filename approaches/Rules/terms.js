"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const VassalTerm_1 = require("../terms/VassalTerm");
const become_1 = require("../../vassals/lib/become");
const revolution_1 = require("../../civics/lib/revolution");
const convert_1 = require("../../religion/lib/convert");
const wars_1 = require("../../diplomacy/lib/wars");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const base_attitude_1 = require("@civ-clone/base-attitude");
const AdoptCivicTerm_1 = require("../terms/AdoptCivicTerm");
const AdvanceTerm_1 = require("@civ-clone/base-deal-term-advance/AdvanceTerm");
const Approach_1 = require("../Approach");
const ConvertTerm_1 = require("../terms/ConvertTerm");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DealValid_1 = require("@civ-clone/core-deal/Rules/DealValid");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GoldTerm_1 = require("@civ-clone/base-deal-term-gold/GoldTerm");
const JoinWarTerm_1 = require("../terms/JoinWarTerm");
const RightOfPassageTerm_1 = require("@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm");
const StopTradingTerm_1 = require("../terms/StopTradingTerm");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermInRules_1 = require("@civ-clone/core-deal/Rules/TermInRules");
const TermOffered_1 = require("@civ-clone/base-diplomacy/Rules/TermOffered");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const enemies_1 = require("../../diplomacy/lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const stopTrading_1 = require("../../diplomacy/lib/stopTrading");
/** What a leader asks of a person that isn't theirs to hand over: when it still can be done, and doing it. */
const getRules = (game) => {
    const kind = (Type, name, isValid, carryOut) => [
        new TermInRules_1.default(`civ4-approaches:term/in-rules/${name}`, (0, criteria_1.kindIs)(Type), new Effect_1.default(() => true)),
        new TermValid_1.default(`civ4-approaches:term/valid/${name}`, (0, criteria_1.termIs)(Type), new Effect_1.default((term) => isValid(term))),
        new TermCarriedOut_1.default(`civ4-approaches:term/carried-out/${name}`, (0, criteria_1.termIs)(Type), new Effect_1.default((term) => carryOut(term))),
    ];
    return [
        ...[AdvanceTerm_1.default, GoldTerm_1.default, RightOfPassageTerm_1.default].map((Type) => new TermInRules_1.default(`civ4-approaches:term/in-rules/${Type.name}`, (0, criteria_1.kindIs)(Type), new Effect_1.default(() => true))),
        // What a leader comes with is its own to choose: nothing that two people may offer each other says anything of it.
        new TermOffered_1.default('civ4-approaches:term/offered/by-leaders', new Criterion_1.default((term, deal, offer) => offer instanceof Approach_1.default), new Effect_1.default(() => true)),
        ...kind(AdoptCivicTerm_1.default, 'adopt-civic', (term) => (0, revolution_1.civicsToAdopt)(term.from(), game).some(({ key }) => key === term.civic()), (term) => void (0, revolution_1.adoptCivics)(term.from(), [term.civic()], game)),
        ...kind(ConvertTerm_1.default, 'convert', (term) => (0, convert_1.religionsToAdopt)(term.from(), game).includes(term.religion()), (term) => void (0, convert_1.adoptReligion)(term.from(), term.religion(), game)),
        ...kind(JoinWarTerm_1.default, 'join-war', 
        // For as long as there's a war to join, and somebody to fight.
        (term) => (0, wars_1.atWarWith)(term.to(), game).includes(term.against()) &&
            (0, wars_1.mayDeclareWar)(term.from(), term.against(), game), (term) => {
            if ((0, wars_1.goToWar)(term.from(), term.against(), game)) {
                (0, base_attitude_1.remember)(game, term.against(), term.to(), 'HiredWarAlly', 1);
            }
        }),
        ...kind(StopTradingTerm_1.default, 'stop-trading', (term) => (0, stopTrading_1.sharedBy)(term.from(), term.against(), game).length > 0, (term) => {
            (0, stopTrading_1.stopTrading)(term.from(), term.against(), game);
            (0, base_attitude_1.remember)(game, term.against(), term.to(), 'HiredTradeEmbargo', 1);
        }),
        ...kind(VassalTerm_1.default, 'vassal', (term) => (0, become_1.mayServe)(term.from(), term.to(), game) &&
            (0, enemies_1.areEnemies)(term.from(), term.to(), game) === term.surrendering(), (term) => void (0, become_1.serve)(term.from(), term.to(), game)),
        // A war that's broken out since is the end of it, unless it's to end one.
        new DealValid_1.default('civ4-approaches:deal/valid/at-peace', new Criterion_1.default((deal, putAs) => putAs instanceof Approach_1.default), new Effect_1.default((deal) => deal
            .terms()
            .some((term) => term instanceof VassalTerm_1.default && term.surrendering()) || !(0, enemies_1.areEnemies)(deal.by(), deal.other(), game))),
        // Somebody who's been given what they asked for, or demanded, keeps the peace from then on, as does whoever gave it.
        new TermCarriedOut_1.default('civ4-approaches:term/carried-out/peace-promised', new Criterion_1.default((term, deal, putAs) => putAs instanceof Approach_1.default &&
            ['AskForHelp', 'DemandTribute'].includes(putAs.why())), new Effect_1.default((term) => (0, wars_1.promisePeace)(term.to(), term.from(), game))),
        // Whoever's given an advance thanks them for it, and everybody else makes a note of it.
        new TermCarriedOut_1.default('civ4-approaches:term/carried-out/advance-remembered', (0, criteria_1.termIs)(AdvanceTerm_1.default), new Effect_1.default((term) => {
            (0, base_attitude_1.remember)(game, term.to(), term.from(), 'TradedTechToUs', 1);
            (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
                .filter((other) => other !== term.to() && (0, hasMet_1.hasMet)(other, term.to(), game))
                .forEach((other) => (0, base_attitude_1.remember)(game, other, term.to(), 'ReceivedTechFromAny', 1));
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terms.js.map