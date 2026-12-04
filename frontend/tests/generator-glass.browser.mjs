/** Generator visual/navigation regression. Mock API; no VPS reads or writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),module=req('@sparticuz/chromium'),binary=module.default||module;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5199','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3396'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],writes=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
 const user={id:'qa-collection-visual',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 let fail=false;
 await c.route('http://127.0.0.1:3396/**',async r=>{
  const u=new URL(r.request().url());
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  const empty={data:[],items:[],orders:[],documents:[],collections:[],schedules:[],routes:[],drivers:[],collectors:[],vehicles:[],generators:[],total:0,hasMore:false,pagination:{total:0,totalPages:1,page:1},stats:{incidents:0,active:0,awaitingReceipt:0,units:[]},counts:{},summary:{}};
  const generator={id:'generator-qa',name:'Gerador QA',type:'SMALL',companyName:'',email:'pessoal@example.test',recoveryEmail:'recuperacao@example.test',phone:'85999990000',neighborhood:'Centro',city:'Fortaleza',state:'CE',status:'ACTIVE',accessStatus:'ACTIVE',accessReleased:true,createdAt:'2026-12-04T10:00:00Z'};
  let body=u.pathname==='/auth/me'?{user}:u.pathname==='/settings/branding'?{data:{}}:empty;
  if(u.pathname==='/generators')body={generators:[generator]};
  else if(u.pathname==='/generators/generator-qa')body={generator};
  else if(u.pathname==='/owner-documents')body={documents:[]};
  await r.fulfill({status:fail&&u.pathname!='/auth/me'?503:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fail&&u.pathname!='/auth/me'?{error:'Falha simulada de conexão'}:body)});
 });
 const routes=[['generator-list','Gestão de Geradores'],['create-generator','Novo Gerador'],['edit-generator/generator-qa','Editar Gerador'],['generator-documents','Documentos · Geradores'],['generator-history','Histórico de coletas · Geradores'],['quick-registration/generator','Cadastro rápido de gerador']];
 for(const width of [1440,390]) {
  await p.setViewportSize({width,height:1000});
  for(const [route,title] of routes){
   await p.goto('http://127.0.0.1:5199/'+route);
   await p.getByRole('heading',{name:title,exact:true}).waitFor();await p.waitForTimeout(500);
   const nav=p.getByRole('navigation',{name:'Gestão de geradores',exact:true});assert.equal(await nav.getByRole('link').count(),4);assert.equal(await nav.locator('[aria-current=page]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katua-admin--generators').count(),1);
   if(route==='generator-list'){
    await p.locator('#generator-search').fill('Teste de filtro');await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();assert.equal(await p.locator('#generator-search').inputValue(),'');
    await p.getByLabel('Mostrar somente cadastros a completar',{exact:true}).check();await p.getByLabel('Mostrar somente cadastros a completar',{exact:true}).uncheck();
   }
   if(route==='create-generator'||route.startsWith('edit-generator')){
    await p.locator('input[name=name]').fill('Gerador de teste');
    await p.locator('input[name=email]').fill('pessoal@example.test');await p.locator('#registration-recovery-email').fill('recuperacao@example.test');
    assert.equal(await p.locator('input[name=email]').inputValue(),'pessoal@example.test');assert.equal(await p.locator('#registration-recovery-email').inputValue(),'recuperacao@example.test');
   }
   if(route==='generator-documents'){
    await p.locator('#document-owner').selectOption('generator-qa');await p.getByRole('button',{name:/Anexar documento/}).waitFor();
   }
   if(route==='quick-registration/generator'){await p.locator('#quick-name').fill('Cadastro em campo');await p.locator('#registration-recovery-email').fill('cooperativa@example.test');}
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>scrollTo(0,0));
   if(route==='generator-list')await p.screenshot({path:'/tmp/katua-generator-glass-'+width+'.png'});
   console.log('PASS '+width+'px '+route+': navegação, formulário/filtros e limites da tela');
  }
 }
 fail=true;await p.goto('http://127.0.0.1:5199/generator-documents');await p.getByText('Falha simulada de conexão',{exact:true}).first().waitFor();console.log('PASS falha de API apresentada sem ocultar navegação');
 await p.goto('http://127.0.0.1:5199/quick-registration/collector');await p.waitForTimeout(400);assert.equal(await p.locator('.katua-admin--generators').count(),0);console.log('PASS tema restrito aos geradores');
 assert.deepEqual(errors,[]);assert.equal(writes.filter(x=>!x.includes('/usage')).length,0);console.log('PASS sem erros JavaScript e sem gravação operacional');
}finally{await browser?.close();vite.kill();}
