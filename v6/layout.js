(()=>{
'use strict';
const E=id=>document.getElementById(id),el=(tag,s,cls)=>{const a=document.createElement(tag);if(s!==undefined)a.textContent=s;if(cls)a.className=cls;return a},btn=(s,fn)=>{const b=el('button',s);b.type='button';b.onclick=fn;return b};
const main=E('v3Hero').parentNode,originalTab=tab,nav=E('tabs');const sections=[...main.querySelectorAll('section[data-tab]')].filter(s=>!s.parentElement.closest('section[data-tab]'));
const forge=E('presetPanel').parentElement;
const scene=main.querySelector('.v5-scene');
const desk=el('div',undefined,'v6-desk');desk.id='v6Desk';main.insertBefore(desk,scene?.nextSibling||main.firstChild);
const subnav=el('nav',undefined,'v6-subnav');subnav.setAttribute('aria-label','Espaces de travail');desk.append(subnav);
const heading=el('div',undefined,'v6-heading');desk.append(heading);
const groups={
Personnage:[['Vue générale',['v3Hero']],['Caractéristiques',[]],['Progression',['v3Progress']],['Gestion',['v4Profiles','v5Appearance','presetPanel']]],
Combat:[['Actions',['v3Turn','v2Combat']],['Dés',['v4Dice']],['Effets',['v4effects']],['Combattants',['v4fighters','v3Summons']],['Avancé',['v4Modes']]],
Grimoire:[['Grimoire',['v4Book']],['Règles',[]],['Création',['v4abilities']]],
Inventaire:[['Équipé',['v3Inv']],['Sac',[]],['Forge',['v4items','v5Weapon']]],
Repos:[['Récupération',[]],['Préparation',[]]],
Lore:[['Chroniques',['v5Chronicle']],['Biographie',[]]],
Campagne:[['Journal',['v3Journal']],['Quêtes',['v4quests']],['Archives',['v5Campaign']]],
Paramètres:[['Configuration',[]],['Immersion',['v3Prefs']]]
};
const names={Personnage:'Sanctuaire',Combat:'Champ de bataille',Grimoire:'Liber Mortis',Inventaire:'Arsenal',Repos:'Cercle rituel',Lore:'Chroniques',Campagne:'Journal des plans',Paramètres:'Configuration'};
let current='Personnage';const choices={};
const titleOf=s=>s.querySelector('h2,h3')?.textContent?.trim()||s.id||'';
function groupOf(s,t){const g=groups[t];if(!g)return 0;for(let i=0;i<g.length;i++)if(g[i][1].includes(s.id))return i;if(t==='Repos')return /prépar|sort|grimoire/i.test(titleOf(s))?1:0;if(t==='Lore')return 1;if(t==='Grimoire')return 1;if(t==='Personnage')return 1;if(t==='Inventaire')return 1;if(t==='Combat')return 4;return 0}
for(const s of sections){s.dataset.v6Group=String(groupOf(s,s.dataset.tab));}
if(forge&&forge!==main){forge.dataset.v6Group='3'}
const shortcuts=el('div',undefined,'v6-shortcuts');shortcuts.id='v6Shortcuts';const identity=el('div',undefined,'v6-identity');identity.id='v6Identity';const hero=E('v3Hero');hero.append(identity,shortcuts);
const icons={Combat:'⚔',Grimoire:'✦',Inventaire:'◆',Repos:'☾',Lore:'◈',Campagne:'✧'};
for(const [t,i] of Object.entries(icons)){const b=btn('',()=>tab(t));b.className='v6-tile';b.append(el('span',i,'v6-tile-icon'),el('strong',t),el('small',names[t]));shortcuts.append(b)}
const raceClass=el('p','Mort-vivant · Death Knight','v6-fixed');identity.append(raceClass);
function setVisible(s,yes){s.classList.toggle('v6-off',!yes);s.style.setProperty('display',yes?'block':'none','important');s.hidden=!yes;}
function render(){const g=groups[current];const i=choices[current]||0;subnav.replaceChildren();subnav.hidden=!g;heading.textContent=g?g[i][0]:'';heading.hidden=!g;
if(g)g.forEach(([label],j)=>{const b=btn(label,()=>{choices[current]=j;render();desk.scrollIntoView({block:'start'})});b.setAttribute('aria-pressed',String(i===j));subnav.append(b)});
for(const s of sections){const yes=s.dataset.tab===current&&(!g||Number(s.dataset.v6Group)===i);setVisible(s,yes);}
if(forge&&forge!==main)setVisible(forge,current==='Personnage'&&i===3);
document.body.dataset.v6Tab=current;document.body.dataset.v6Group=String(i);
if(current==='Personnage'&&i===0)raceClass.textContent='Mort-vivant · Death Knight';
}
tab=function(n){originalTab(n);current=n;render()};
const profileButton=E('v4Hud').querySelector('[aria-label="Afficher ou masquer les profils"]');if(profileButton){profileButton.onclick=()=>{choices.Personnage=3;tab('Personnage');const p=E('v4Profiles');p.dataset.collapsed='false';E('v5ProfileToggle')?.setAttribute('aria-expanded','true');p.scrollIntoView({block:'start'})}}
const fixedPattern=/^(race|espèce|espece|classe|alignement|historique|background|ancestry|species|class)$/i;
for(const s of main.querySelectorAll('input,select,textarea')){const label=s.closest('label');const txt=label?[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim().replace(/[:：]\s*$/,''):'';if(!fixedPattern.test(txt)&&!fixedPattern.test(s.id))continue;const display=el('span',s.tagName==='SELECT'?(s.selectedOptions[0]?.textContent||''):s.value,'v6-fixed-value');s.classList.add('v6-fixed-control');const picker=s.nextElementSibling;if(picker?.classList.contains('v5-select'))picker.classList.add('v6-fixed-control');s.after(display);s._v6Fixed=display;const mirror=()=>{display.textContent=s.tagName==='SELECT'?(s.selectedOptions[0]?.textContent||''):s.value};s.addEventListener('change',mirror);if(s.nextElementSibling?.classList.contains('v5-select'))s.nextElementSibling.classList.add('v6-fixed-control');}
function syncFixed(){for(const s of main.querySelectorAll('.v6-fixed-control'))if(s._v6Fixed)s._v6Fixed.textContent=s.tagName==='SELECT'?(s.selectedOptions[0]?.textContent||''):s.value}
const oldRefresh=refresh;refresh=function(){oldRefresh();syncFixed()};
const oldSave=save;save=function(){oldSave();syncFixed()};
window.ebonV6={get current(){return current},get groups(){return groups},select(t,i=0){choices[t]=i;tab(t)},render};
tab('Personnage');
})();