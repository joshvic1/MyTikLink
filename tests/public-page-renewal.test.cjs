const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),vm=require('node:vm'),path=require('node:path');
async function ssr(status,data,versioned=false){
 const headers={},requests=[];
 const context=vm.createContext({process:{env:{NEXT_PUBLIC_API_URL:'https://api.example.test/api',NODE_ENV:'production'}},AbortSignal,fetch:async url=>{requests.push(url);return {status,ok:status===200,json:async()=>data}}});
 const module=new vm.SourceTextModule(await fs.readFile(path.join(__dirname,'../V1.1/lib/publicPageSSR.js'),'utf8'),{context});
 await module.link(async name=>{
  const exports=name.includes('publicCache')?{cachePublicResponse:()=>{headers['Cache-Control']='public-cache'}}:name.includes('publicUrls')?{domainOrigin:()=>null}:{resolveStorefront:async()=>null};
  return new vm.SyntheticModule(Object.keys(exports),function(){for(const [key,value]of Object.entries(exports))this.setExport(key,value)},{context});
 });await module.evaluate();
 const value=await module.namespace.loadPublicLandingPage({params:{slug:'owner-page'},req:{headers:{'x-domain-host':'example.com','x-domain-path':'/offer'}},res:{setHeader:(key,value)=>headers[key]=value}},versioned);
 return {value,headers,requests};
}
for(const versioned of [false,true])test(`${versioned?'V1.1':'legacy'} subscription expiry retains owner page slug with private caching`,async()=>{
 const {value,headers,requests}=await ssr(403,{code:'PAGE_SUBSCRIPTION_REQUIRED'},versioned);
 assert.equal(value.props.initialRenewal,true);assert.equal(value.props.slug,'owner-page');assert.equal(value.redirect,undefined);
 assert.equal(headers['Cache-Control'],'private, no-store');assert.match(requests[0],versioned?/v1-1\/pages\/public\/owner-page/:/api\/pages\/public\/owner-page/);
});
test('paused pages and unrelated forbidden responses never offer guest renewal',async()=>{
 const paused=await ssr(404,{code:'PAGE_INACTIVE',pageId:'paused'});assert.equal(paused.value.props.initialInactive,'paused');assert.equal(paused.value.props.initialRenewal,undefined);
 const blocked=await ssr(403,{});assert.equal(blocked.value.props,undefined);assert.equal(blocked.value.redirect.destination,'/expired');
 const missing=await ssr(404,{});assert.equal(missing.value.notFound,true);
});
test('active landing pages retain public caching and their original contents',async()=>{
 const {value,headers}=await ssr(200,{slug:'owner-page',title:'Published page'});assert.equal(value.props.initialPage.title,'Published page');assert.equal(headers['Cache-Control'],'public-cache');assert.equal(value.props.initialRenewal,undefined);
});
