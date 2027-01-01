"use strict";
// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.
Object.defineProperty(exports, "__esModule", { value: true });
exports.promotions = void 0;
exports.promotions = [
    {
        "key": "CombatI",
        "name": "Combat I",
        "combatPercent": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "CombatII",
        "name": "Combat II",
        "promotionPrereqOr1": "CombatI",
        "combatPercent": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "CombatIII",
        "name": "Combat III",
        "promotionPrereqOr1": "CombatII",
        "combatPercent": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "CombatIV",
        "name": "Combat IV",
        "promotionPrereqOr1": "CombatIII",
        "neutralHealChange": 10,
        "combatPercent": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "CombatV",
        "name": "Combat V",
        "promotionPrereqOr1": "CombatIV",
        "enemyHealChange": 10,
        "combatPercent": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "Cover",
        "name": "Cover",
        "promotionPrereqOr1": "CombatI",
        "promotionPrereqOr2": "DrillI",
        "unitCombatMods": {
            "Archer": 25
        },
        "unitCombats": {
            "Archer": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "Shock",
        "name": "Shock",
        "promotionPrereqOr1": "CombatI",
        "promotionPrereqOr2": "DrillI",
        "unitCombatMods": {
            "Melee": 25
        },
        "unitCombats": {
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1
        }
    },
    {
        "key": "Pinch",
        "name": "Pinch",
        "promotionPrereqOr1": "CombatI",
        "promotionPrereqOr2": "DrillI",
        "techPrereq": "Gunpowder",
        "unitCombatMods": {
            "Gun": 25
        },
        "unitCombats": {
            "Mounted": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Air": 1
        }
    },
    {
        "key": "Formation",
        "name": "Formation",
        "promotionPrereqOr1": "CombatII",
        "promotionPrereqOr2": "DrillII",
        "unitCombatMods": {
            "Mounted": 25
        },
        "unitCombats": {
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "Charge",
        "name": "Charge",
        "promotionPrereqOr1": "CombatI",
        "unitCombatMods": {
            "Siege": 25
        },
        "unitCombats": {
            "Mounted": 1,
            "Melee": 1,
            "Armor": 1,
            "Helicopter": 1
        }
    },
    {
        "key": "Ambush",
        "name": "Ambush",
        "promotionPrereqOr1": "CombatII",
        "promotionPrereqOr2": "DrillII",
        "unitCombatMods": {
            "Armor": 25
        },
        "unitCombats": {
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Air": 1
        }
    },
    {
        "key": "Amphibious",
        "name": "Amphibious",
        "promotionPrereqOr1": "CombatII",
        "amphib": true,
        "river": true,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "March",
        "name": "March",
        "promotionPrereqOr1": "CombatIII",
        "promotionPrereqOr2": "MedicI",
        "alwaysHeal": true,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1
        }
    },
    {
        "key": "Blitz",
        "name": "Blitz",
        "promotionPrereqOr1": "CombatIII",
        "techPrereq": "MilitaryScience",
        "blitz": true,
        "unitCombats": {
            "Mounted": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "Commando",
        "name": "Commando",
        "promotionPrereqOr1": "CombatIV",
        "techPrereq": "MilitaryScience",
        "enemyRoute": true,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1
        }
    },
    {
        "key": "MedicI",
        "name": "Medic I",
        "promotionPrereqOr1": "CombatI",
        "promotionPrereqOr2": "DrillI",
        "sameTileHealChange": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Naval": 1
        }
    },
    {
        "key": "MedicII",
        "name": "Medic II",
        "promotionPrereqOr1": "MedicI",
        "adjacentTileHealChange": 10,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Naval": 1
        }
    },
    {
        "key": "GuerillaI",
        "name": "Guerilla I",
        "hillsDefense": 20,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Gun": 1
        }
    },
    {
        "key": "GuerillaII",
        "name": "Guerilla II",
        "promotionPrereqOr1": "GuerillaI",
        "hillsDoubleMove": true,
        "hillsDefense": 30,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "GuerillaIII",
        "name": "Guerilla III",
        "promotionPrereqOr1": "GuerillaII",
        "withdrawalChange": 50,
        "hillsAttack": 25,
        "unitCombats": {
            "Archer": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "WoodsmanI",
        "name": "Woodsman I",
        "featureDefenses": {
            "Jungle": 20,
            "Forest": 20
        },
        "unitCombats": {
            "Recon": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "WoodsmanII",
        "name": "Woodsman II",
        "promotionPrereqOr1": "WoodsmanI",
        "featureDefenses": {
            "Jungle": 30,
            "Forest": 30
        },
        "featureDoubleMoves": {
            "Jungle": 1,
            "Forest": 1
        },
        "unitCombats": {
            "Recon": 1,
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "WoodsmanIII",
        "name": "Woodsman III",
        "promotionPrereqOr1": "WoodsmanII",
        "firstStrikesChange": 2,
        "sameTileHealChange": 15,
        "featureAttacks": {
            "Jungle": 50,
            "Forest": 50
        },
        "unitCombats": {
            "Melee": 1,
            "Gun": 1
        }
    },
    {
        "key": "CityRaiderI",
        "name": "City Raider I",
        "cityAttack": 20,
        "unitCombats": {
            "Melee": 1,
            "Siege": 1,
            "Armor": 1
        }
    },
    {
        "key": "CityRaiderII",
        "name": "City Raider II",
        "promotionPrereqOr1": "CityRaiderI",
        "cityAttack": 25,
        "unitCombats": {
            "Melee": 1,
            "Siege": 1,
            "Armor": 1
        }
    },
    {
        "key": "CityRaiderIII",
        "name": "City Raider III",
        "promotionPrereqOr1": "CityRaiderII",
        "cityAttack": 30,
        "unitCombatMods": {
            "Gun": 10
        },
        "unitCombats": {
            "Melee": 1,
            "Siege": 1,
            "Armor": 1
        }
    },
    {
        "key": "CityGarrisonI",
        "name": "City Garrison I",
        "cityDefense": 20,
        "unitCombats": {
            "Archer": 1,
            "Gun": 1
        }
    },
    {
        "key": "CityGarrisonII",
        "name": "City Garrison II",
        "promotionPrereqOr1": "CityGarrisonI",
        "cityDefense": 25,
        "unitCombats": {
            "Archer": 1,
            "Gun": 1
        }
    },
    {
        "key": "CityGarrisonIII",
        "name": "City Garrison III",
        "promotionPrereqOr1": "CityGarrisonII",
        "cityDefense": 30,
        "unitCombatMods": {
            "Melee": 10
        },
        "unitCombats": {
            "Archer": 1,
            "Gun": 1
        }
    },
    {
        "key": "DrillI",
        "name": "Drill I",
        "chanceFirstStrikesChange": 1,
        "unitCombats": {
            "Archer": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "DrillII",
        "name": "Drill II",
        "promotionPrereqOr1": "DrillI",
        "firstStrikesChange": 1,
        "collateralDamageProtection": 20,
        "unitCombats": {
            "Archer": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Melee": 1
        }
    },
    {
        "key": "DrillIII",
        "name": "Drill III",
        "promotionPrereqOr1": "DrillII",
        "chanceFirstStrikesChange": 2,
        "collateralDamageProtection": 20,
        "unitCombats": {
            "Archer": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Melee": 1
        }
    },
    {
        "key": "DrillIV",
        "name": "Drill IV",
        "promotionPrereqOr1": "DrillIII",
        "firstStrikesChange": 2,
        "collateralDamageProtection": 20,
        "unitCombatMods": {
            "Mounted": 10
        },
        "unitCombats": {
            "Archer": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Melee": 1
        }
    },
    {
        "key": "BarrageI",
        "name": "Barrage I",
        "collateralDamageChange": 20,
        "unitCombats": {
            "Siege": 1,
            "Naval": 1
        }
    },
    {
        "key": "BarrageII",
        "name": "Barrage II",
        "promotionPrereqOr1": "BarrageI",
        "collateralDamageChange": 30,
        "unitCombatMods": {
            "Melee": 10
        },
        "unitCombats": {
            "Siege": 1,
            "Naval": 1
        }
    },
    {
        "key": "BarrageIII",
        "name": "Barrage III",
        "promotionPrereqOr1": "BarrageII",
        "collateralDamageChange": 50,
        "unitCombatMods": {
            "Gun": 10
        },
        "unitCombats": {
            "Siege": 1,
            "Naval": 1
        }
    },
    {
        "key": "Accuracy",
        "name": "Accuracy",
        "promotionPrereqOr1": "CityRaiderI",
        "promotionPrereqOr2": "BarrageI",
        "bombardRateChange": 8,
        "unitCombats": {
            "Siege": 1
        }
    },
    {
        "key": "FlankingI",
        "name": "Flanking I",
        "withdrawalChange": 10,
        "unitCombats": {
            "Mounted": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "FlankingII",
        "name": "Flanking II",
        "promotionPrereqOr1": "FlankingI",
        "immuneToFirstStrikes": true,
        "withdrawalChange": 20,
        "unitCombats": {
            "Mounted": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "Sentry",
        "name": "Sentry",
        "promotionPrereqOr1": "FlankingI",
        "promotionPrereqOr2": "CombatIII",
        "visibilityChange": 1,
        "unitCombats": {
            "Recon": 1,
            "Mounted": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "Mobility",
        "name": "Mobility",
        "promotionPrereqOr1": "FlankingII",
        "moveDiscountChange": 1,
        "unitCombats": {
            "Mounted": 1,
            "Armor": 1
        }
    },
    {
        "key": "NavigationI",
        "name": "Navigation I",
        "promotionPrereqOr1": "FlankingI",
        "movesChange": 1,
        "unitCombats": {
            "Naval": 1
        }
    },
    {
        "key": "NavigationII",
        "name": "Navigation II",
        "promotionPrereq": "FlankingI",
        "promotionPrereqOr1": "NavigationI",
        "movesChange": 1,
        "unitCombats": {
            "Naval": 1
        }
    },
    {
        "key": "LeadByWarlord",
        "name": "Lead by Warlord",
        "leader": true,
        "upgradeDiscount": 100,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "Leadership",
        "name": "Leadership",
        "promotionPrereq": "LeadByWarlord",
        "experiencePercent": 100,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "Tactics",
        "name": "Tactics",
        "promotionPrereq": "LeadByWarlord",
        "withdrawalChange": 30,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "CombatVI",
        "name": "Combat VI",
        "promotionPrereq": "LeadByWarlord",
        "promotionPrereqOr1": "CombatV",
        "combatPercent": 25,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1,
            "Air": 1
        }
    },
    {
        "key": "Morale",
        "name": "Morale",
        "promotionPrereq": "LeadByWarlord",
        "movesChange": 1,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Armor": 1,
            "Helicopter": 1,
            "Naval": 1
        }
    },
    {
        "key": "MedicIII",
        "name": "Medic III",
        "promotionPrereq": "LeadByWarlord",
        "promotionPrereqOr1": "MedicII",
        "sameTileHealChange": 15,
        "adjacentTileHealChange": 15,
        "unitCombats": {
            "Recon": 1,
            "Archer": 1,
            "Mounted": 1,
            "Melee": 1,
            "Siege": 1,
            "Gun": 1,
            "Naval": 1
        }
    },
    {
        "key": "RangeI",
        "name": "Range I",
        "promotionPrereqOr1": "CombatII",
        "airRangeChange": 1,
        "unitCombats": {
            "Air": 1
        }
    },
    {
        "key": "RangeII",
        "name": "Range II",
        "promotionPrereqOr1": "RangeI",
        "airRangeChange": 1,
        "unitCombats": {
            "Air": 1
        }
    },
    {
        "key": "InterceptionI",
        "name": "Interception I",
        "interceptChange": 10,
        "unitCombats": {
            "Air": 1,
            "Gun": 1
        }
    },
    {
        "key": "InterceptionII",
        "name": "Interception II",
        "promotionPrereqOr1": "InterceptionI",
        "interceptChange": 20,
        "unitCombats": {
            "Air": 1,
            "Gun": 1
        }
    },
    {
        "key": "Ace",
        "name": "Ace",
        "promotionPrereqOr1": "CombatIII",
        "evasionChange": 25,
        "unitCombats": {
            "Air": 1
        }
    }
];
exports.default = exports.promotions;
//# sourceMappingURL=promotions.js.map