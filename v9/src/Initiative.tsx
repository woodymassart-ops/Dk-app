import React from 'react';
import {Collection,type Entry} from './Collections';
import {initiativeOrder,initiativePosition} from './initiativeOrder';
import type {Character} from './rules';

export default function Initiative({character,onChange}:{character:Character;onChange:(fighters:Entry[])=>void}){
  const order=initiativeOrder(character);
  const position=initiativePosition(character,order.length);
  return <div>
    {order.length>0&&<section>
      <h2>Ordre des tours</h2>
      <ol>{order.map((fighter,index)=><li key={index} aria-current={index===position?'step':undefined}>
        <strong>{fighter.name}</strong> · {fighter.value}{fighter.player?' · Ton personnage':''}
      </li>)}</ol>
    </section>}
    <Collection title="Combattants et initiative" entries={character.fighters} onChange={onChange} numeric="Initiative"/>
  </div>;
}
