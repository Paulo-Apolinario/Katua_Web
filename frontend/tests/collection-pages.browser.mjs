/** Collection visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5197','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3398'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>errors.push(e.message));
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3398/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[['intake-deliverers','Entregadores avulsos'],['material-intakes','Entradas e coletas avulsas'],['service-orders','Ordens de Serviço'],['waste-list','Lista de Coletas'],['collection-requests','Coletas Solicitadas'],['extra-collection-orders','Ordens de coleta extras']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title] of routes){
   await p.goto('http://127.0.0.1:5197/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(450);
   const nav=p.getByRole('navigation',{name:'Telas de coleta de resíduos',exact:true});assert.equal(await nav.getByRole('link').count(),6);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await p.locator('.katua-admin--collections').count(),1);
   if(route==='material-intakes'){
    await p.getByRole('button',{name:'Receber material na cooperativa',exact:true}).click();await p.getByRole('heading',{name:'Recebimento direto',exact:true}).waitFor();
    assert(await p.getByLabel(/^Origem da entrega/).isVisible());
   }
   if(route==='intake-deliverers'){await p.getByRole('button',{name:'Novo entregador',exact:true}).click();await p.getByLabel('Nome do entregador',{exact:true}).fill('Teste visual');await p.getByRole('button',{name:'Cancelar cadastro',exact:true}).click();}
   if(route==='waste-list'){await p.getByText('Origem, equipe e período',{exact:false}).first().click();await p.locator('#collection-search').fill('Consulta de teste');await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();assert.equal(await p.locator('#collection-search').inputValue(),'');}
   if(width===1440&&route==='material-intakes')await p.screenshot({path:'/tmp/katua-collections-desktop.png'});
   if(width===390&&route==='material-intakes')await p.screenshot({path:'/tmp/katua-collections-mobile.png'});
   console.log('PASS '+width+'px '+route+': navegação, título e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5197/waste-list');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5197/waste-stock');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--collections').count(),0);assert.equal(await p.locator('.collection-page-nav').count(),0);console.log('PASS tema restrito às telas de coleta');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
