"""Writes tables/*.ts from a player's own copy of Civilization IV: Beyond the Sword (3.19).

    python3 -I tools/make-tables.py "<the game's folder>" tables

Numbers, flags and short names only: none of the game's prose, art, sound or city lists.
"""
import glob,json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from civ4xml import TABLES,load,table
import xml.etree.ElementTree as E
game,out=sys.argv[1],sys.argv[2]
names={}
for d in ('Assets','Warlords/Assets','Beyond the Sword/Assets'):
    for f in sorted(glob.glob(os.path.join(game,d,'XML/Text/*.xml'))):
        t=re.sub(r'\sxmlns="[^"]*"','',open(f,encoding='latin-1').read())
        for x in E.fromstring(re.sub(r'<\?xml[^>]*\?>','',t)).iter('TEXT'):
            e=x.find('English')
            if e is not None: names[x.findtext('Tag')]=(e.text or e.findtext('Text') or '').strip()
DROP={'Description','ShortDescription','Adjective','UniqueNames','Cities','DerivativeCiv','Texture','EffectType','iEffectProbability','EntityEvent','HotKey','bRenderBelowWater','bMechanized','bUseLSystem','AudioUnitVictoryScript','AudioUnitDefeatScript','PopupText','SecretaryGeneralText','bMapCentering','bCenterInCity','bPlayable','bAIPlayable','WeLoveTheKing','iValue'}
YIELDS=['food','production','commerce']; COMMERCES=['gold','research','culture','espionage']
def plain(s): return re.sub(r'\[[^\]]*\]','',s).split(':')[0].strip()
def pascal(s):
    import unicodedata
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().replace("'",'').replace('.','')
    return ''.join(w[:1].upper()+w[1:] for w in re.split(r'[^A-Za-z0-9]+',s) if w)
# Described by a sentence of the game's, so called by its id instead.
PROSE={'hurries','votes','voteSources','goodies','espionage','builds','victories','upkeeps','cultureLevels','eventTriggers','events'}
rows={n:table(game,n) for n in TABLES}; key={}
for n,t in rows.items():
    used=set(); prose=n in PROSE
    for x in t:
        name='' if prose else plain(names.get(x.get('Description'),''))
        name=name or x['Type'].split('_',1)[-1].replace('_',' ').title()
        k=pascal(name)
        if k in used or not k: k=pascal(x['Type'].split('_',1)[-1].replace('_',' ').title())
        assert k not in used,(n,x['Type'],k)
        used.add(k); x['_name'],x['_key']=name,k; key[x['Type']]=k
ENUM=re.compile(r'^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$')
unknown=set()
def ref(v):
    if isinstance(v,str) and ENUM.match(v):
        if v in key: return key[v]
        unknown.add(v.split('_')[0]); return pascal(v.split('_',1)[1].replace('_',' ').title())
    return v
def camel(k):
    k=re.sub(r'^[ib](?=[A-Z])','',k); k=k.replace('PreReq','Prereq'); k=re.sub(r'Infos$','',k)
    m=re.match(r'^[A-Z]+(?=[A-Z][a-z]|$)',k); 
    return k[:len(m.group())].lower()+k[len(m.group()):] if m and len(m.group())>1 else k[:1].lower()+k[1:]
def tidy(k,v):
    if isinstance(v,list):
        if v and all(isinstance(i,int) for i in v) and not k.endswith('SpeedThresholds'):
            which=YIELDS if re.search('Yield',k) else COMMERCES if re.search('Commerce',k) else None
            if which:
                assert len(v)<=len(which),(k,v); return {n:i for n,i in zip(which,v) if i}
        return [tidy(k,ref(i)) for i in v if i!='NONE']
    if isinstance(v,dict):
        return {(ref(a) if ENUM.match(str(a)) else camel(a)):(True if re.match(r'b[A-Z]',str(a)) and b==1 else tidy(str(a),b)) for a,b in v.items() if a not in DROP and b!='NONE'}
    return ref(v)
def shape(vs):
    """The type of `vs`, as TypeScript."""
    kinds=[]
    def add(t):
        if t not in kinds: kinds.append(t)
    ds=[v for v in vs if isinstance(v,dict)]; ls=[i for v in vs if isinstance(v,list) for i in v]
    for v in vs:
        if isinstance(v,bool): add('boolean')
        elif isinstance(v,int): add('number')
        elif isinstance(v,str): add('string')
    if any(isinstance(v,list) for v in vs): add('('+shape(ls)+')[]' if ls else 'never[]')
    if ds:
        ks=[]; [ks.append(k) for d in ds for k in d if k not in ks]
        if all(k[:1].isupper() for k in ks): add('{ [name: string]: '+shape([v for d in ds for v in d.values()])+' }')
        else: add('{ '+' '.join('%s%s: %s;'%(k,'' if all(k in d for d in ds) else '?',shape([d[k] for d in ds if k in d])) for k in ks)+' }')
    return ' | '.join(kinds)
