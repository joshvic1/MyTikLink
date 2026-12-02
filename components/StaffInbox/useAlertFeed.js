import {useCallback,useEffect,useRef,useState} from 'react';
export default function useAlertFeed({api,path='alerts',active=true,identity}){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(false),[hasMore,setHasMore]=useState(false),[error,setError]=useState(''),[unread,setUnread]=useState(0),[newer,setNewer]=useState(false);
 const cursor=useRef(null),busy=useRef(false),generation=useRef(0),end=useRef(null),apiRef=useRef(api),more=useRef(false);apiRef.current=api;
 const load=useCallback(async(reset=false)=>{
  if(busy.current||(!reset&&!more.current))return;
  const version=generation.current;busy.current=true;setLoading(true);setError('');
  try{const data=await apiRef.current(path+'?limit=10'+(!reset&&cursor.current?'&cursor='+encodeURIComponent(cursor.current):''));if(version!==generation.current)return;
   const incoming=data.alerts||data.items||[];
   setItems(old=>reset?incoming:[...new Map([...old,...incoming].map(a=>[a._id,a])).values()]);
   cursor.current=data.nextCursor;more.current=Boolean(data.hasMore&&data.nextCursor);setHasMore(more.current);if(data.unread!==undefined)setUnread(data.unread);
  }catch(e){if(version===generation.current)setError(e.message||'Could not load alerts.');}
  finally{if(version===generation.current){busy.current=false;setLoading(false)}}
 },[path]);
 const refresh=useCallback(()=>{generation.current++;busy.current=false;cursor.current=null;more.current=false;setItems([]);setNewer(false);return load(true)},[load]);
 useEffect(()=>{if(active)refresh();return()=>{generation.current++;busy.current=false}},[active,identity,refresh]);
 useEffect(()=>{if(!active||loading||error||!hasMore||!end.current)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))load()},{rootMargin:'100px'});observer.observe(end.current);return()=>observer.disconnect()},[active,loading,error,hasMore,items.length,load]);
 useEffect(()=>{if(!active)return;let stopped=false,checking=false;async function check(){if(stopped||checking||document.hidden||busy.current)return;checking=true;const version=generation.current;try{const data=await apiRef.current(path+'?limit=10');if(stopped||version!==generation.current)return;const head=data.alerts||data.items||[];if(data.unread!==undefined)setUnread(data.unread);setItems(old=>{if(head.some(row=>!old.some(item=>item._id===row._id)))setNewer(true);return old.map(item=>head.find(row=>row._id===item._id)||item)})}catch{}finally{checking=false}}const timer=setInterval(check,15000);document.addEventListener('visibilitychange',check);return()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',check)}},[active,path,identity]);
 return {items,setItems,loading,hasMore,error,unread,setUnread,end,newer,loadMore:()=>load(!cursor.current),refresh};
}
