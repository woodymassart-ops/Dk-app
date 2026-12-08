const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=path.join(__dirname,'../src');
test('V3 module syntax and stylesheet',()=>{new vm.Script(fs.readFileSync(path.join(src,'v3.js'),'utf8'));const html=fs.readFileSync(path.join(src,'index.html'),'utf8');assert.ok(html.includes('v3.js')&&html.includes('v3.css'));});
test('V3 responsive and accessible motion settings',()=>{const css=fs.readFileSync(path.join(src,'v3.css'),'utf8');for(const s of ['max-width:900px','max-width:480px','prefers-reduced-motion','safe-area-inset-bottom','dialog::backdrop'])assert.ok(css.includes(s));});
test('Android packaging includes all modules',()=>{const script=fs.readFileSync(path.join(__dirname,'../prepare-android.cjs'),'utf8');for(const f of ['v2.js','v2.css','v3.js','v3.css'])assert.ok(script.includes(f));});
