const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const dir = path.resolve('src/private/quantum-practice');
const notebook = require(path.join(dir, 'notebook.js'));
const data = fs.readFileSync(path.join(dir, 'data.js'), 'utf8');
const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
const exercises = vm.runInNewContext(data + ';JSON.parse(JSON.stringify(exercises))');
const fresh = () => ({ ex: {}, logs: [], fixes: [] });
let passed = 0;
function check(name, run) { run(); passed++; console.log('PASS ' + name); }
check('12 complete exercise templates', () => {
  assert.equal(exercises.length, 12);
  exercises.forEach(e => ['title','stage','desc','cmd','input','out','error','guide'].forEach(k => assert.equal(typeof e[k], 'string')));
});
check('empty notebook loads', () => assert.deepEqual(notebook.parse(fresh(), exercises), fresh()));
check('compatible original export loads', () => assert.deepEqual(notebook.parse({schema:'qe-practice-v1',...fresh()},exercises,true),fresh()));
check('bad schema rejected', () => assert.throws(() => notebook.parse({...fresh(),schema:'other'},exercises,true)));
check('invalid shapes rejected', () => [null,[],{}, {...fresh(),ex:[]}, {...fresh(),logs:{}}].forEach(v=>assert.throws(()=>notebook.parse(v,exercises))));
const progress = () => ({ status:'In progress', quality:'Exploratory', checks:[], notes:'', updated:'2026-12-11T10:00:00Z' });
check('valid in-progress state survives',()=>assert.equal(notebook.parse({...fresh(),ex:{0:progress()}},exercises).ex[0].status,'In progress'));
check('prototype and out-of-range keys rejected',()=>['__proto__','constructor','-1','12','01'].forEach(k=>assert.throws(()=>notebook.parse({...fresh(),ex:JSON.parse(JSON.stringify({[k]:progress()}))},exercises))));
check('invalid statuses rejected',()=>assert.throws(()=>notebook.parse({...fresh(),ex:{0:{...progress(),status:'Passed'}}},exercises)));
check('invalid checks rejected',()=>[[0,0],[-1],[99],['0']].forEach(checks=>assert.throws(()=>notebook.parse({...fresh(),ex:{0:{...progress(),checks}}},exercises))));
check('validated needs all checks and evidence',()=>assert.throws(()=>notebook.parse({...fresh(),ex:{0:{...progress(),status:'Validated'}}},exercises)));
check('validated evidence survives',()=>assert.equal(notebook.parse({...fresh(),ex:{0:{...progress(),status:'Validated',checks:[0,1],notes:'Synthetic measured evidence for validation.'}}},exercises).ex[0].status,'Validated'));
check('manuscript-ready cannot bypass validation',()=>assert.throws(()=>notebook.parse({...fresh(),ex:{0:{...progress(),quality:'Manuscript-ready'}}},exercises)));
check('malicious log IDs rejected',()=>assert.throws(()=>notebook.parse({...fresh(),logs:[{id:'" onclick="alert(1)',date:'2026-12-11',tier:'Exploratory',values:Array(10).fill('')} ]},exercises)));
check('bad dates and incomplete logs rejected',()=>assert.throws(()=>notebook.parse({...fresh(),logs:[{id:'test',date:'bad',tier:'Exploratory',values:[]}]},exercises)));
check('log and fix text retained as text',()=>{const n={...fresh(),logs:[{id:'synthetic-1',date:'2026-12-11',tier:'Exploratory',values:Array(10).fill('<script>private synthetic text</script>')}],fixes:[{date:'2026-12-11',text:'Synthetic fix'}]};assert.deepEqual(notebook.parse(n,exercises),n);});
function harness(raw) {
  const nodes = new Map(), storage = new Map(raw === undefined ? [] : [[notebook.key,raw]]), downloads = [];
  const node = key => { if (!nodes.has(key)) nodes.set(key,{innerHTML:'',textContent:'',value:'',dataset:{},classList:{toggle(){}},append(){},remove(){},click(){downloads.push(this.download);},showModal(){this.open=true;},close(){this.open=false;}}); return nodes.get(key); };
  const sandbox={QuantumNotebook:notebook,console,confirm:()=>true,setTimeout:()=>0,Blob,URL,crypto:require('node:crypto').webcrypto,navigator:{clipboard:{writeText:async()=>{}}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},document:{querySelector:node,querySelectorAll:()=>[],createElement:()=>node('created'),body:{append(){}}}};
  vm.createContext(sandbox); vm.runInContext(data+'\n'+app,sandbox);
  return {sandbox,node,storage,downloads,run:code=>vm.runInContext(code,sandbox)};
}
check('actual app renders 12 cards',()=>{const h=harness();assert.equal((h.node('#cards').innerHTML.match(/<article/g)||[]).length,12);});
check('actual search and stage filter',()=>{const h=harness();h.run("search='pseudopotentials';cards()");assert.match(h.node('#cards').innerHTML,/Establish the material/);h.run("search='';filter='Reproducibility';cards()");assert.equal((h.node('#cards').innerHTML.match(/<article/g)||[]).length,1);});
check('all four actual views render',()=>{const h=harness();for(const view of ['track','log','environment','guide']){h.run(`view='${view}';render()`);assert.ok(h.node('#content').innerHTML.length>100);}});
check('exercise dialog opens with commands',()=>{const h=harness();h.run('openEx(0)');assert.equal(h.node('#exercise').open,true);assert.match(h.node('#modal').innerHTML,/wsl --list/);});
check('exercise save persists and reloads',()=>{const h=harness();h.run('openEx(0)');h.node('#status').value='In progress';h.node('#quality').value='Exploratory';h.node('#notes').value='Synthetic local note';h.node('#save-ex').onclick();const saved=h.storage.get(notebook.key);assert.equal(JSON.parse(saved).ex[0].notes,'Synthetic local note');const reloaded=harness(saved);assert.match(reloaded.node('#cards').innerHTML,/In progress/);});
check('actual validation blocks incomplete evidence',()=>{const h=harness();h.run('openEx(0)');h.node('#status').value='Validated';h.node('#quality').value='Manuscript-ready';h.node('#notes').value='short';h.node('#save-ex').onclick();assert.equal(h.storage.size,0);});
check('damaged stored data retained without crashing',()=>{const h=harness('{broken');assert.equal(h.storage.get(notebook.key),'{broken');assert.match(h.node('#cards').innerHTML,/Open exercise/);});
check('user notes escaped on render',()=>{const h=harness(JSON.stringify({...fresh(),fixes:[{date:'2026-12-11',text:'<img src=x onerror=alert(1)>'}]}));h.run('environment()');assert.match(h.node('#content').innerHTML,/&lt;img/);assert.doesNotMatch(h.node('#content').innerHTML,/<img src=x/);});
check('public assets exclude personal history and network writes',()=>{const all=['app.js','data.js','index.html'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');assert.doesNotMatch(all,/Fatai Dawodu|PERSONAL RESEARCH SPACE|i5-3230M|15\.85039531|23\.78252622|4\.7 GiB|5400 s/);assert.doesNotMatch(app,/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/);});
check('instructor page wired and public navigation removed',()=>{const page=fs.readFileSync('src/app/minitab/admin/quantum-practice/page.tsx','utf8');assert.match(page,/AppHeader/);assert.match(page,/src="\/quantum-practice-lab\/index.html"/);assert.match(page,/title="Quantum Practice/);assert.doesNotMatch(fs.readFileSync('src/components/layout/AppHeader.tsx','utf8'),/Quantum Practice|quantum-practice/);});
console.log(`${passed} Quantum Practice checks passed.`);
