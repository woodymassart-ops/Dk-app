import {writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

const end=Date.now()+90_000;
async function findWebview(){
  while(Date.now()<end){
    try{
      const response=await fetch('http://127.0.0.1:9222/json/list',{signal:AbortSignal.timeout(2000)});
      const targets=await response.json();
      const page=targets.find(target=>target.type==='page'&&target.webSocketDebuggerUrl);
      if(page)return page;
    }catch{}
    await delay(500);
  }
  throw Error('Android WebView did not expose a page.');
}

const page=await findWebview();
const socket=new WebSocket(page.webSocketDebuggerUrl);
try{
  await Promise.race([
    new Promise((resolve,reject)=>{
      socket.addEventListener('open',resolve,{once:true});
      socket.addEventListener('error',reject,{once:true});
    }),
    delay(5000,undefined,{ref:false}).then(()=>{throw Error('WebView debugging connection timed out.')}),
  ]);
  let nextId=0;
  const calls=new Map(),diagnostics=[];
  socket.addEventListener('message',({data})=>{
    const packet=JSON.parse(data);
    if(packet.id&&calls.has(packet.id)){
      calls.get(packet.id)(packet);
      calls.delete(packet.id);
    }
    if(['Log.entryAdded','Runtime.exceptionThrown'].includes(packet.method))diagnostics.push(packet.params);
  });
  async function send(method,params={},timeout=8000){
    const id=++nextId;
    const pending=new Promise(resolve=>calls.set(id,resolve));
    socket.send(JSON.stringify({id,method,params}));
    try{
      const reply=await Promise.race([pending,delay(timeout,undefined,{ref:false}).then(()=>{throw Error(method+' timed out')})]);
      if(reply.error)throw Error(method+': '+reply.error.message);
      return reply.result;
    }finally{calls.delete(id)}

  }
  await send('Runtime.enable');
  await send('Log.enable');
  let state,reloaded=false,probeError;
  while(Date.now()<end){
    try{
      const result=await send('Runtime.evaluate',{returnByValue:true,expression:`(() => ({
      url: location.href,
      title: document.title,
      ready: document.readyState,
      scripts: [...document.scripts].map(script => script.src).filter(Boolean),
      hero: document.querySelector('.hero h2')?.textContent,
      navigation: document.querySelector('.bottom')?.textContent
    }))()`});
      state=result.result.value;
    }catch(error){
      probeError=String(error);
      await delay(800);
      continue;
    }
    if(state?.hero==='Mordrim'&&state.navigation?.includes('Personnage')){
      console.log('Android WebView rendered the default character and mobile navigation.');
      await send('Runtime.evaluate',{
        awaitPromise:true,
        expression:`(async () => {
          await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))]);
          const hero=document.querySelector('.hero img');
          if(hero)await Promise.race([hero.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,3000))]);
          await Promise.race([new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))),new Promise(resolve=>setTimeout(resolve,3000))]);
        })()`,
      },18000);
      const screenshot=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false},18000);
      await writeFile('v9/screenshots-android/WebView.png',Buffer.from(screenshot.data,'base64'));
      process.exitCode=0;
      break;
    }
    if(!reloaded&&state?.ready==='complete'&&Date.now()+30_000>end){
      reloaded=true;
      await send('Page.reload',{ignoreCache:true});
    }
    await delay(600);
  }
  if(process.exitCode!==0){
    console.error(JSON.stringify({state,probeError,diagnostics},null,2));
    throw Error('The Android activity opened but Mordrim did not render.');
  }
}finally{socket.close()}
