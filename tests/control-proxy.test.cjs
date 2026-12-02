const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../pages/api/staff/control/[...path].js'),'utf8').replace(/^import .*;\r?\n/gm,'').replace('export const config','const config').replace('export default async function handler','async function handler')+'\nmodule.exports=handler;';
async function forward(query,{method='GET',body,origin=true,expected=200}={}){
 let target;const module={exports:{}};
 vm.runInNewContext(source,{module,URLSearchParams,AbortSignal,adminBackend:()=> 'https://backend.test',sameOrigin:()=>origin,sessionHeaders:()=>({Authorization:'Bearer fixture'}),sessionCookie:()=>{},fetch:async(url,options)=>{target=new URL(url);target.options=options;return {status:200,json:async()=>({items:[],total:0})};}});
 const res={setHeader(){},status(code){this.code=code;return this;},json(data){this.data=data;}};
 await module.exports({method,body,query:{path:['first-choice'],...query}},res);assert.equal(res.code,expected);return target;
}
test('first choice proxy forwards every report filter, including storefront',async()=>{
 const filters={intent:'storefront',category:'Packaged food',accountType:'business',businessMode:'physical',businessFocus:'physical_products',search:'name@example.com',from:'2026-11-01',to:'2026-11-14',sort:'oldest',page:'2'};
 const url=await forward(filters);assert.equal(url.pathname,'/api/control/first-choice');
 for(const [key,value] of Object.entries(filters))assert.equal(url.searchParams.get(key),value,key);
});
test('all creation choices survive the proxy; unapproved and array parameters do not',async()=>{
 for(const intent of ['storefront','landing_page','redirect_link','not_sure','unrecorded',''])assert.equal((await forward({intent})).searchParams.get('intent'),intent);
 const url=await forward({intent:['storefront','landing_page'],unknown:'value'});assert.equal(url.searchParams.has('intent'),false);assert.equal(url.searchParams.has('unknown'),false);
});

test('subscriber report view and date/plan filters reach the analytics endpoint',async()=>{
 const url=await forward({path:['subscriber-analytics'],view:'retention',plan:'pro_yearly',from:'2026-01-01',to:'2026-11-16'});
 assert.equal(url.pathname,'/api/control/subscriber-analytics');assert.equal(url.searchParams.get('view'),'retention');assert.equal(url.searchParams.get('plan'),'pro_yearly');assert.equal(url.searchParams.get('from'),'2026-01-01');
});

test('CRM proxy forwards combined filters and pagination',async()=>{
const filters={assignedStaff:'123456789012345678901234',followup:'overdue',whatsapp:'received',registration:'registered',storeStatus:'published',source:'TikTok Instant Form',campaign:'Storefront launch',temperature:'Hot',category:'Beauty',status:'Contacted',plan:'pro',limit:'100',page:'2'};
const url=await forward({path:['crm'],...filters});assert.equal(url.pathname,'/api/control/crm');for(const [key,value]of Object.entries(filters))assert.equal(url.searchParams.get(key),value,key);
});

test('CRM progress stage zero, other stages and review filter reach the backend',async()=>{
 for(const stage of ['0','1','2','3','4','5','review']){const url=await forward({path:['crm'],stage,source:'Manual Entry',plan:'free'});assert.equal(url.searchParams.get('stage'),stage);assert.equal(url.searchParams.get('source'),'Manual Entry');assert.equal(url.searchParams.get('plan'),'free');}
});

test('quick reply deletion forwards its revision and preserves origin checks',async()=>{
 const query={path:['quick-replies','123456789012345678901234']},body={updatedAt:'2026-12-02T10:00:00Z'};
 const url=await forward(query,{method:'DELETE',body});assert.equal(url.pathname,'/api/control/quick-replies/123456789012345678901234');assert.equal(url.options.method,'DELETE');assert.deepEqual(JSON.parse(url.options.body),body);
 assert.equal(await forward(query,{method:'DELETE',body,origin:false,expected:403}),undefined);
 assert.equal(await forward({path:['records','users']},{method:'DELETE',expected:405}),undefined);
});
test('notification follow-up load and save reach the restricted storefront route',async()=>{
 for(const action of ['load','save']){const body={action,revision:7,channel:'WhatsApp',note:'Follow up',due:'2026-12-05T10:00:00Z'};const url=await forward({path:['storefront-calls','123456789012345678901234','followup']},{method:'POST',body});assert.equal(url.pathname,'/api/control/storefront-calls/123456789012345678901234/followup');assert.deepEqual(JSON.parse(url.options.body),body);}
});
test('storefront listing count filters survive proxy forwarding',async()=>{
 const url=await forward({path:['records','stores'],minProducts:'2',maxProducts:'10'});assert.equal(url.searchParams.get('minProducts'),'2');assert.equal(url.searchParams.get('maxProducts'),'10');
});
