/** Isolated navigation QA. Mock API only; never accesses production. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),binaryModule=req('@sparticuz/chromium');
const binary=binaryModule.default||binaryModule;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5196','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3399'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(10000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const user={id:'qa-sidebar',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 await c.route('http://127.0.0.1:3399/**',r=>r.fulfill({status:r.request().url().endsWith('/auth/me')?200:503,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(r.request().url().endsWith('/auth/me')?{user}:{error:'API fictícia indisponível para esta verificação visual'})}));
 await p.goto('http://127.0.0.1:5196/');const sidebar=p.locator('#katua-sidebar');await sidebar.waitFor();
 assert.equal(await sidebar.evaluate(e=>getComputedStyle(e).borderRadius),'22px');
 assert.equal(Math.round((await sidebar.boundingBox()).x),12);
 const stock=sidebar.getByRole('link',{name:'Gestão de Resíduos',exact:true});await stock.click();
 await sidebar.locator('#waste-management-menu.show').waitFor().catch(async()=>{assert.equal(await stock.getAttribute('aria-expanded'),'true');});
 const inventory=sidebar.getByRole('link',{name:'Estoque e Lotes',exact:true});await inventory.click();await p.waitForURL('**/waste-stock');assert(await inventory.isVisible());
 await sidebar.locator('a[href="/waste-stock"][aria-current="page"]').waitFor();
 await p.screenshot({path:'/tmp/katua-sidebar-desktop.png'});
 await sidebar.getByRole('button',{name:'Buscar no menu',exact:true}).click();await p.locator('#staticBackdrop.show').waitFor();await p.locator('#staticBackdrop').getByRole('button',{name:'Close',exact:true}).click();await p.locator('#staticBackdrop.show').waitFor({state:'hidden'});
 await p.getByRole('button',{name:'Abrir ou recolher menu lateral'}).click();await p.waitForTimeout(300);assert.equal(await sidebar.evaluate(e=>getComputedStyle(e).visibility),'hidden');
 await p.getByRole('button',{name:'Abrir ou recolher menu lateral'}).click();
 console.log('PASS desktop: menu flutuante, submenu, destino, busca e recolhimento');
 for(const width of [390,768,1280]) {
  await p.setViewportSize({width,height:900});await p.waitForTimeout(350);
  assert.equal(await sidebar.evaluate(e=>getComputedStyle(e).visibility),'hidden');
  await p.getByRole('button',{name:'Abrir ou recolher menu lateral'}).click();await p.waitForTimeout(350);
  await p.waitForFunction(()=>{const r=document.querySelector('#katua-sidebar').getBoundingClientRect();return r.x>=0&&r.right<=innerWidth;});const box=await sidebar.boundingBox();assert(box.x>=0&&box.x+box.width<=width);
  assert.equal(await p.evaluate(()=>document.body.style.overflow),'hidden');
  if(width===390)await p.screenshot({path:'/tmp/katua-sidebar-mobile.png'});
  assert(await sidebar.getByRole('link',{name:'Painel Geral',exact:true}).isVisible());
  await p.keyboard.press('Escape');await p.waitForTimeout(350);assert.equal(await sidebar.evaluate(e=>getComputedStyle(e).visibility),'hidden');
  await p.getByRole('button',{name:'Abrir ou recolher menu lateral'}).click();await sidebar.getByRole('link',{name:'Painel Geral',exact:true}).click();await p.waitForURL('http://127.0.0.1:5196/');await p.waitForTimeout(350);assert.equal(await sidebar.evaluate(e=>getComputedStyle(e).visibility),'hidden');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log('PASS '+width+'px: abertura, Escape, navegação e ausência de transbordamento');
  if(width===390)await p.goto('http://127.0.0.1:5196/waste-stock');
 }
 assert.deepEqual(errors,[]);console.log('PASS sem erros JavaScript');
}finally{await browser?.close();vite.kill();}
