import React,{useState} from 'react';
import {mod,type Character} from './rules';
import {equipmentStats} from './equipment';

export function hitChance(attack:number,defense:number){
  return Math.max(.05,Math.min(.95,(21+attack-defense)/20));
}

export function expectedDamage(attack:number,defense:number,diceAverage:number,bonusDamage:number){
  const normal=Math.max(0,diceAverage+bonusDamage),critical=Math.max(0,diceAverage*2+bonusDamage);
  return (hitChance(attack,defense)-.05)*normal+.05*critical;
}

export default function BuildComparison({current,candidate,label}:{current:Character;candidate:Character;label:string}){
  const [targetAc,setTargetAc]=useState(15),[attacks,setAttacks]=useState(1),[dice,setDice]=useState(7);
  const [enemyBonus,setEnemyBonus]=useState(5),[enemyDice,setEnemyDice]=useState(7);
  const inputs=[
    {label:'CA adverse',value:targetAc,set:setTargetAc,min:1,max:50},
    {label:'Attaques par tour',value:attacks,set:setAttacks,min:1,max:10},
    {label:'Moyenne des d\u00e9s par touche',value:dice,set:setDice,min:0,max:100},
    {label:'Attaque adverse (bonus)',value:enemyBonus,set:setEnemyBonus,min:-10,max:50},
    {label:'Moyenne des d\u00e9s adverses',value:enemyDice,set:setEnemyDice,min:1,max:100},
  ];
  const average=new Intl.NumberFormat('fr',{maximumFractionDigits:1});
  return <details>
    <summary>Comparer les d&eacute;g&acirc;ts et la survie</summary>
    <p>Attaques de Force avec ma&icirc;trise. Bonus au jet d’attaque et CA d’équipement pris en compte. Une attaque adverse par tour. Estimation hors sorts, résistances et avantage.</p>
    <div className="fields">{inputs.map(input=><label key={input.label}>{input.label}
      <input type="number" min={input.min} max={input.max} value={input.value} onChange={event=>{
        input.set(Math.max(input.min,Math.min(input.max,Number(event.target.value)||0)));
      }}/>
    </label>)}</div>
    <div className="stats">
      {([{name:'Fiche actuelle',build:current},{name:label,build:candidate}]).map(({name,build})=>{
        const strength=mod(build.abilities.FOR);
        const stats=equipmentStats(build);
        const dealt=attacks*expectedDamage(stats.attack,targetAc,dice,strength);
        const taken=expectedDamage(enemyBonus,stats.ac,enemyDice,0);
        return <div key={name}><small>{name}</small><p>{average.format(dealt)} d&eacute;g&acirc;ts / tour</p><p>{average.format(build.maxhp/taken)} tours estim&eacute;s depuis les PV max</p></div>;
      })}
    </div>
  </details>;
}