for n,t in rows.items():
    done=[]
    for x in t:
        r={'key':x['_key'],'name':x['_name']}
        for k,v in x.items():
            if n=='routes' and k=='iValue': r['rank']=v; continue
            if k in DROP or k in('Type','_name','_key') or v==-1 and k in('iMinAreaSize','iMaxGlobalInstances','iMaxTeamInstances','iMaxPlayerInstances','iNukeRange','iPlayer'): continue
            if n in('eventTriggers','events'):
                # What's said of one is the game's: only that the rest of the world hears of it is kept.
                if k=='WorldNewsTexts': r['isNews']=True; continue
                if re.search(r'Text|Popup|PythonHelp|UnitName',k) or v==-1 and k in('iMaxOurLandmass','iPlotType','iMaxNumReligions'): continue
                k=re.sub('^Python(.*?)(Check)?$',lambda m:'Own'+m[1],k)
            if k=='iMaxLatitude' and v==90 or k=='iNukeRange' and v==-1: continue
            c={'Combat':'combatType','bPrereqBonuses':'needsBonusNearby','Invisible':'invisibleAs','SeeInvisible':'seesInvisibleAs','iPower':'powerRating'}.get(k) or camel(k)
            assert c not in r,(n,c); r[c]=True if k[0]=='b' and v==1 else tidy(k,v)
        if n=='civilizations':
            # A class with nothing in its place is one this civilization can't build.
            for f,k in (('units','Units'),('buildings','Buildings')):
                none=[ref(a) for a,b in (x.get(k) or {}).items() if b=='NONE']
                if none: r['no'+f.capitalize()]=none
        done.append(r)
    for f in {k for r in done for k in r}:
        kinds={type(r[f]).__name__ for r in done if f in r}
        assert len(kinds)==1,(n,f,kinds)
    # A path to a file of the game's, its art or sound, is never the tables' to hold.
    assert not re.search(r'[/\\\\]|\.(nif|dds|tga|kfm|wav|mp3)\b',json.dumps(done),re.I),n
    ty=n[0].upper()+n[1:]; ty=(ty[:-3]+'y' if ty.endswith('ies') else ty[:-2] if ty.endswith(('sses','nuses')) else ty[:-1] if ty!='Espionage' else ty)+'Entry'
    fields=[]; [fields.append(k) for r in done for k in r if k not in fields]
    body='\n'.join('  %s%s: %s;'%(f,'' if all(f in r for r in done) else '?',shape([r[f] for r in done if f in r])) for f in fields)
    open(os.path.join(out,n+'.ts'),'w').write('// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.\n\nexport interface %s {\n%s\n}\n\nexport const %s: %s[] = %s;\n\nexport default %s;\n'%(ty,body,n,ty,json.dumps(done,ensure_ascii=False,indent=2),n))
# The numbers the rules are tuned by.
d=load(game,'GlobalDefines.xml'); defs={}
for x in d.iter('Define'):
    i=x.findtext('iDefineIntVal'); f=x.findtext('fDefineFloatVal')
    if i is not None: defs[x.findtext('DefineName')]=int(i)
    elif f is not None: defs[x.findtext('DefineName')]=float(f)
    # And what it names of the tables' own: the level computer players play at, say.
    elif (x.findtext('DefineTextVal') or '') in key: defs[x.findtext('DefineName')]=key[x.findtext('DefineTextVal')]
defs={k:v for k,v in defs.items() if not re.search('CAMERA|RENDER|TEXTURE|FIELD_OF_VIEW|SOUND|SHADOW|GLOW|(?<!CON)VERSION|MINIMAP|_SCALE|FONT|FLAG_|ZOOM|PLOT_SIZE|CLOUD|WAVE|SYMBOL|CONTOUR|IDLE_HEIGHT|HEALTH_BAR|_COLOR|^ADVANCED_START(?!_(?:CITY|POPULATION)_COST$)',k)}
open(os.path.join(out,'defines.ts'),'w').write('// Made by tools/make-tables.py from Beyond the Sword 3.19: change that, not this.\n\nexport const defines = %s;\n\nexport default defines;\n'%json.dumps(defs,indent=2))
print('tables',len(rows),'entries',sum(map(len,rows.values())),'defines',len(defs),'other enums',sorted(unknown))
