/** Staff visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5202','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3394'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false,trackingState='LIVE';
 await c.route('http://127.0.0.1:3394/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const driver={id:'driver-qa',name:'Motorista QA',email:'motorista@example.test',phone:'85999990000',status:'AVAILABLE'};
  const collector={id:'collector-qa',name:'Catador QA',email:'pessoal@example.test',recoveryEmail:'recuperacao@example.test',phone:'85999990000',status:'AVAILABLE',documents:[],createdAt:'2026-12-04T10:00:00Z'};
  const second={...collector,id:'collector-qa-2',name:'Catador QA 2'};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  if(u.pathname==='/drivers')body={drivers:[driver]};
  else if(u.pathname==='/drivers/driver-qa')body={driver};
  else if(u.pathname==='/collectors')body={collectors:[collector,second]};
  else if(u.pathname==='/collectors/collector-qa')body={collector};
  else if(u.pathname==='/collector-teams')body={teams:[]};
  else if(u.pathname==='/owner-documents')body={documents:[]};
  else if(u.pathname.startsWith('/driver-tracking/drivers/'))body={driver,state:trackingState,position:trackingState==='WAITING'?null:{latitude:-3.73,longitude:-38.52,accuracy:15,capturedAt:'2026-12-04T12:00:00Z'}};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[
 ['staff-list','Lista de Motoristas','drivers'],['create-staff','Criar Motorista','drivers'],['edit-staff/driver-qa','Editar Motorista','drivers'],['driver-documents','Documentos · Motoristas','drivers'],['driver-history','Histórico de coletas · Motoristas','drivers'],['driver-tracking','Acompanhar coletas','drivers'],
 ['collector-list','Catadores','collectors'],['create-collector','Adicionar Catador','collectors'],['edit-collector/collector-qa','Editar Catador','collectors'],['collector-teams','Equipes de catadores','collectors'],['collector-documents','Documentos · Catadores','collectors'],['collector-profile?id=collector-qa','Documentos dos Catadores','collectors'],['collector-history','Histórico de coletas · Catadores','collectors'],['quick-registration/collector','Cadastro rápido de catador','collectors']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title,kind] of routes){
   await p.goto('http://127.0.0.1:5202/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(400);
   const nav=p.getByRole('navigation',{name:kind==='drivers'?'Gestão de motoristas':'Gestão de catadores',exact:true});assert.equal(await nav.getByRole('link').count(),4);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katua-admin--staff').count(),1);
   if(route==='create-staff'||route.startsWith('edit-staff')){await p.locator('input[name=name]').fill('Motorista em teste');assert.equal(await p.locator('input[name=name]').inputValue(),'Motorista em teste');}
   if(route==='create-collector'||route.startsWith('edit-collector')){
    await p.locator('input[name=name]').fill('Catador em teste');await p.locator('input[name=email]').fill('pessoal@example.test');await p.locator('#registration-recovery-email').fill('recuperacao@example.test');
    assert.equal(await p.locator('input[name=email]').inputValue(),'pessoal@example.test');
   }
   if(route==='collector-teams'){
    await p.getByRole('button',{name:'Nova equipe',exact:true}).click();const modal=p.getByRole('dialog',{name:'Nova equipe',exact:true});
    await modal.getByLabel('Nome da equipe',{exact:true}).fill('Equipe QA');const save=modal.getByRole('button',{name:'Salvar equipe',exact:true});assert(await save.isDisabled());
    await modal.getByLabel('Catador QA',{exact:true}).check();assert(await save.isDisabled());await modal.getByLabel('Catador QA 2',{exact:true}).check();assert(await save.isEnabled());
    await p.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
   }
   if(route==='driver-tracking'){
    trackingState='LIVE';await p.getByLabel('Selecionar motorista para acompanhar',{exact:true}).selectOption('driver-qa');await p.getByText('Localização atualizada',{exact:true}).waitFor();
    trackingState='STALE';await p.getByRole('button',{name:'Atualizar localização',exact:true}).click();await p.getByText('Última posição · sem atualização recente',{exact:true}).waitFor();
    trackingState='WAITING';await p.getByRole('button',{name:'Atualizar localização',exact:true}).click();await p.getByText('Aguardando posição do GPS',{exact:true}).waitFor();
   }
   if(route==='quick-registration/collector'){await p.locator('#quick-name').fill('Catador em campo');await p.locator('#registration-recovery-email').fill('cooperativa@example.test');}
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>scrollTo(0,0));
   if(['staff-list','collector-list','driver-tracking'].includes(route))await p.screenshot({path:'/tmp/katua-staff-'+route+'-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, controles e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5202/driver-documents');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5202/vehicle-list');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--staff').count(),0);console.log('PASS tema restrito aos módulos autorizados');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
