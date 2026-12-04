// Local-only continuation QA, launched by KatuApp's disposable intake runner.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
const require=createRequire(resolve(process.env.KATUA_VALIDATION_TOOLS,'package.json'));
const {chromium}=require('playwright');const chromiumBinary=require('@sparticuz/chromium');
const binary=chromiumBinary.default || chromiumBinary;
if(!process.env.PANEL_QA_TOKEN)throw Error('Requires disposable runner token');
const api='http://127.0.0.1:3351';
async function call(path,body){const r=await fetch(api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+process.env.PANEL_QA_TOKEN,'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});assert(r.ok,await r.clone().text());return r.json();}
const {collection:c}=await call('/material-intakes',{operationId:crypto.randomUUID(),kind:'PICKUP',performedByCooperative:true,origin:{name:'Origem em campo painel QA',address:'Rua QA, 12',description:'Bombona e descrição para conferência',team:'Equipe QA'},fieldMaterials:[{wasteTypeId:'oil'}]});
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','3419','--strictPort'],{cwd:resolve(import.meta.dirname,'..'),env:{...process.env,VITE_API_BASE_URL:api},stdio:['ignore','pipe','pipe']});
let browser;
try{
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('Vite startup timeout')),30000);vite.stdout.on('data',b=>{if(b.toString().includes('Local:')){clearTimeout(t);res();}});vite.once('exit',code=>{clearTimeout(t);rej(Error('Vite exited '+code));});});
 browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>a!=='--single-process'),headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1100}});
 await ctx.addInitScript(token=>{localStorage.setItem('auth_token',token);localStorage.setItem('auth_user',JSON.stringify({id:'a',role:'COOPERATIVE',displayName:'a'}));},process.env.PANEL_QA_TOKEN);
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.port==='3351'){if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});const response=await r.fetch();return r.fulfill({response,headers:{...response.headers(),'access-control-allow-origin':'*'}});}return ['localhost','127.0.0.1'].includes(u.hostname)?r.continue():r.abort();});
 const page=await ctx.newPage();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3419/material-intakes');
 await page.getByRole('checkbox',{name:'Somente coletas efetuadas pela cooperativa'}).check();
 const row=page.locator('tbody tr').filter({hasText:'Origem em campo painel QA'});
 await row.getByText('Quantidade a conferir',{exact:false}).waitFor();
 assert(!await row.getByText('Óleo: 0 L',{exact:true}).count());
 await row.getByRole('link',{name:'Continuar atendimento'}).click();
 const dialog=page.getByRole('dialog');await dialog.getByText('Coleta efetuada pela cooperativa · sem aprovação de ordem extra',{exact:true}).waitFor();
 await dialog.getByRole('checkbox',{name:'Conferi a chegada física do material.'}).check();
 await dialog.getByRole('button',{name:'Confirmar chegada à cooperativa',exact:true}).click();
 const input=dialog.getByRole('spinbutton',{name:'Quantidade recebida de Óleo'});await input.waitFor();assert.equal(await input.inputValue(),'');
 await input.fill('7.5');await dialog.getByRole('button',{name:'Salvar conferência de quantidade',exact:true}).click();
 await dialog.getByRole('button',{name:'Encaminhar Óleo',exact:true}).waitFor();
 const record=await call('/collections/'+c.id);assert.equal(record.collection.quantityReviewVersion,1);assert.equal(Number(record.collection.collectionMaterials[0].quantity),7.5);
 await page.goto('http://127.0.0.1:3419/collected-waste');
 await page.locator('#collected-origin').selectOption('COOPERATIVE');await page.getByRole('button',{name:'Aplicar filtros',exact:true}).click();
 await page.locator('tbody tr').filter({hasText:'Origem em campo painel QA'}).waitFor();
 await page.goto('http://127.0.0.1:3419/waste-list?coleta='+process.env.PANEL_QA_BAG_COLLECTION);
 await page.getByRole('link',{name:'Acompanhar triagem e lotes',exact:true}).click();
 assert(page.url().includes('/mixed-bags/'+process.env.PANEL_QA_BAG));
 await page.getByText('Bag em campo QA',{exact:false}).first().waitFor();
 await page.screenshot({path:'/tmp/katua-panel-cooperative-bag.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:3419/material-intakes');await page.getByRole('checkbox',{name:'Somente coletas efetuadas pela cooperativa'}).waitFor();
 await page.screenshot({path:'/tmp/katua-panel-cooperative-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('PASS Chromium + real API: panel cooperative filter, pending quantity, arrival, quantity review, residues filter, same-collection bag navigation, desktop/mobile without JS errors');
}finally{await browser?.close();vite.kill('SIGTERM');}
