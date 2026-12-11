const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const env={MINITAB_ADMIN_PASSCODE:'synthetic-private-instructor'};
let jar={},fileReads=0,count=0;
function load(file,mocks={}){const mod={exports:{}};const sandbox={module:mod,exports:mod.exports,process:{env,cwd:()=>process.cwd()},Buffer,Response,TextEncoder,crypto:require('node:crypto').webcrypto,require:id=>{
 if(id in mocks)return mocks[id];if(id==='server-only')return{};if(id.startsWith('@/'))return load('src/'+id.slice(2)+'.ts',mocks);return require(id);
}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,sandbox);return mod.exports;}
const auth=load('src/lib/auth/instructor.ts');
const mocks={'@/lib/auth/instructor':auth,'node:fs/promises':{readFile:async(...args)=>{fileReads++;return fs.promises.readFile(...args);}}};
const route=load('src/app/quantum-practice-lab/[asset]/route.ts',mocks);
const cookie='af2s_minitab_admin';
const req=()=>({cookies:{get:k=>jar[k]?{value:jar[k]}:undefined}});
const get=asset=>route.GET(req(),{params:Promise.resolve({asset})});
async function check(name,run){await run();count++;console.log('PASS '+name);}
(async()=>{
 const token=require('node:crypto').createHash('sha256').update(env.MINITAB_ADMIN_PASSCODE).digest('hex');
 assert.equal(fs.existsSync('public/quantum-practice-lab'),false);count++;
 await check('server helper fails closed without configuration',async()=>{delete env.MINITAB_ADMIN_PASSCODE;assert.equal(await auth.instructorAuthenticated(token),false);env.MINITAB_ADMIN_PASSCODE='synthetic-private-instructor';});
 await check('server helper rejects absent, malformed and incorrect cookies',async()=>{for(const c of [undefined,'','wrong','f'.repeat(64)])assert.equal(await auth.instructorAuthenticated(c),false);});
 await check('server helper accepts actual hashed instructor credential',async()=>assert.equal(await auth.instructorAuthenticated(token),true));
 for(const [name,cookies] of [['anonymous',{}],['student',{af2s_minitab:token}],['wrong instructor',{[cookie]:'f'.repeat(64)}]])await check(name+' asset denied even with proxy bypassed',async()=>{jar=cookies;fileReads=0;const r=await get('index.html');assert.equal(r.status,401);assert.equal(fileReads,0);assert.match(r.headers.get('cache-control'),/no-store/);});
 jar={[cookie]:token};
 for(const asset of ['index.html','style.css','app.js','data.js','notebook.js','session.js'])await check('authenticated private delivery: '+asset,async()=>{const r=await get(asset);assert.equal(r.status,200);assert.equal(await r.text(),fs.readFileSync('src/private/quantum-practice/'+asset,'utf8'));assert.equal(r.headers.get('vary'),'Cookie');assert.match(r.headers.get('cache-control'),/no-store/);});
 await check('unknown and traversal filenames denied before file reads',async()=>{fileReads=0;for(const asset of ['../package.json','constructor','__proto__','unknown.js'])assert.equal((await get(asset)).status,404);assert.equal(fileReads,0);});
 await check('session status requires instructor authentication',async()=>{assert.equal((await get('session.json')).status,200);jar={};assert.equal((await get('session.json')).status,401);});
 const page=load('src/app/minitab/admin/quantum-practice/page.tsx',{'./quantum-layout.module.css':{},'@/lib/auth/instructor':auth,'@/components/layout/AppHeader':{AppHeader:()=>null},'next/headers':{cookies:async()=>req().cookies},'next/navigation':{redirect:p=>{throw Object.assign(Error('Login required'),{destination:p});}}});
 await check('page itself rejects anonymous access with proxy bypassed',async()=>{jar={};await assert.rejects(page.default(),e=>e.destination==='/minitab/admin/login');});
 await check('page itself rejects student access with proxy bypassed',async()=>{jar={af2s_minitab:token};await assert.rejects(page.default(),e=>e.destination==='/minitab/admin/login');});
 await check('page renders only with authenticated instructor',async()=>{jar={[cookie]:token};assert.ok(await page.default());});
 await check('client session guard hides cached content and redirects on logout',async()=>{
  let allowed=true,hidden=true,destination='';const events={};const root={setAttribute:()=>{hidden=true;},removeAttribute:()=>{hidden=false;}};
  const window={addEventListener:(e,f)=>{events[e]=f;},location:{replace:p=>{destination=p;}}};
  const document={documentElement:root,visibilityState:'visible',addEventListener:(e,f)=>{events[e]=f;}};
  const sandbox={window,document,setInterval:()=>0,fetch:async()=>({ok:allowed,json:async()=>({authenticated:allowed})})};vm.runInNewContext(fs.readFileSync('src/private/quantum-practice/session.js','utf8'),sandbox);
  await new Promise(setImmediate);assert.equal(hidden,false);events.pagehide();assert.equal(hidden,true);allowed=false;events.pageshow();await new Promise(setImmediate);assert.equal(hidden,true);assert.equal(destination,'/minitab/admin/login');
 });
 console.log(`${count} independent server/session checks passed.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
