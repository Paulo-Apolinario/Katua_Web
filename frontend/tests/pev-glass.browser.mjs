/** PEV visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5198','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3397'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3397/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const bin={id:'pev-qa',name:'PEV de teste',bin_id:'PEV-QA',status:'active',pointKind:'PEV',street:'Rua de teste',number:'10',city:'Fortaleza',state:'CE',neighborhood:'Centro',postalCode:'60000000',latitude:-3.73,longitude:-38.52,acceptedMaterials:['Papel e papelão'],openingHours:[],capacityValue:100,capacityUnit:'KG',openIncidents:0,needsPickup:true,createdAt:'2026-12-04T10:00:00Z'};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  if(u.pathname==='/bins')body={data:[bin]};
  else if(u.pathname.endsWith('/events'))body={data:{events:[],total:0,pagination:{total:0,totalPages:1}}};
  else if(u.pathname.endsWith('/withdrawals'))body={data:{collections:[],total:0,pagination:{total:0,totalPages:1}}};
  else if(u.pathname.startsWith('/bins/'))body={data:bin};
  else if(u.pathname==='/pev-requests')body={requests:[],total:0};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[['bin-list','Gestão de PEVs'],['create-bin','Cadastrar PEV'],['bin-list/pev-qa','PEV de teste'],['edit-bin/pev-qa','Editar PEV']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title] of routes){
   await p.goto('http://127.0.0.1:5198/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(500);
   const nav=p.getByRole('navigation',{name:'Gestão de PEVs',exact:true});assert.equal(await nav.getByRole('link').count(),3);
   if(route==='bin-list')assert.equal(await nav.locator('.active').evaluate(e=>getComputedStyle(e).color),'rgb(255, 255, 255)');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await p.locator('.katua-admin--pevs').count(),1);
   if(route==='bin-list'){
    await p.locator('#pevs-search').fill('Não encontrado');await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();assert.equal(await p.locator('#pevs-search').inputValue(),'');
    await p.getByRole('button',{name:'Mapa dos PEVs',exact:true}).click();await p.locator('.pev-map').waitFor();
    await p.getByRole('button',{name:'Lista de PEVs',exact:true}).click();
    await nav.getByRole('link',{name:'Pedidos pelo App',exact:true}).click();await p.locator('#pev-app-requests').waitFor();
    assert(await p.getByRole('heading',{name:'Solicitações recebidas pelo App',exact:true}).isVisible());
   }
   if(route==='create-bin'||route.startsWith('edit-bin')){
    assert.equal(await nav.getByRole('link',{name:'Pedidos pelo App',exact:true}).getAttribute('href'),'/bin-list#pev-app-requests');
    await p.getByLabel('Papel e papelão',{exact:true}).check();assert(await p.getByLabel('Papel e papelão',{exact:true}).isChecked());
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.evaluate(()=>scrollTo(0,0));
   if(route==='bin-list')await p.screenshot({path:'/tmp/katua-pev-glass-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, filtros/formulário e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5198/bin-list');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5198/waste-list');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--pevs').count(),0);console.log('PASS tema restrito às telas de PEVs');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
