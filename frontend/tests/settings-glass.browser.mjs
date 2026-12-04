/** Settings visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5204','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3392'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3392/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const context={version:1,company:{id:'coop-qa',name:'Cooperativa de teste',legalName:'Cooperativa QA',registrationNumber:'',email:'institucional@example.test',phone:'85999990000',responsibleName:'Responsável QA',responsiblePosition:'Gestão',website:'',logo:'',zipCode:'',street:'',number:'',neighborhood:'',city:'Fortaleza',state:'CE',address:'Endereço de teste',latitude:null,longitude:null},account:{id:'qa-settings',name:'Conta de teste',email:'conta@example.test'},smtp:{enabled:true,host:'smtp.example.test',port:587,security:'STARTTLS',username:'conta@example.test',fromName:'Cooperativa QA',fromAddress:'cooperativa@example.test',replyTo:'',hasPassword:false},preferences:{workingDays:[1,2,3,4,5],openAt:'08:00',closeAt:'17:00',documentAdvanceDays:30,collectionOverdueHours:24,pendingWasteDays:7,emailEnabled:false,frequency:'DAILY',digestHour:8,recipients:[],categories:[]},centralEmailReady:false,encryptionReady:true,updatedAt:'2026-12-04T12:00:00Z'};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  if(u.pathname==='/settings/context')body={data:context};
  else if(u.pathname==='/settings/alerts')body={data:{rows:[{id:'alert-qa',category:'PEV',priority:'CRITICAL',status:'OPEN',title:'Pendência de teste',message:'Registro fictício para verificar a apresentação',createdAt:'2026-12-04T12:00:00Z',link:'/bin-list',assignee:''}],total:1}};
  else if(u.pathname==='/settings/history')body={data:{rows:[{id:'event-qa',actorName:'Responsável QA',section:'COMPANY',fields:['phone'],createdAt:'2026-12-04T12:00:00Z'}],total:1}};
  else if(u.pathname==='/settings/mail-history')body={data:[]};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[['settings','Dados da cooperativa'],['account-security','Minha conta e segurança'],['smtp-config','E-mails e SMTP'],['system-alerts','Central de Pendências'],['operational-preferences','Preferências operacionais'],['settings-history','Histórico de alterações']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title] of routes){
   await p.goto('http://127.0.0.1:5204/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(500);
   const nav=p.getByRole('navigation',{name:'Configurações do sistema',exact:true});assert.equal(await nav.getByRole('link').count(),6);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katua-admin--settings').count(),1);
   if(route==='settings'){await p.getByLabel(/Nome de exibição/).fill('Cooperativa em teste');assert.equal(await p.getByLabel(/Nome de exibição/).inputValue(),'Cooperativa em teste');await p.getByRole('heading',{name:'Identificação e contato',exact:true}).waitFor();}
   if(route==='account-security')assert(await p.getByRole('button',{name:'Enviar código ao meu e-mail',exact:true}).isDisabled());
   if(route==='smtp-config'){
    await p.getByLabel('Porta',{exact:true}).selectOption('465');assert.equal(await p.getByLabel('Porta',{exact:true}).inputValue(),'465');
    const secret=p.getByLabel('Credencial SMTP',{exact:true});assert.equal(await secret.getAttribute('type'),'password');await secret.fill('credencial-ficticia-de-qa');assert.equal(await secret.inputValue(),'credencial-ficticia-de-qa');
   }
   if(route==='system-alerts'){await p.getByLabel('Buscar pendência',{exact:true}).fill('Ausente');await p.getByText('Nenhuma pendência encontrada para estes filtros.',{exact:true}).waitFor();await p.getByLabel('Buscar pendência',{exact:true}).fill('');await p.getByRole('heading',{name:'Pendência de teste',exact:true}).waitFor();assert.equal(await p.getByRole('link',{name:'Ver pendência',exact:true}).getAttribute('href'),'/bin-list');}
   if(route==='operational-preferences'){await p.getByLabel('Receber avisos por e-mail',{exact:true}).check();await p.getByLabel('Abertura',{exact:true}).fill('09:00');assert.equal(await p.getByLabel('Abertura',{exact:true}).inputValue(),'09:00');}
   if(route==='settings-history')assert(await p.getByRole('button',{name:'Próxima',exact:true}).isDisabled());
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>scrollTo(0,0));
   if(['settings','system-alerts'].includes(route))await p.screenshot({path:'/tmp/katua-settings-'+route+'-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, controles e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5204/settings');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();fail=false;await p.getByRole('button',{name:'Tentar novamente',exact:true}).click();await p.getByRole('heading',{name:'Identificação e contato',exact:true}).waitFor();console.log('PASS falha de API e recuperação explícita');
 await p.goto('http://127.0.0.1:5204/collector-list');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--settings').count(),0);console.log('PASS tema restrito às configurações');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript, envio de e-mail ou alteração de senha/configuração');
}finally{await browser?.close();vite.kill();}
