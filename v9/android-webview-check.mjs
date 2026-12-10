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
  socket.addEventListener('close',()=>{
    for(const settle of calls.values())settle({error:{message:'WebView debugging connection closed'}});
    calls.clear();
  });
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
    const controller=new AbortController();
    try{
      socket.send(JSON.stringify({id,method,params}));
      const reply=await Promise.race([pending,delay(timeout,undefined,{signal:controller.signal}).then(()=>{throw Error(method+' timed out')})]);
      if(reply.error)throw Error(method+': '+reply.error.message);
      return reply.result;
    }finally{controller.abort();calls.delete(id)}

  }
  async function evaluate(expression,timeout=8000){
    const reply=await send('Runtime.evaluate',{returnByValue:true,expression},timeout);
    if(reply.exceptionDetails)throw Error(reply.exceptionDetails.exception?.description??reply.exceptionDetails.text);
    return reply.result.value;
  }
  async function until(expression,label){
    for(let attempt=0;attempt<25;attempt++){
      try{
        const result=await evaluate(expression);
        if(result)return result;
      }catch(error){
        if(socket.readyState!==WebSocket.OPEN)throw error;
        if(!/context was destroyed|Cannot find context|timed out/.test(String(error)))throw error;
      }
      await delay(400);
    }
    throw Error('Timed out waiting for '+label);
  }
  async function verifyWindowsTransfer(){
    const fixture=process.env.MORDRIM_ANDROID_TEST_FILE;
    if(!fixture)throw Error('Missing Windows fixture path on Android');
    const opened=await evaluate(`(() => {
      if(window.Capacitor?.getPlatform()!=='android')throw Error('Native Android plugins are unavailable');
      const settings=document.querySelector('.hud button[aria-label="Paramètres"]');
      if(!settings)return false;
      setTimeout(()=>settings.click(),0);
      return true;
    })()`,16000);
    if(!opened)throw Error('Unable to open Android settings');
    await until("document.querySelector('#settings-transfer input[type=password]') !== null",'Android transfer settings');
    console.log('Android transfer settings opened.');
    await evaluate(`(() => {
      const phrase=document.querySelector('#settings-transfer input[type=password]');
      setTimeout(()=>{
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(phrase,'phrase temporaire de recette Windows');
        phrase.dispatchEvent(new Event('input',{bubbles:true}));
      },0);
      return true;
    })()`);
    await until("document.querySelector('#settings-transfer input[type=file]:enabled') !== null",'enabled Android file input');
    console.log('Android transfer file input enabled.');
    const input=await send('Runtime.evaluate',{
      expression:"document.querySelector('#settings-transfer input[type=file]:enabled')",
      objectGroup:'mordrim-transfer',
    },15000);
    if(!input.result.objectId)throw Error('Android file input not found');
    await send('DOM.setFileInputFiles',{objectId:input.result.objectId,files:[fixture]},15000);
    const preview=await until(`(() => {
      const dialog=document.querySelector('[data-app-dialog]');
      if(dialog?.textContent.includes('Mordrim - test Windows'))return {ready:true};
      const status=document.querySelector('#settings-transfer [role=status]')?.textContent;
      return status?{error:status}:null;
    })()`,'Windows backup preview on Android');
    if(preview.error)throw Error('Android import reported: '+preview.error);
    console.log('Android decrypted the Windows fixture and showed its preview.');
    await evaluate(`(() => {
      const button=[...document.querySelectorAll('[data-app-dialog] button')].find(item=>item.textContent==='Confirmer');
      setTimeout(()=>button.click(),0);
      return true;
    })()`);
    console.log('Android confirmed the Windows backup; rechecking after reload.');
  }
  await send('Runtime.enable');
  await send('Log.enable');
  if(process.argv.includes('--after-restore')){
    await until(`document.querySelector('.hero h2')?.textContent==='Mordrim - test Windows'
      && /^mordrim-avant-restauration-\\d+\\.mordrim$/.test(localStorage.getItem('mordrim-recovery-file')??'')`,'restored Windows character and Android recovery file');
    console.log('Android restored the encrypted Windows fixture and indexed its internal recovery file.');
    try{
      const screenshot=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false},8000);
      const png=Buffer.from(screenshot.data,'base64');
      if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Invalid PNG from WebView');
      await writeFile('v9/screenshots-android/WebView.png',png);
    }catch(error){
      console.warn('WebView screenshot unavailable; Android framebuffer capture will be tried:',String(error));
    }
    process.exitCode=0;
  }

  let state,reloaded=false,probeError;
  while(process.exitCode!==0&&Date.now()<end){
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
      if(socket.readyState!==WebSocket.OPEN)break;
      await delay(800);
      continue;
    }
    if(state?.hero==='Mordrim'&&state.navigation?.includes('Personnage')){
      console.log('Android WebView rendered the default character and mobile navigation.');
      await verifyWindowsTransfer();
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
