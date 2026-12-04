/** Isolated UI regression. All API responses are synthetic; no production writes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const req=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=req('playwright'),m=req('@sparticuz/chromium'),binary=m.default||m;
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5205','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:3393'},stdio:['ignore','pipe','pipe']});
let browser;
try {
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',()=>rej(Error('Vite exited')));});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const c=await browser.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();p.setDefaultTimeout(12000);
 const errors=[],queries=[],writes=[];let fail=false,empty=false;
 p.on('pageerror',e=>errors.push(e.message));
 const user={id:'qa-analytics',role:'COOPERATIVE',displayName:'Cooperativa de teste'};
 await c.addInitScript(user=>{localStorage.setItem('auth_token','qa-local-only');localStorage.setItem('auth_user',JSON.stringify(user));},user);
 await c.route('http://127.0.0.1:3393/**',async r=>{
  const u=new URL(r.request().url());let status=200,body={data:[],items:[],total:0};
  if(!['GET','OPTIONS'].includes(r.request().method()))writes.push(u.pathname);
  if(u.pathname==='/auth/me')body={user};
  else if(u.pathname==='/settings/branding')body={data:{}};
  else if(u.pathname==='/analytics/access/unlock'){
   const valid=r.request().postDataJSON().password==='qa-key';status=valid?200:403;body=valid?{data:{token:'qa-grant',expiresAt:new Date(Date.now()+1800000).toISOString()}}:{error:'Senha de liberação incorreta.',code:'ANALYTICS_BAD_PASSWORD'};
  } else if(u.pathname==='/analytics/monitoring'){body={data:{scope:'COOPERATIVE',summary:{cooperatives:1,enabled:1,measured:0,seconds:0},meta:{generatedAt:'2026-12-04T12:00:00Z'},items:[],pagination:{total:0,page:1,pageSize:20,totalPages:1}}};
  } else if(u.pathname.startsWith('/analytics/participation/')){
   queries.push(u);assert.equal(r.request().headers()['x-analytics-access'],'qa-grant');
   if(u.pathname.endsWith('/context'))body={data:{locations:[]}};
   else if(u.pathname.endsWith('/overview')){
    status=fail?503:200;
    body=fail?{error:'Falha simulada na consulta'}:{data:{meta:{start:'2026-11-01',end:'2026-11-30',generatedAt:'2026-12-04T12:00:00Z'},summary:{active:3,first_registered:2,returning:1,repeated:1,participations:7,open_requests:0},series:empty?[]:[{date:'2026-11-02',operations:2,participants:1},{date:'2026-11-09',operations:5,participants:3}],neighborhoods:[],coverage:[],coverageTotals:{received:7,identified:7},participants:{items:[],page:1,total:0},quality:{}}};
   } else {status=503;body={error:'Consulta secundária indisponível no teste'};}
  }
  await r.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
 });
 const url='http://127.0.0.1:5205/analytics/participation';
 const unlock=async()=>{await p.getByLabel('Senha de liberação',{exact:true}).fill('qa-key');await p.getByRole('button',{name:'Liberar acesso',exact:true}).click();await p.getByRole('heading',{name:'Participação e atendimento',exact:true}).waitFor();};
 for(const width of [1440,390]){
  await p.setViewportSize({width,height:1000});await p.goto(url);await p.getByRole('heading',{name:'Analytics — acesso restrito',exact:true}).waitFor();
  assert.equal(await p.getByLabel('Senha de liberação',{exact:true}).getAttribute('type'),'password');
  assert(await p.getByRole('button',{name:'Liberar acesso',exact:true}).isDisabled());
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.screenshot({path:`/tmp/analytics-gate-${width}.png`,fullPage:true});
  const count=queries.length;await p.getByLabel('Senha de liberação',{exact:true}).fill('wrong');await p.getByRole('button',{name:'Liberar acesso',exact:true}).click();await p.getByRole('alert').filter({hasText:'Senha de liberação incorreta'}).waitFor();assert.equal(queries.length,count);
  await unlock();await p.getByRole('heading',{name:'Evolução da participação',exact:true}).waitFor();
  assert.equal(await p.locator('.pa-trends .recharts-wrapper').count(),2);
  await p.getByRole('button',{name:'Mapa de calor',exact:true}).click();assert.equal(await p.locator('.pa-trends').count(),0);assert.equal(await p.getByRole('button',{name:'Mapa de calor',exact:true}).getAttribute('aria-pressed'),'true');
  await p.getByText('Consultar valores do gráfico',{exact:true}).click();assert(await p.getByText('02/11/2026: 2 participações / 1 participantes',{exact:true}).isVisible());
  await p.getByRole('button',{name:'Linhas',exact:true}).click();assert.equal(await p.locator('.pa-trends .recharts-wrapper').count(),2);
  assert.equal(await p.getByRole('navigation',{name:'Abas do Analytics'}).getByRole('link').count(),6);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.screenshot({path:`/tmp/analytics-overview-${width}.png`,fullPage:true});
  await p.getByRole('button',{name:'Bloquear Analytics',exact:true}).click();await p.getByRole('heading',{name:'Analytics — acesso restrito',exact:true}).waitFor();
 }
 await unlock();await p.reload();await p.getByRole('heading',{name:'Analytics — acesso restrito',exact:true}).waitFor();
 fail=true;await unlock();await p.getByRole('alert').filter({hasText:'Falha simulada na consulta'}).waitFor();
 fail=false;await p.getByRole('button',{name:'Tentar novamente',exact:true}).click();await p.getByRole('heading',{name:'Evolução da participação',exact:true}).waitFor();
 await p.getByRole('button',{name:'Bloquear Analytics',exact:true}).click();empty=true;await unlock();await p.getByText('Nenhum recebimento identificado neste período e nestes filtros.',{exact:true}).waitFor();assert.equal(await p.locator('.pa-trends').count(),0);
 await p.getByRole('link',{name:'Geradores',exact:true}).click();await p.waitForURL(/tab=generators/);await p.locator('.pa-tabs a[aria-current=page]').filter({hasText:'Geradores'}).waitFor();
 await p.getByRole('link',{name:'Uso e adesão',exact:true}).click();await p.getByRole('heading',{name:'Uso e adesão',exact:true}).waitFor();await p.getByRole('region',{name:'Tabela de acompanhamento com rolagem horizontal'}).waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.getByRole('link',{name:'← Voltar ao Analytics',exact:true}).click();await p.getByRole('heading',{name:'Participação e atendimento',exact:true}).waitFor();
 await p.goto('http://127.0.0.1:5205/settings');assert.equal(await p.locator('.katua-admin--analytics').count(),0);
 assert.deepEqual(errors,[]);assert(writes.every(path=>path.startsWith('/analytics/')||path==='/usage'));
 console.log('PASS: gate validation, no protected reads before unlock, line/heat toggle and exact values, desktop/mobile overflow, lock/refresh, failure/retry, empty series, tabs and theme isolation. Synthetic API only.');
} finally {await browser?.close();vite.kill('SIGTERM');}
