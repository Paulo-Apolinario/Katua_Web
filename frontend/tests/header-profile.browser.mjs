/** Local profile-menu regression with mocked API; no production access. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),m=req('@sparticuz/chromium'),binary=m.default||m;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5206','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3394'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(10000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const user={id:'qa-profile',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 await c.route('http://127.0.0.1:3394/**',async r=>{
  const path=new URL(r.request().url()).pathname;
  const body=path==='/auth/me'?{user}:path==='/settings/branding'?{data:{}}:{error:'Dados indisponíveis no teste visual'};
  await r.fulfill({status:['/auth/me','/settings/branding'].includes(path)?200:503,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
 });
 const menu=p.locator('.header-profile-menu'),toggle=p.getByRole('button',{name:'Abrir menu do perfil',exact:true});
 for(const width of [1440,1024,390]){
  await p.setViewportSize({width,height:1000});
  for(const path of ['/','/analytics/participation','/generator-list']){
   await p.goto('http://127.0.0.1:5206'+path);await toggle.waitFor();await toggle.click();await menu.waitFor({state:'visible'});
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   for(const label of ['Configuração de perfil','Configuração','Sair']){
    const item=menu.getByRole(label==='Sair'?'button':'link',{name:label,exact:true});
    assert(await item.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.x>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&el.contains(hit);}),`${width} ${path} ${label} must be fully visible above page content`);
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(path==='/')await p.screenshot({path:`/tmp/profile-menu-${width}.png`});
   await p.keyboard.press('Escape');await menu.waitFor({state:'hidden'});assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(el=>el===document.activeElement));
   await toggle.click();await p.locator('main').click({position:{x:15,y:25}});await menu.waitFor({state:'hidden'});
   await toggle.focus();await p.keyboard.press('Enter');await menu.waitFor({state:'visible'});await p.keyboard.press('ArrowDown');assert(await menu.getByRole('link',{name:'Configuração de perfil',exact:true}).evaluate(el=>el===document.activeElement));
   await p.keyboard.press('Escape');
  }
 }
 await toggle.click();await menu.getByRole('link',{name:'Configuração',exact:true}).click();await p.waitForURL('**/settings');await menu.waitFor({state:'hidden'});
 await toggle.click();await menu.getByRole('link',{name:'Configuração de perfil',exact:true}).click();await p.waitForURL('**/profile-setup');
 await toggle.click();await menu.getByRole('button',{name:'Sair',exact:true}).click();await p.waitForURL('**/login');assert.equal(await p.evaluate(()=>localStorage.getItem('auth_token')),null);
 assert.deepEqual(errors,[]);
 console.log('PASS: 3 routes at 1440/1024/390, all menu items hit-tested above content and inside viewport, keyboard, Escape/focus, outside click, profile/settings navigation and logout. Mock API only.');
} finally {await browser?.close();vite.kill('SIGTERM');}
