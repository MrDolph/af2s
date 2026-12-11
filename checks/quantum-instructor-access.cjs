const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const root=process.cwd();const mod={exports:{}};
const next=()=>({status:200,headers:new Headers(),cookies:{set(){}}});
const redirect=url=>({status:307,headers:new Headers({location:String(url)}),cookies:{set(){}}});
const env={MINITAB_ADMIN_PASSCODE:'synthetic-instructor',MINITAB_PASSCODE:'synthetic-student'};
const source=fs.readFileSync('src/proxy.ts','utf8');
const sandbox={module:mod,exports:mod.exports,process:{env},URL,crypto:require('node:crypto').webcrypto,require:id=>{
 if(id==='next/server')return{NextResponse:{next,redirect}};
 if(id==='@/lib/utils/minitabAuth')return{hashPasscode:async p=>'hashed-'+p,MINITAB_COOKIE:'af2s_minitab',MINITAB_ADMIN_COOKIE:'af2s_minitab_admin'};
 throw Error('Unexpected import '+id);
}};
vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,sandbox);
let count=0;
const request=(pathname,cookies={})=>({nextUrl:{pathname},url:'http://localhost'+pathname,cookies:{get:k=>cookies[k]?{value:cookies[k]}:undefined}});
(async()=>{
 for(const route of ['/quantum-practice','/quantum-practice/old','/minitab/admin/quantum-practice','/quantum-practice-lab/index.html','/quantum-practice-lab/app.js','/quantum-practice-lab/data.js','/quantum-practice-lab/style.css','/quantum-practice-lab/notebook.js']){
  for(const cookies of [{},{af2s_minitab:'hashed-synthetic-student'},{af2s_minitab_admin:'wrong'}]){
   const r=await mod.exports.proxy(request(route,cookies));assert.equal(r.status,307);assert.equal(new URL(r.headers.get('location')).pathname,'/minitab/admin/login');assert.equal(r.headers.get('Cache-Control'),'private, no-store');count++;
  }
  const r=await mod.exports.proxy(request(route,{af2s_minitab_admin:'hashed-synthetic-instructor'}));assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'private, no-store');assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');count++;
  delete env.MINITAB_ADMIN_PASSCODE;assert.equal((await mod.exports.proxy(request(route,{af2s_minitab_admin:'hashed-synthetic-instructor'}))).status,307);env.MINITAB_ADMIN_PASSCODE='synthetic-instructor';count++;
 }
 for(const route of ['/minitab/login','/minitab/admin/login']){assert.equal((await mod.exports.proxy(request(route))).status,200);count++;}
 assert.equal((await mod.exports.proxy(request('/minitab',{af2s_minitab:'hashed-synthetic-student'}))).status,200);count++;
 assert.equal((await mod.exports.proxy(request('/minitab/admin',{af2s_minitab:'hashed-synthetic-student'}))).status,307);count++;
 const matchers=mod.exports.config.matcher;assert(matchers.includes('/quantum-practice/:path*'));assert(matchers.includes('/quantum-practice-lab/:path*'));count++;
 assert.match(fs.readFileSync('src/app/minitab/admin/page.tsx','utf8'),/href="\/minitab\/admin\/quantum-practice"/);count++;
 console.log(`PASS: ${count} instructor access checks (anonymous/student/wrong instructor blocked; instructor allowed; missing configuration fails closed; direct assets, cache headers, login pages and student compatibility).`);
})().catch(e=>{console.error(e);process.exitCode=1;});
