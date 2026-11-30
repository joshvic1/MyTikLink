const config=JSON.parse(document.getElementById('redirect-config').textContent),root=document.getElementById('redirect-root');
let timer,opened=false,left=false,tracked=false;
const track=()=>{if(!tracked){tracked=true;window.ttq?.track('CompleteRegistration');}};
const open=(data,browser=false)=>{clearTimeout(timer);opened=true;track();location.assign(browser?data.fallback:data.deepLink);};
const hide=()=>{if(document.visibilityState==='hidden'){left=true;clearTimeout(timer);}};document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',()=>{left=true;clearTimeout(timer)});
async function start(){opened=false;left=false;tracked=false;clearTimeout(timer);const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
try{let storage;try{storage=sessionStorage}catch{storage={getItem(){},setItem(){}}}const visitId=visitIdentity(storage,config.slug,()=>crypto.randomUUID());
const response=await fetch(config.api+'/v1-1/links/visit/'+encodeURIComponent(config.slug),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitId}),signal:controller.signal,credentials:'omit'});const data=await response.json();if(!response.ok)throw Object.assign(Error(data.message||'Could not open this link'),{code:data.code});
const verified=normalizeDestination({destinationUrl:data.deepLink,fallbackUrl:data.fallback,platform:'website'});data.deepLink=verified.deepLink;data.fallback=verified.fallbackUrl;
root.innerHTML=designs[data.template?.designId]||designs['default:'+(data.platform||'website')]||designs['default:website'];document.title=data.title||'Redirect Link';root.querySelector('.title').textContent=data.title||'Something good is waiting for you.';
const host=root.querySelector('.footer>span');host.lastChild.textContent=new URL(data.fallback).hostname;
root.querySelector('.primary').addEventListener('click',()=>open(data));const secondary=root.querySelector('.secondary');if(data.deepLink===data.fallback)secondary.remove();else secondary.addEventListener('click',()=>open(data,true));
const frame=redirectFrame(data);if(frame){const iframe=document.createElement('iframe');iframe.title='Redirect design';iframe.setAttribute('sandbox','');iframe.referrerPolicy='no-referrer';iframe.className='legacyFrame';iframe.srcdoc=frame;const main=root.querySelector('main');main.classList.add('legacy');main.prepend(iframe);}
loadTikTokPixel(data.tiktokPixelId);timer=setTimeout(()=>{if(!opened&&!left&&document.visibilityState==='visible')open(data);},data.redirectDelay||500);
}catch(error){root.replaceChildren();const box=document.createElement('main');box.className='error';const h=document.createElement('h1'),p=document.createElement('p');h.textContent=error.code==='LINK_LIMIT_REACHED'?'This link has reached its visit limit':'Could not open this link';p.textContent=error.name==='AbortError'?'The connection took too long. Please try again.':error.message;box.append(h,p);
if(error.code==='LINK_LIMIT_REACHED'){root.innerHTML=designs.limit;root.querySelector('a').href='https://www.mytiklink.com/v1-1/links/upgrade?link='+encodeURIComponent(config.slug);return;const a=document.createElement('a');a.href='https://www.mytiklink.com/v1-1/links/upgrade?link='+encodeURIComponent(config.slug);a.textContent='Own this link? Upgrade';box.append(a);}else{const retry=document.createElement('button');retry.textContent='Try again';retry.addEventListener('click',()=>{retry.disabled=true;retry.textContent='Retrying…';start()});box.append(retry);}root.append(box);
}finally{clearTimeout(timeout);}}
start();
