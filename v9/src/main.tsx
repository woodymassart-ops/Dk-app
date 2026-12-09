import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {initial,health,nextTurn,longRest,roll,mod,proficiency,signed,clamp,spells,type Character,type Spec,type Ability} from './rules';
import './style.css';
import {permanentlyPrepared} from './warcraftSpells';
import {readCharacterImport} from './legacyCharacter';
import {characterKey,readCharacter,restoreCharacter} from './characterStorage';
import Library from './Library';
import Forge from './Forge';
import Profiles from './Profiles';
import {changeProfile,profileKey,readLegacyProfiles,readProfiles,type Vault} from './profileStorage';
import DiceStage from './DiceStage';
import RuneStrike from './RuneStrike';
import {runeStrike} from './runicCombat';
import Spellbook from './Spellbook';
import Biography,{OriginalChapter} from './Biography';
import catalog from './legacy-catalog.json';
import {Collection} from './Collections';
const pages=['Personnage','Combat','Grimoire','Inventaire','Repos','Lore','Campagne','Paramètres','Bibliothèque'] as const;
type Page=typeof pages[number];
const glyph=['ᛟ','⚔','ᚱ','◇','☾','ᛉ','✧','⚙','▤'];
import {chapters} from './lore';
function App(){
const [boot]=useState(()=>readCharacter(localStorage));
const [training,setTraining]=useState<Character|null>(null);
const [vault,setVault]=useState(()=>{
  try{return readProfiles(localStorage,boot.character)}
  catch{return null}
});
const locked=vault?.profiles.find(profile=>profile.id===vault.active)?.locked??false;
const [protectedSave,setProtectedSave]=useState(boot.protectedSave),[storageMessage,setStorageMessage]=useState('');
const [c,setC]=useState(boot.character),[page,setPage]=useState<Page>('Personnage'),[more,setMore]=useState(false),[rail,setRail]=useState(()=>localStorage.getItem('mordrim-rail')==='compact'),[chapter,setChapter]=useState(0),[die,setDie]=useState(20),[count,setCount]=useState(1),[bonus,setBonus]=useState(0),[amount,setAmount]=useState(5),[modal,setModal]=useState<{title:string;body:string;run:()=>void}|null>(null),[draft,setDraft]=useState(''),[entry,setEntry]=useState(''),[summon,setSummon]=useState(''),[toast,setToast]=useState(''),[rolling,setRolling]=useState(false),[material,setMaterial]=useState('Auréombre'),[mode,setMode]=useState('normal'),[sequence,setSequence]=useState(0),[visual,setVisual]=useState({sides:20,value:1});
const [healSource,setHealSource]=useState('');
const [utherMissing,setUtherMissing]=useState(false),[libraryPage,setLibraryPage]=useState(10);
const patch=(p:Partial<Character>)=>setC(o=>({...o,...p}));const go=(p:Page)=>{setPage(p);setMore(false);window.scrollTo(0,0)};
useEffect(()=>{
  if(protectedSave||training)return;
  try{localStorage.setItem(characterKey,JSON.stringify(c));}
  catch{setStorageMessage('La fiche n’a pas pu être enregistrée. Exporte-la avant de fermer l’application.')}
},[c,protectedSave,training]);

function saveProfiles(updated:Vault){
  try{
    localStorage.setItem(profileKey,JSON.stringify(updated));
    setVault(updated);
  }catch{setToast('Impossible d’enregistrer les profils.')}
}

function switchProfile(id:string){
  if(!vault||protectedSave||training)return;
  try{
    const updated=changeProfile(localStorage,vault,c,id);
    setVault(updated.vault);
    setC(updated.character);
    setDraft('');
    setEntry('');
    setSummon('');
    setHealSource('');
  }catch{setToast('Impossible de changer de profil.')}
}

async function importLegacyProfiles(file:File){
  if(!vault)return;
  try{
    if(file.size>5_000_000)throw new Error();
    const updated=readLegacyProfiles(await file.text(),vault);
    const count=updated.profiles.length-vault.profiles.length;
    setModal({title:'Importer le coffre V4',body:count+' profil(s) à ajouter. Le profil actif reste identique.',run:()=>saveProfiles(updated)});
  }catch{setToast('Import refusé. Vérifie le format, la taille et les archives déjà importées.')}
}

async function importCharacter(file:File){
  if(locked||training)return;
  try{
    if(file.size>10_000_000)throw new Error('Fichier trop volumineux.');
    const raw=await file.text();
    const {character,legacy}=readCharacterImport(raw);
    setModal({
      title:'Restaurer la fiche',
      body:'Charger la fiche de '+character.name+' ? La sauvegarde précédente sera copiée sur cet appareil.'+(legacy?' Import historique partiel : les données source sont conservées. Vérifie l’inventaire, le mouvement et les dés de vie.':''),
      run:()=>{
        try{
          restoreCharacter(localStorage,character,legacy?raw:undefined);
          setProtectedSave(false);
          setStorageMessage('');
          setC(character);
        }catch{setStorageMessage('Restauration impossible. La fiche active est conservée.')}
      },
    });
  }catch{setStorageMessage('Import refusé. Sélectionne un export JSON Mordrim compatible.')}
}
useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(t)},[toast]);
function toggleTraining(){
  if(training){
    setC(training);
    setTraining(null);
    setDraft('');
    setEntry('');
    setSummon('');
    setHealSource('');
  }else if(!protectedSave){
    setTraining(c);
    go('Combat');
  }
}
function feedback(){if(c.vibration)navigator.vibrate?.(20);if(c.sound)try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=440;g.gain.value=.035;o.start();o.stop(a.currentTime+.12);o.onended=()=>{void a.close()}}catch{}}
function dice(label:string,n=count,sides=die,m=bonus){const a=roll(n,sides,m),b=sides===20&&n===1&&mode!=='normal'?roll(n,sides,m):null;const r=b?(mode==='adv'?(a.total>=b.total?a:b):(a.total<=b.total?a:b)):a;setVisual({sides,value:r.dice[0]});setSequence(s=>s+1);setC(o=>({...o,rolls:[{label,...r},...o.rolls].slice(0,50)}));setRolling(true);setTimeout(()=>setRolling(false),1100);feedback()}
function cast(s:typeof spells[number]){if(!c.prepared.includes(s.name)&&!permanentlyPrepared(s.name,c))return;if(c.slots[s.level-1]<1){setToast('Aucun emplacement disponible');return}if(s.action==='Action'&&c.action||s.action==='Bonus'&&c.bonus){setToast('Action déjà utilisée');return}setModal({title:s.name,body:s.summary+(s.concentration&&c.concentration?' Remplace la concentration actuelle.':''),run:()=>setC(o=>({...o,slots:o.slots.map((v,i)=>i===s.level-1?v-1:v),action:o.action||s.action==='Action',bonus:o.bonus||s.action==='Bonus',concentration:s.concentration?s.name:o.concentration}))})}
function applyHealing(){
  if(healSource==='group'){
    setModal({
      title:'Exception de campagne',
      body:'Mordrim refuse normalement les soins du groupe. Confirme ce soin uniquement si le MJ accorde une exception.',
      run:()=>setC(o=>health(o,amount)),
    });
    return;
  }
  if(healSource==='self')setC(o=>health(o,amount));
}
const pb=proficiency(c.level),attack=pb+mod(c.abilities.FOR),dc=8+pb+mod(c.abilities.CHA);
const last=c.rolls[0];
function art(i:number){return './lore/chapter-'+String(i+1).padStart(2,'0')+'.webp'}
function imageError(e:React.SyntheticEvent<HTMLImageElement>){e.currentTarget.hidden=true}
return <div className={'app '+(c.motion?'':'quiet')} data-spec={c.spec} data-rail={rail?'compact':'full'}><aside className="sidebar"><div className="brand"><span>ᚱ</span><strong>EBON BLADE</strong><small>RUNEFORGED · V12</small></div><button className="rail-toggle" aria-label={rail?"Déployer le menu":"Rétracter le menu"} aria-expanded={!rail} onClick={()=>{localStorage.setItem("mordrim-rail",rail?"full":"compact");setRail(!rail)}}>{rail?"»":"«"}</button><nav>{pages.map((p,i)=><button key={p} title={p} aria-label={p} aria-current={page===p?'page':undefined} onClick={()=>go(p)}><i>{glyph[i]}</i><span className="rail-label">{p}</span></button>)}</nav><div className="sidefoot"><img src={art(2)} alt="" onError={imageError}/><span>ᛟ · ᚱ · ᛉ</span></div></aside><header className="hud"><div className="identity"><span className="crest"><img src={art(4)} alt="" onError={imageError}/></span><div><strong>{c.name}</strong><small>Niv. {c.level} · {c.spec}</small></div></div><div className="hp" aria-label="Points de vie"><div style={{width:100*c.hp/Math.max(1,c.maxhp)+'%'}}/><b>{c.hp} / {c.maxhp} PV</b></div><div className="hudstat">CA <b>{c.ac}</b></div><div className="hudstat extra-stat">ATQ <b>{signed(attack)}</b></div><div className="hudstat extra-stat">DD <b>{dc}</b></div><div className="hudstat extra-stat">INIT <b>{signed(mod(c.abilities.DEX))}</b></div><button aria-label="Paramètres" onClick={()=>go('Paramètres')}>⚙</button></header><main data-page={page}>{training&&<div className="training-banner" role="status"><strong>Mode entraînement</strong><button onClick={toggleTraining}>Quitter l’entraînement</button></div>}{protectedSave&&<p role="alert">La sauvegarde locale est illisible. Elle reste intacte. Restaure un export valide depuis les paramètres pour reprendre l’enregistrement.</p>}<div className="heading"><small>EBON BLADE / {page.toUpperCase()}</small><h1>{page==='Lore'?'Codex des souvenirs':page==='Repos'?'Le sanctuaire':page}</h1></div>
{page==='Personnage'&&<><section className="hero"><img src={art(4)} alt="Mordrim, commandant de la Lame d’ébène" onError={imageError}/><div><small>COMMANDANT DE LA LAME D’ÉBÈNE</small><h2>{c.name}</h2><p>Gardien de la Forge des Âmes</p><div className="specs">{(['Blood','Frost','Unholy'] as Spec[]).map(s=><button key={s} aria-pressed={c.spec===s} disabled={locked} onClick={()=>patch({spec:s})}>{s==='Blood'?'ᛒ Sang':s==='Frost'?'ᛁ Givre':'ᛉ Impie'}</button>)}</div><div className="stats">{[['PV',c.hp],['CA',c.ac],['ATQ',signed(attack)],['DD',dc],['INIT',signed(mod(c.abilities.DEX))]].map(([k,v])=><div key={k}><small>{k}</small><b>{v}</b></div>)}</div><button className="primary" onClick={()=>go('Combat')}>⚔ Entrer en combat</button></div></section><section><h2>Fiche du personnage</h2><fieldset disabled={locked} className="fields"><label>Nom<input value={c.name} onChange={e=>patch({name:e.target.value})}/></label><label>Niveau<input type="number" min="1" max="20" value={c.level} onChange={e=>patch({level:clamp(+e.target.value,1,20)})}/></label><label>PV maximum<input type="number" min="1" value={c.maxhp} onChange={e=>{const n=Math.max(1,+e.target.value);patch({maxhp:n,hp:Math.min(c.hp,n)})}}/></label><label>Classe d’armure<input type="number" min="0" value={c.ac} onChange={e=>patch({ac:Math.max(0,+e.target.value)})}/></label>{Object.entries(c.abilities).map(([k,v])=><label key={k}>{k} · {signed(mod(v))}<input type="number" min="1" max="30" value={v} onChange={e=>patch({abilities:{...c.abilities,[k as Ability]:clamp(+e.target.value,1,30)}})}/></label>)}</fieldset></section></>}
{page==='Personnage'&&vault&&!protectedSave&&!training&&<Profiles vault={vault} character={c} onSwitch={switchProfile} onChange={saveProfiles} onLegacyImport={file=>void importLegacyProfiles(file)}/>}
{page==='Personnage'&&vault===null&&<p role="alert">Le coffre de profils est illisible. Il reste intact.</p>}
{page==='Personnage'&&!training&&<Forge character={c} locked={locked} onApply={b=>setC(o=>({...o,...b,hp:Math.min(o.hp,b.maxhp),slots:b.maxSlots.map((n,i)=>Math.min(n,o.slots[i]||0)),channel:Math.min(o.channel,b.channelMax),hitDice:Math.min(o.hitDice,b.level)}))}/>}
{page==='Combat'&&<div className="columns"><section><div className="sectiontop"><h2>Tour de combat</h2><small>ROUND {c.round}</small></div><div className="turn">{(['action','bonus','reaction'] as const).map((k,i)=><button key={k} aria-pressed={c[k]} onClick={()=>patch({[k]:!c[k]})}>{c[k]?'✓':'◇'} {['Action','Bonus','Réaction'][i]}</button>)}</div><label>Déplacement restant : {c.movement} ft<input type="range" min="0" max={c.speed} step="5" value={c.movement} onChange={e=>patch({movement:+e.target.value})}/></label><button className="primary" onClick={()=>{setC(nextTurn);feedback()}}>Nouveau tour</button><h3>Vitalité</h3><div className="row"><input aria-label="Quantité de PV" type="number" min="0" value={amount} onChange={e=>setAmount(Math.max(0,+e.target.value))}/><button onClick={()=>setC(o=>health(o,-amount))}>Dégâts</button></div>
<label>Source du soin<select value={healSource} onChange={event=>setHealSource(event.target.value)}>
  <option value="">Choisir</option><option value="self">Soin personnel</option><option value="group">Membre du groupe</option>
</select></label>
<button disabled={!healSource||!amount} onClick={applyHealing}>Appliquer le soin</button>
<p>Concentration : {c.concentration||'Aucune'}</p>{c.concentration&&<button onClick={()=>patch({concentration:''})}>Terminer la concentration</button>}<h3>Ressources runiques</h3><div className="rune-bank">{Array.from({length:Math.min(12,c.channelMax)},(_,i)=><button key={i} aria-label={'Rune '+(i+1)} aria-pressed={i<c.channel} onClick={()=>patch({channel:i<c.channel?i:i+1})}>ᚱ</button>)}</div><div className="row"><button onClick={()=>patch({channel:Math.max(0,c.channel-1)})}>Dépenser</button><button onClick={()=>patch({channel:Math.min(c.channelMax,c.channel+1)})}>Restaurer</button></div><h3>Arsenal runique</h3><div className="actionbar"><button onClick={()=>dice(c.weapon,1,20,attack)}><i>⚔</i>Attaque</button><button onClick={()=>go('Grimoire')}><i>✦</i>Sorts</button></div><RuneStrike character={c} onConfirm={source=>{setC(runeStrike(c,source));feedback()}}/></section><section><h2>Dés runiques</h2><DiceStage sides={visual.sides} value={visual.value} sequence={sequence} material={material} motion={c.motion}/><div className="dice-total">{last?.total??'ᚱ'}</div><div className="fields"><label>Matériau<select value={material} onChange={e=>setMaterial(e.target.value)}>{['Auréombre','Blood','Frost','Unholy','Main d’argent','Obsidienne'].map(s=><option key={s}>{s}</option>)}</select></label><label>Mode<select value={mode} onChange={e=>setMode(e.target.value)}><option value="normal">Normal</option><option value="adv">Avantage (1d20)</option><option value="dis">Désavantage (1d20)</option></select></label></div><p className="center">{last?last.label+' : '+last.dice.join(' + ')+' '+signed(last.modifier):'Prêt à lancer'}</p><div className="dicebar">{[4,6,8,10,12,20,100].map(d=><button key={d} aria-pressed={d===die} onClick={()=>setDie(d)}>d{d}</button>)}</div><div className="fields"><label>Nombre<input type="number" min="1" max="100" value={count} onChange={e=>setCount(clamp(+e.target.value,1,100))}/></label><label>Modificateur<input type="number" value={bonus} onChange={e=>setBonus(+e.target.value)}/></label></div><button className="primary" disabled={rolling} onClick={()=>dice('Jet manuel')}>Lancer {count}d{die}</button><h3>Historique</h3>{c.rolls.slice(0,6).map((r,i)=><p key={i} className="log">{r.label}<b>{r.total}</b></p>)}</section><section><h2>Invocations</h2><div className="row"><input placeholder="Nom" value={summon} onChange={e=>setSummon(e.target.value)}/><button onClick={()=>{if(summon.trim()){patch({summons:[...c.summons,{name:summon,hp:10,max:10,ac:10}]});setSummon('')}}}>Ajouter</button></div>{c.summons.map((s,i)=><div className="entry" key={i}><strong>{s.name}</strong><div className="fields">{(['hp','max','ac'] as const).map(k=><label key={k}>{k==='hp'?'PV':k==='max'?'PV max':'CA'}<input type="number" min="0" value={s[k]} onChange={e=>patch({summons:c.summons.map((x,j)=>i===j?{...x,[k]:Math.max(0,+e.target.value)}:x)})}/></label>)}</div><button onClick={()=>patch({summons:c.summons.filter((_,j)=>i!==j)})}>Retirer</button></div>)}</section><Collection title="Effets actifs" entries={c.effects} onChange={effects=>patch({effects})} numeric="Tours restants"/><Collection title="Combattants et initiative" entries={[...c.fighters].sort((a,b)=>b.value-a.value)} onChange={fighters=>patch({fighters})} numeric="Initiative"/></div>}
{(page==='Grimoire'||page==='Repos')&&<><section><h2>{page==='Repos'?'Rituel de repos':'Emplacements de sorts'}</h2><div className="stats">{c.maxSlots.map((n,i)=><div key={i}><small>NIVEAU {i+1}</small><b>{c.slots[i]} / {n}</b><button aria-label={'Dépenser emplacement '+(i+1)} disabled={!c.slots[i]} onClick={()=>patch({slots:c.slots.map((v,j)=>i===j?v-1:v)})}>−</button></div>)}</div>{page==='Repos'&&<><div className="row"><button onClick={()=>setModal({title:'Repos court',body:'Dépenser un dé de vie si disponible ?',run:()=>{if(c.hitDice>0){const r=roll(1,10,mod(c.abilities.CON));setC(o=>({...health(o,Math.max(0,r.total)),hitDice:o.hitDice-1,rolls:[{label:'Dé de vie',...r},...o.rolls]}))}}})}>Repos court · {c.hitDice} dés</button><button onClick={()=>setModal({title:'Repos long',body:c.hp===0?'À 0 PV, confirmer uniquement avec autorisation du MJ.':'Restaurer les ressources du personnage ?',run:()=>setC(longRest)})}>Repos long</button></div><p>Préparation libre : à valider avec le MJ.</p></>}</section><Spellbook character={c} mode={page==='Repos'?'prepare':'cast'} original={catalog} openSource={n=>{setLibraryPage(n);go('Bibliothèque')}} prepare={(name,checked)=>setC(o=>({...o,prepared:checked?[...new Set([...o.prepared,name])]:o.prepared.filter(n=>n!==name)}))} cast={cast}/></>}
{page==='Inventaire'&&<section><h2>Arsenal et reliques</h2><div className="inventory">{Object.entries(c.equipment).map(([k,v])=><label key={k}><span>◇ {k}</span><input value={v} placeholder="Non équipé" onChange={e=>patch({equipment:{...c.equipment,[k]:e.target.value},...(k==='Arme'?{weapon:e.target.value}:{})})}/></label>)}</div></section>}
{page==='Inventaire'&&<Collection title="Forge — objets personnalisés" entries={c.items} onChange={items=>patch({items})} numeric="Quantité"/>}
{page==='Grimoire'&&<Collection title="Capacités personnalisées" entries={c.abilitiesCustom} onChange={abilitiesCustom=>patch({abilitiesCustom})} numeric="Charges"/>}
{page==='Campagne'&&<Collection title="Quêtes et objectifs" entries={c.quests} onChange={quests=>patch({quests})} numeric="Progression"/>}
{page==='Lore'&&<><div className="codex"><nav aria-label="Chapitres">{chapters.map(([t],i)=><button key={t} aria-current={i===chapter?'page':undefined} onClick={()=>setChapter(i)}><img src={art(i)} alt="" onError={imageError}/><span><strong>{['I','II','III','IV','V','VI','VII','VIII'][i]} · {t}</strong><small>{chapters[i][2]}</small></span></button>)}</nav><article key={chapter}><img className="chapter" src={art(chapter)} alt={chapters[chapter][0]} onError={imageError}/><div className="chapterbody"><small>CHAPITRE {String(chapter+1).padStart(2,'0')} / {chapters.length} · {chapters[chapter][2]}</small><h2>{chapters[chapter][0]}</h2><div className="runes">ᚱ ─── ◇ ─── ᛟ</div><OriginalChapter index={chapter}/><div className="memory-note"><strong>✧ Souvenirs du gardien</strong><span>Les détails encore inconnus sont réservés aux révélations du maître du jeu.</span></div>{chapter===0&&<figure>{!utherMissing&&<img src="./lore/uther.webp" alt="Mordrim et Uther avant leur mort" onError={()=>setUtherMissing(true)}/>}<figcaption>{utherMissing?'Illustration du souvenir d’Uther indisponible.':'Uther, le mentor de Mordrim — souvenir de leur vie passée.'}</figcaption></figure>}<div className="row"><button disabled={chapter===0} onClick={()=>setChapter(i=>i-1)}>← Précédent</button><button disabled={chapter===7} onClick={()=>setChapter(i=>i+1)}>Suivant →</button></div><div className="filmstrip" aria-label="Galerie des souvenirs">{chapters.map(([t],i)=><button key={t} aria-pressed={i===chapter} aria-label={'Souvenir : '+t} onClick={()=>setChapter(i)}><img src={art(i)} alt="" onError={imageError}/><small>{String(i+1).padStart(2,'0')}</small></button>)}</div></div></article></div><Biography relicName={c.relicName||'Auréombre, le Vœu Éternel'} onRelicName={relicName=>patch({relicName})}/></>}
{page==='Campagne'&&<section><h2>Journal de Sigil</h2><input placeholder="Titre" value={draft} onChange={e=>setDraft(e.target.value)}/><textarea placeholder="Souvenir, quête, rencontre…" value={entry} onChange={e=>setEntry(e.target.value)}/><button className="primary" onClick={()=>{if(draft.trim()){patch({journal:[{title:draft,text:entry,date:new Date().toISOString().slice(0,10)},...c.journal]});setDraft('');setEntry('')}}}>Enregistrer</button>{c.journal.map((j,i)=><article className="entry" key={i}><small>{j.date}</small><h3>{j.title}</h3><p>{j.text}</p><button onClick={()=>setModal({title:'Supprimer la chronique',body:j.title,run:()=>patch({journal:c.journal.filter((_,n)=>n!==i)})})}>Supprimer</button></article>)}</section>}
{page==='Paramètres'&&<section><h2>Préférences</h2>{(['motion','sound','vibration'] as const).map((k,i)=><label className="check" key={k}><input type="checkbox" checked={c[k]} onChange={e=>patch({[k]:e.target.checked})}/>{['Animations','Sons','Vibrations'][i]}</label>)}<button disabled={protectedSave||!!training} onClick={toggleTraining}>Démarrer l’entraînement</button><h3>Ressources manuelles</h3><label>Charges runiques maximales<input type="number" min="0" max="12" value={c.channelMax} onChange={e=>{const n=clamp(+e.target.value,0,12);patch({channelMax:n,channel:Math.min(n,c.channel)})}}/></label><div className="fields">{c.maxSlots.map((n,i)=><label key={i}>Emplacements niv. {i+1}<input type="number" min="0" value={n} onChange={e=>{const v=Math.max(0,+e.target.value);patch({maxSlots:c.maxSlots.map((x,j)=>i===j?v:x),slots:c.slots.map((x,j)=>i===j?Math.min(x,v):x)})}}/></label>)}</div><button disabled={!!training} onClick={()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));a.href=u;a.download='mordrim-v12.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}}>Exporter la fiche</button><label>Importer une fiche JSON<input type="file" accept=".json,application/json" disabled={locked||!!training} onChange={event=>{
  const file=event.currentTarget.files?.[0];
  event.currentTarget.value='';
  if(file)void importCharacter(file);
}}/></label><p role="status">{storageMessage}</p><button disabled={protectedSave||locked||!!training} onClick={()=>setModal({title:'Nouvelle fiche',body:'Réinitialiser les données de cette version uniquement ?',run:()=>setC(initial())})}>Réinitialiser la fiche</button><p>Import des fiches React V11/V12 et transfert partiel des fiches historiques V2.</p></section>}
{page==='Bibliothèque'&&<Library initialPage={libraryPage}/>}</main><nav className="bottom">{[0,1,2,4].map(i=><button key={i} aria-current={page===pages[i]?'page':undefined} onClick={()=>go(pages[i])}><i>{glyph[i]}</i>{pages[i]}</button>)}<button onClick={()=>setMore(!more)} aria-expanded={more}><i>☰</i>Plus</button></nav>{more&&<div className="more">{[3,5,6,7,8].map(i=><button key={i} onClick={()=>go(pages[i])}>{glyph[i]} {pages[i]}</button>)}</div>}{modal&&<div className="shade" onClick={()=>setModal(null)}><section role="dialog" aria-modal="true" className="dialog" onClick={e=>e.stopPropagation()}><small>ᚱ EBON BLADE</small><h2>{modal.title}</h2><p>{modal.body}</p><div className="row"><button autoFocus onClick={()=>setModal(null)}>Annuler</button><button className="primary" onClick={()=>{modal.run();setModal(null);feedback()}}>Confirmer</button></div></section></div>}{toast&&<div role="status" className="toast">{toast}</div>}</div>}
createRoot(document.getElementById('root')!).render(<App/>);
