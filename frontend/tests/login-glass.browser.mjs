/** Login UI regression with synthetic authentication responses only. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),m=req('@sparticuz/chromium'),binary=m.default||m;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5207','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3395'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000},locale:'pt-BR'}),p=await c.newPage();p.setDefaultTimeout(10000);
 const errors=[],calls=[];let accept=false,release,hold=false,quickFail=false;
 p.on('pageerror',e=>errors.push(e.message));
 const user={id:'qa-login',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.route('http://127.0.0.1:3395/**',async r=>{
  const path=new URL(r.request().url()).pathname;let status=503,body={error:'Consulta secundária indisponível no teste'};
  if(path.startsWith('/auth/')){
   if(path==='/auth/me'){status=200;body={user};}
   else {
    calls.push({path,body:r.request().postDataJSON()});
    if(hold)await new Promise(res=>release=res);
    if(path==='/auth/login-link'){status=quickFail?503:200;body=quickFail?{error:'Falha simulada ao solicitar link'}:{message:'Link de teste solicitado.'};}
    else {status=accept?200:400;body=accept?{token:'qa-local-only',user}:{error:'Credenciais de teste inválidas.',errors:{email:['Confira os dados informados.']}};}
   }
  } else if(path==='/settings/branding'){status=200;body={data:{}};}
  await r.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
 });
 const url='http://127.0.0.1:5207/login';
 for(const width of [1440,1024,768,390,320]){
  await p.setViewportSize({width,height:900});await p.goto(url);await p.getByRole('heading',{name:'Bem-vindo de volta!',exact:true}).waitFor();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await p.getByRole('button',{name:'Senha',exact:true}).getAttribute('aria-pressed'),'true');
  const secret=p.getByLabel('Senha *',{exact:true});await secret.fill('qa-example-password');assert.equal(await secret.getAttribute('type'),'password');await p.getByRole('button',{name:'Mostrar senha',exact:true}).click();assert.equal(await secret.getAttribute('type'),'text');await p.getByRole('button',{name:'Ocultar senha',exact:true}).click();assert.equal(await secret.getAttribute('type'),'password');
  const visual=p.getByRole('complementary',{name:'Conheça o painel Katuá'});assert.equal(await visual.isVisible(),width>=992);
  if(width>=992)assert(await p.getByText('Prévia ilustrativa · dados de exemplo',{exact:true}).isVisible());
  await p.getByRole('button',{name:'Acesso rápido',exact:true}).click();assert.equal(await p.locator('#password').count(),0);assert.equal(await p.locator('#email').getAttribute('type'),'email');await p.getByRole('button',{name:'Senha',exact:true}).click();
  await p.getByRole('button',{name:'Entrar',exact:true}).scrollIntoViewIfNeeded();assert(await p.getByRole('button',{name:'Entrar',exact:true}).isVisible());
  await p.evaluate(()=>scrollTo(0,0));if([1440,390].includes(width))await p.screenshot({path:`/tmp/login-glass-${width}.png`,fullPage:true});
 }
 await p.goto(url);const count=calls.length;await p.getByRole('button',{name:'Entrar',exact:true}).click();await p.getByText('Informe e-mail ou celular e senha.',{exact:true}).waitFor();assert.equal(calls.length,count);
 await p.locator('#email').fill('QA@EXAMPLE.TEST');await p.locator('#password').fill('qa-example-password');await p.getByRole('button',{name:'Entrar',exact:true}).click();await p.getByRole('alert').filter({hasText:'Confira os dados informados.'}).waitFor();assert.equal(await p.locator('#email').getAttribute('aria-invalid'),'true');assert.equal(calls.at(-1).body.identifier,'qa@example.test');
 await p.getByRole('button',{name:'Acesso rápido',exact:true}).click();await p.locator('#email').fill('bad-email');const before=calls.length;await p.getByRole('button',{name:'Enviar link',exact:true}).click();assert.equal(calls.length,before);
 await p.locator('#email').fill('qa@example.test');hold=true;await p.getByRole('button',{name:'Enviar link',exact:true}).click();await p.getByRole('button',{name:'Aguarde...',exact:true}).waitFor();assert(await p.getByRole('button',{name:'Acesso rápido',exact:true}).isDisabled());assert(await p.locator('#email').isDisabled());hold=false;release();await p.getByText('Link de teste solicitado.',{exact:true}).waitFor();assert.equal(calls.at(-1).path,'/auth/login-link');assert.equal(calls.at(-1).body.audience,'PANEL');assert(await p.getByRole('button',{name:'Enviar link',exact:true}).isEnabled());
 quickFail=true;await p.getByRole('button',{name:'Enviar link',exact:true}).click();await p.getByText('Falha simulada ao solicitar link',{exact:true}).waitFor();assert(await p.getByRole('button',{name:'Enviar link',exact:true}).isEnabled());quickFail=false;
 await p.getByRole('link',{name:'Esqueci minha senha',exact:true}).click();await p.waitForURL('**/forgot-password');await p.getByRole('heading',{name:'Esqueci minha senha',exact:true}).waitFor();assert.equal(await p.locator('.login-glass').count(),0);
 await p.goto(url);await p.locator('#email').fill('85999990000');await p.locator('#password').fill('qa-example-password');accept=true;await p.getByRole('button',{name:'Entrar',exact:true}).click();await p.waitForURL('http://127.0.0.1:5207/');assert.equal(calls.at(-1).body.identifier,'85999990000');assert.equal(await p.evaluate(()=>localStorage.getItem('auth_token')),'qa-local-only');
 await p.evaluate(()=>{localStorage.removeItem('auth_token');localStorage.removeItem('auth_user');});
 const beforeLink=calls.length;await p.goto(url+'#token=qa-single-use');await p.getByRole('button',{name:'Confirmar acesso',exact:true}).waitFor();assert.equal(await p.evaluate(()=>location.hash),'');assert.equal(calls.length,beforeLink);assert.equal(await p.locator('#email').count(),0);await p.getByRole('button',{name:'Confirmar acesso',exact:true}).click();await p.waitForURL('http://127.0.0.1:5207/');assert.equal(calls.at(-1).path,'/auth/login-link/consume');assert.equal(calls.at(-1).body.token,'qa-single-use');
 await p.evaluate(()=>{localStorage.clear();sessionStorage.setItem('katua:session-expired','1');});await p.goto(url);await p.getByRole('status').filter({hasText:'Sua sessão expirou.'}).waitFor();assert.deepEqual(errors,[]);
 console.log('PASS: 5 responsive widths, visible/masked password, method switching, validation and error feedback, pending controls, quick link success/failure, recovery link, email normalization, phone login, explicit link consumption and session-expiry message. Synthetic API; no real email sent.');
} finally {await browser?.close();vite.kill('SIGTERM');}
