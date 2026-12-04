/** Logistics visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5201','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3395'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste',cooperative:{id:'coop-qa',name:'Cooperativa de teste',latitude:-3.73,longitude:-38.52}};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3395/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const vehicle={id:'vehicle-qa',plate:'ABC1D23',brand:'Veículo',model:'Teste',year:2024,capacityKg:1000,status:'ACTIVE',createdAt:'2026-12-04T10:00:00Z'};
  const route={id:'route-qa',name:'Rota de teste',status:'SCHEDULED',scheduledDate:'2026-12-04T12:00:00Z',stops:[],collections:[],collectorIds:[],revision:1};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  if(u.pathname==='/vehicles')body={vehicles:[vehicle],data:[vehicle]};
  else if(u.pathname.startsWith('/vehicles/'))body={data:vehicle,vehicle};
  else if(u.pathname==='/vehicle-documents')body={data:[],documents:[]};
  else if(u.pathname.startsWith('/vehicle-documents/'))body={data:{id:'document-qa',vehicle_id:'vehicle-qa',document_type:'insurance',document_number:'QA',issue_date:'2026-01-01',expiry_date:'2027-01-01',vehicle}};
  else if(u.pathname==='/maintenance-logs')body={data:[],logs:[]};
  else if(u.pathname.startsWith('/maintenance-logs/'))body={data:{id:'maintenance-qa',vehicle_id:'vehicle-qa',maintenance_type:'preventive',service_date:'2026-12-01',cost:100,description:'Revisão de teste',vehicle}};
  else if(u.pathname==='/routes')body={routes:[],data:[]};
  else if(u.pathname==='/routes/available-collections')body={collections:[]};
  else if(u.pathname.startsWith('/routes/'))body={route,data:route};
  else if(u.pathname==='/route-plans')body={plans:[]};
  else if(u.pathname==='/route-planning/sources')body={base:{id:'base-qa',name:'Cooperativa de teste',latitude:-3.73,longitude:-38.52},points:[],teams:[],collectors:[],generators:[],bins:[]};
  else if(u.pathname==='/environmental/context')body={data:{role:'COOPERATIVE',municipalities:[],grants:[],integration:{enabled:false,reason:'Ambiente de teste',requirements:[]}}};
  else if(u.pathname==='/environmental/units')body={data:[]};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[
 ['vehicle-list','Lista de Veículos','vehicles'],['create-vehicle','Criar Veículo','vehicles'],['edit-vehicle/vehicle-qa','Editar Veículo','vehicles'],['document-list','Documentos · Veículos','vehicles'],['vehicle-document-registers','Documentos','vehicles'],['create-document','Criar Documento','vehicles'],['edit-document/document-qa','Editar Documento','vehicles'],['vehicle-history','Histórico de coletas · Veículos','vehicles'],['maintenance-list','Manutenções','vehicles'],['create-maintenance','Criar Manutenção','vehicles'],['edit-maintenance/maintenance-qa','Editar Manutenção','vehicles'],
 ['route-list','Programação de rotas','routes'],['create-route','Cadastrar rota','routes'],['edit-route/route-qa','Planejar rota','routes'],['route-plans','Rotas fixas','routes'],['operational-calendar','Calendário Operacional','routes'],['mtr-online','Central ambiental e SINIR','routes']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title,kind] of routes){
   await p.goto('http://127.0.0.1:5201/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(350);
   if(route!=='mtr-online'){
    const nav=p.getByRole('navigation',{name:kind==='vehicles'?'Gestão de veículos':'Gestão de rotas',exact:true});assert.equal(await nav.getByRole('link').count(),5);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katua-admin--logistics').count(),1);
   if(route==='create-vehicle'||route.startsWith('edit-vehicle')){await p.locator('input[name=plate]').fill('ABC1D23');assert.equal(await p.locator('input[name=plate]').inputValue(),'ABC1D23');}
   if(route==='operational-calendar'){await p.getByRole('button',{name:'Próximo mês',exact:true}).click();await p.getByRole('button',{name:'Mês anterior',exact:true}).click();}
   if(route==='route-plans'){await p.getByRole('button',{name:'Nova rota fixa',exact:true}).click();await p.getByRole('heading',{name:'Rotas fixas',exact:true}).waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
   await p.evaluate(()=>scrollTo(0,0));
   if(['vehicle-list','route-list','create-route'].includes(route))await p.screenshot({path:'/tmp/katua-logistics-'+route+'-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, título e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5201/document-list');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5201/collector-list');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--logistics').count(),0);console.log('PASS tema restrito aos módulos autorizados');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
