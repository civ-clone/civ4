"""Reads Civilization IV: Beyond the Sword's rules from a player's own copy: Beyond the Sword's file, or Warlords', or the original's."""
import re,os,xml.etree.ElementTree as E
SKIP=re.compile(r'Art|Button|Sound|Civilopedia|Strategy|Quote|^Help$|Mesh|Formation|Advisor|fVisib|Movie|NotUnitAI|UnitAIWeight|UnitAITypes|AIWeight|AdvancedStart|GridX|GridY|Kmod|Hotkey|bAltDown|bShiftDown|bCtrl|iHotKey|Letter|fScale|fInterface|DefaultPlayerColor|Diplomacy|SymbolPaths|ColorType')
def load(g,rel):
    for d in ('Beyond the Sword/Assets','Warlords/Assets','Assets'):
        p=os.path.join(g,d,'XML',rel)
        if os.path.exists(p):
            t=re.sub(r'\sxmlns="[^"]*"','',open(p,encoding='latin-1').read())
            return E.fromstring(re.sub(r'<\?xml[^>]*\?>','',t))
    raise FileNotFoundError(rel)
def val(t):
    t=(t or '').strip()
    return int(t) if re.fullmatch(r'-?\d+',t) else t
def conv(e):
    """An entry as plain values: a list of pairs as a dict, a list of numbers as a list, and nothing that is 0, none or empty."""
    if not len(e): return val(e.text)
    kids=list(e)
    if len({k.tag for k in kids})==1 and all(not len(k) for k in kids):
        l=[val(k.text) for k in kids]
        return l if any(x not in (0,'','NONE') for x in l) else 0
    if all(len(k)==2 and not len(k[0]) and not len(k[1]) and isinstance(val(k[0].text),str) for k in kids):
        if len({k[0].text for k in kids})<len(kids): print('said twice, the last kept:',e.tag,sorted({k[0].text for k in kids if [o[0].text for o in kids].count(k[0].text)>1}))
        return {val(k[0].text):val(k[1].text) for k in kids if val(k[1].text) not in (0,'')}
    if len({k.tag for k in kids})==1: return [conv(k) for k in kids]
    return {k.tag:v for k in kids if not SKIP.search(k.tag) for v in [conv(k)] if v not in (0,'','NONE',{},[])}
TABLES={'units':('Units/CIV4UnitInfos.xml','UnitInfo'),'unitClasses':('Units/CIV4UnitClassInfos.xml','UnitClassInfo'),'builds':('Units/CIV4BuildInfos.xml','BuildInfo'),'promotions':('Units/CIV4PromotionInfos.xml','PromotionInfo'),'buildings':('Buildings/CIV4BuildingInfos.xml','BuildingInfo'),'specialBuildings':('Buildings/CIV4SpecialBuildingInfos.xml','SpecialBuildingInfo'),'buildingClasses':('Buildings/CIV4BuildingClassInfos.xml','BuildingClassInfo'),'advances':('Technologies/CIV4TechInfos.xml','TechInfo'),'civics':('GameInfo/CIV4CivicInfos.xml','CivicInfo'),'religions':('GameInfo/CIV4ReligionInfo.xml','ReligionInfo'),'corporations':('GameInfo/CIV4CorporationInfo.xml','CorporationInfo'),'projects':('GameInfo/CIV4ProjectInfo.xml','ProjectInfo'),'specialists':('GameInfo/CIV4SpecialistInfos.xml','SpecialistInfo'),'bonuses':('Terrain/CIV4BonusInfos.xml','BonusInfo'),'bonusClasses':('Terrain/CIV4BonusClassInfos.xml','BonusClassInfo'),'improvements':('Terrain/CIV4ImprovementInfos.xml','ImprovementInfo'),'terrains':('Terrain/CIV4TerrainInfos.xml','TerrainInfo'),'features':('Terrain/CIV4FeatureInfos.xml','FeatureInfo'),'routes':('Misc/CIV4RouteInfos.xml','RouteInfo'),'traits':('Civilizations/CIV4TraitInfos.xml','TraitInfo'),'civilizations':('Civilizations/CIV4CivilizationInfos.xml','CivilizationInfo'),'leaders':('Civilizations/CIV4LeaderHeadInfos.xml','LeaderHeadInfo'),'difficulties':('GameInfo/CIV4HandicapInfo.xml','HandicapInfo'),'speeds':('GameInfo/CIV4GameSpeedInfo.xml','GameSpeedInfo'),'eras':('GameInfo/CIV4EraInfos.xml','EraInfo'),'votes':('GameInfo/CIV4VoteInfo.xml','VoteInfo'),'voteSources':('GameInfo/CIV4VoteSourceInfos.xml','VoteSourceInfo'),'espionage':('GameInfo/CIV4EspionageMissionInfo.xml','EspionageMissionInfo'),'processes':('GameInfo/CIV4ProcessInfo.xml','ProcessInfo'),'cultureLevels':('GameInfo/CIV4CultureLevelInfo.xml','CultureLevelInfo'),'upkeeps':('GameInfo/CIV4UpkeepInfo.xml','UpkeepInfo'),'hurries':('GameInfo/CIV4HurryInfo.xml','HurryInfo'),'worlds':('GameInfo/CIV4WorldInfo.xml','WorldInfo'),'goodies':('GameInfo/CIV4GoodyInfo.xml','GoodyInfo'),'yields':('Terrain/CIV4YieldInfos.xml','YieldInfo'),'eventTriggers':('Events/CIV4EventTriggerInfos.xml','EventTriggerInfo'),'events':('Events/CIV4EventInfos.xml','EventInfo'),'victories':('GameInfo/CIV4VictoryInfo.xml','VictoryInfo')}
def table(g,n):
    rel,tag=TABLES[n]; return [conv(x) for x in load(g,rel).iter(tag)]
