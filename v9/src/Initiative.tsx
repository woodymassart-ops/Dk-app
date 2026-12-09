import React from 'react';
import {Collection,type Entry} from './Collections';

export default function Initiative({fighters,active,onAdvance,onChange}:{fighters:Entry[];active:number;onAdvance:(index:number)=>void;onChange:(fighters:Entry[])=>void}){
  const order=[...fighters].sort((a,b)=>b.value-a.value);
  const position=order.length?Math.min(active,order.length-1):0;
  return <div>
    {order.length>0&&<section>
      <h2>Ordre des tours</h2>
      <ol>{order.map((fighter,index)=><li key={index} aria-current={index===position?'step':undefined}>
        <strong>{fighter.name}</strong> · {fighter.value}{index===position?' · Tour actif':''}
      </li>)}</ol>
      <button onClick={()=>onAdvance((position+1)%order.length)}>Avancer dans l'initiative</button>
    </section>}
    <Collection title="Combattants et initiative" entries={order} onChange={onChange} numeric="Initiative"/>
  </div>;
}
