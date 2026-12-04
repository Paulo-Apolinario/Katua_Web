import {readFile} from "node:fs/promises";
/** Materials and reports visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5203','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3393'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3393/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const material={id:'material-qa',name:'Papelão',unit:'KG',category:'Papel',status:'ACTIVE',description:'Material de teste',technicalProfile:{},lots:[]};
  const settings={version:1,goals:{monthlyCollections:1,monthlyMassKg:15},methodology:{label:'Teste local',source:'Fixture de QA',url:'',version:'1',factors:[]}};
  const cooperative={id:'coop-qa',name:'Cooperativa de teste',city:'Fortaleza',address:'Endereço de teste'};
  const context={cooperative,settings,cities:[],routes:[],generators:[],bins:[],collectors:[],drivers:[],vehicles:[],materials:[material]};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:{...empty,units:[],totalsByUnit:[],operations:[],bags:[],movements:[],outputs:[],summary:{receivedKg:0,sortedKg:0,rejectedKg:0,pendingKg:0},pagination:{total:0,totalPages:1,page:1,hasNextPage:false}};
  if(u.pathname==='/waste-stock/items/material-qa')body={item:material};
  else if(u.pathname.startsWith('/waste-workspace/lots/'))body={lot:{id:'lot-qa',lotCode:'LOTE-QA',status:'ACTIVE',processingStage:'SORTED',unit:'KG',initialQuantity:10,availableQuantity:10,quantity:10,stockItem:material,_count:{movements:0}}};
  else if(u.pathname==='/mixed-bags/context')body={materials:[],collectors:[],teams:[]};
  else if(u.pathname==='/reports/context')body={data:context};
  else if(u.pathname.startsWith('/reports/')){
   const query={start:'2026-12-01',end:'2026-12-04',dateBasis:'collectedAt',stage:'COLLECTED',page:'1',pageSize:'20',sort:'date',direction:'desc',...Object.fromEntries(u.searchParams)};
   const row={id:'record-qa',name:'Registro de teste',status:'COMPLETED',date:'2026-12-04T12:00:00Z',origin:'Gerador',city:'Fortaleza',collector:'Equipe de teste',driver:'Motorista de teste',vehicle:'ABC1D23',route:'Rota de teste',materials:[{name:'Papelão',quantity:10,unit:'KG'},{name:'Plástico',quantity:5,unit:'KG'}],units:{KG:15},quantity:15,unit:'KG',count:1,routes:1,assignedRoutes:1,capacityKg:1000,maintenanceCost:0,maintenanceWithoutCost:0,expiringDocuments:0};
   body={data:{meta:{cooperative,query,total:1,page:1,pageSize:20,generatedAt:'2026-12-04T12:00:00Z',scope:'Dados fictícios de QA',warnings:[]},settings,summary:{records:1,executed:1,units:{KG:15},massKg:15,missingQuantity:0,missingCollector:0,missingVehicle:0,assets:1,points:1,maintenanceCost:0,expiringDocuments:0},previous:{period:{start:query.start,end:query.end},executed:0,massKg:0},flow:{destined:{KG:15},pendingCurrent:{},stock:{}},environmental:{co2Kg:null,coveredMassKg:0,totalMassKg:15,description:'Estimativa não configurada no teste'},series:[{date:query.start,units:{KG:15}}],materialTotals:[{name:'Papelão',unit:'KG',quantity:10},{name:'Plástico',unit:'KG',quantity:5}],points:[],rows:[row]}};
  }else if(u.pathname==='/environmental-impact')body={data:null};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[
 ['collected-waste','Resíduos Coletados','waste'],['waste-destinations','Movimentações','waste'],['mixed-bags','Triagem e bags','waste'],['waste-stock','Estoque e lotes','waste'],['sales','Vendas','waste'],['waste-type-list','Catálogo de materiais','waste'],['create-type','Cadastrar material','waste'],['edit-waste-type/material-qa','Editar material','waste'],['waste-stock/create','Adicionar Lote','waste'],['waste-stock/lots/lot-qa/edit','Detalhes e Edição do Lote','waste'],
 ['analytics-dashboard','Painel de Indicadores','reports'],['waste-collection-reports','Relatórios de Coletas','reports'],['waste-type-reports','Relatórios de Resíduos','reports'],['staff-reports','Relatórios de Equipe','reports'],['vehicle-reports','Relatórios de Veículos','reports'],['environmental-impact','Impacto ambiental','reports']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title,kind] of routes){
   await p.goto('http://127.0.0.1:5203/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(450);
   const nav=p.getByRole('navigation',{name:kind==='waste'?'Gestão de resíduos':'Relatórios da operação',exact:true});assert.equal(await nav.getByRole('link').count(),6);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katua-admin--material-reports').count(),1);
   if(route==='analytics-dashboard'){
    await p.getByRole('heading',{name:'Registros para conferência',exact:true}).waitFor();
    await p.getByRole('button',{name:'Aplicar filtros',exact:true}).click();await p.getByRole('heading',{name:'Registros para conferência',exact:true}).waitFor();
    await p.getByRole('heading',{name:'Materiais por unidade',exact:true}).waitFor();
    if(width===1440){for(const [label,ext,magic] of [['Exportar Excel','.xlsx','PK'],['Exportar PDF','.pdf','%PDF']]){
      const event=p.waitForEvent('download');await p.getByRole('button',{name:label,exact:true}).click();const download=await event;assert(download.suggestedFilename().endsWith(ext));const buffer=await readFile(await download.path());assert(buffer.length>1000);assert(buffer.subarray(0,magic.length).toString()===magic);console.log('PASS exportação real '+ext+' com dados de QA');
    }}
   }
   await p.evaluate(()=>scrollTo(0,0));
   if(['waste-stock','analytics-dashboard'].includes(route))await p.screenshot({path:'/tmp/katua-material-reports-'+route+'-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, conteúdo e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5203/analytics-dashboard');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5203/collector-list');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--material-reports').count(),0);console.log('PASS tema restrito aos módulos autorizados');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
