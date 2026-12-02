import Earnings from '../earnings/Earnings';
import useAlertFeed from './useAlertFeed';
import {useCallback,useEffect,useRef,useState} from 'react';
import Head from 'next/head';
import CallWorkspaceShell from '../shared/CallWorkspaceShell';
import {Bell, Phone, Check, ArrowUpRight, Settings, Store, ChevronLeft, ChevronRight, CheckCheck, CalendarClock} from 'lucide-react';
import Notifications from './Notifications';
import {QuickAction} from '../control/Leads';
import s from './CallStaffWorkspace.module.css';
export default function CallStaffWorkspace({user,setUser,api}){
 const earningsApi=useCallback((path,body,method)=>api('earnings'+path,body,method),[api]);
 const [tab,setTab]=useState('alerts'),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const [selectedFollowup,setSelectedFollowup]=useState(null),[openingFollowup,setOpeningFollowup]=useState(null);
 const feed=useAlertFeed({api,path:'call-alerts',active:tab==='alerts',identity:user._id});
 const data=feed.loading&&!feed.items.length?null:{items:feed.items,hasMore:feed.hasMore};
 function setData(fn){feed.setItems(items=>fn({items}).items)}
 const followupRequest=useRef(0);
 useEffect(()=>()=>{followupRequest.current++},[]);
 async function openFollowup(alert){
  const version=++followupRequest.current;setOpeningFollowup(alert._id);setError('');setNotice('');
  try{const result=await api('control/storefront-calls/'+encodeURIComponent(alert.storeId)+'/followup',{action:'load'});if(version===followupRequest.current)setSelectedFollowup({alert,followup:result.followup});}
  catch(e){if(version===followupRequest.current)setError(e.message)}finally{if(version===followupRequest.current)setOpeningFollowup(null)}
 }
 function followupSaved(){setSelectedFollowup(null);setNotice('Follow-up updated');feed.refresh();}
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('tab')==='settings')setTab('settings')},[]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),4500);return()=>clearTimeout(timer)},[notice]);
 function switchTab(value){if(value==='stores'){perform(async()=>{await api('open-admin',{});window.location.assign('/admin/control/stores')},'');return}setTab(value);setNotice('');setError('');window.history.replaceState(null,'','/staff')}
 function groupLabel(value){const date=new Date(value),today=new Date();if(date.toDateString()===today.toDateString())return 'Today';today.setDate(today.getDate()-1);if(date.toDateString()===today.toDateString())return 'Yesterday';return date.toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})}
 const unread=data?.items.filter(a=>!a.readAt).length||0;
 async function perform(fn,message){setBusy(true);setError('');setNotice('');try{await fn();setNotice(message)}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <CallWorkspaceShell user={user} current={tab} onNavigate={switchTab}><div className={s.workspace}><Head><title>Notifications | MyTikLink</title><meta name="robots" content="noindex,nofollow"/></Head>
 {error&&<p role="alert" className={s.error}>{error}</p>}{notice&&<p role="status" className={s.notice}><Check size={16}/>{notice}</p>}
 {tab==='alerts'?<section aria-label="Call notifications"><div className={s.heading}><div><span className={s.eyebrow}>YOUR FOLLOW-UPS</span><h1>Notifications<span className={s.headingDot}/></h1><p>Your next conversation starts here.</p></div><span className={s.live}><span/>Your reminders</span></div>
 {feed.newer&&<button onClick={feed.refresh}>New alerts · Show latest</button>}<div className={s.feed}><div className={s.feedHeader}><span><Phone size={16}/>Storefront calls</span>{data&&<span className={s.count}>{unread ? `${unread} unread` : 'All read'}</span>}</div>
 {!data?<div aria-label="Loading notifications" role="status" className={s.loading}>{[1,2,3].map(n=><div key={n} className={s.skeleton}/>)}</div>:<>
 {data.items.map((a,index)=><div key={a._id}>{(!index||groupLabel(data.items[index-1].due)!==groupLabel(a.due))&&<h2 className={s.dateGroup}>{groupLabel(a.due)}</h2>}<article className={`${s.notification} ${!a.readAt?s.unread:''}`}><span className={s.callIcon}><Phone size={19}/></span><div className={s.content}><div className={s.rowTop}><span className={s.type}>Call reminder</span><span className={s.readState}>{a.readAt?<><CheckCheck size={13}/>Read</>:<><i/>Unread</>}</span></div><h3>{a.name}</h3>{a.note&&<p className={s.note}>{a.note}</p>}<div className={s.details}><time dateTime={new Date(a.due).toISOString()}>Scheduled for {new Date(a.due).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}</time>{a.phone?<a href={'tel:'+a.phone.replace(/[^+\d]/g,'')}>{a.phone}</a>:<span>No phone number saved</span>}</div><div className={s.actions}><button className={s.followupButton} disabled={!!openingFollowup} aria-label={`Follow up with ${a.name}`} onClick={()=>openFollowup(a)}><CalendarClock size={14}/>{openingFollowup===a._id?'Opening…':'Follow up'}</button>{a.phone&&<a className={s.callButton} href={'tel:'+a.phone.replace(/[^+\d]/g,'')}><Phone size={14}/>Call store</a>}{!a.readAt&&<button disabled={busy} onClick={()=>perform(async()=>{await api('call-alerts/read',{id:a._id});setData(d=>({...d,items:d.items.map(x=>x._id===a._id?{...x,readAt:new Date().toISOString()}:x)}))},'Marked as read')}><Check size={15}/>Mark as read</button>}</div></div></article></div>)}
 {!data.items.length&&<div className={s.empty}><span><CheckCheck size={29}/></span><h3>You’re all caught up</h3><p>When a storefront call is due, your reminder will appear here.</p></div>}
 {feed.error&&<p role="alert">{feed.error}<button onClick={feed.loadMore}>Try again</button></p>}<div ref={feed.end}>{feed.loading&&<div className={s.skeleton} role="status" aria-label="Loading more alerts"/>}{feed.hasMore&&!feed.loading&&<button onClick={feed.loadMore}>Load more alerts</button>}</div></>}
 </div><p className={s.footnote}>Scroll down to see earlier reminders.</p></section>:<section className={s.settings}><div className={s.heading}><div><span className={s.eyebrow}>YOUR WORKSPACE</span><h1>Settings</h1><p>Manage your account and notification preferences.</p></div></div><div className={s.card}><h2>Your account</h2><p>{user.email}</p><form onSubmit={e=>{e.preventDefault();const name=new FormData(e.currentTarget).get('name');perform(async()=>setUser((await api('me',{name},'PATCH')).user),'Name updated')}}><label>Display name<input name="name" required maxLength={100} defaultValue={user.name}/></label><button disabled={busy}>Save name</button></form></div><Earnings api={earningsApi}/><Notifications api={api} user={user} settings/><div className={s.card}><h2>Change password</h2><form onSubmit={e=>{e.preventDefault();const form=e.currentTarget,values=new FormData(form);if(values.get('password')!==values.get('confirm')){setError('New passwords do not match.');return}perform(async()=>{await api('password',{current:values.get('current'),password:values.get('password')});form.reset()},'Password changed. Other sessions have been signed out.')}}><label>Current password<input name="current" type="password" autoComplete="current-password" required/></label><label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} required/></label><label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" minLength={12} required/></label><button disabled={busy}>Change password</button></form></div><button disabled={busy} onClick={()=>perform(async()=>{await api('logout',{});setUser(null)},'')}>Sign out</button></section>}
 {selectedFollowup&&<QuickAction key={selectedFollowup.alert._id} kind="followup" item={{revision:selectedFollowup.followup.revision,nextFollowup:selectedFollowup.followup.due,followupNote:selectedFollowup.followup.note,followupChannel:selectedFollowup.followup.channel||'Call'}} onClose={()=>setSelectedFollowup(null)} onSaved={followupSaved} saveFollowup={body=>api('control/storefront-calls/'+encodeURIComponent(selectedFollowup.alert.storeId)+'/followup',{...body,note:body.text,action:'save'})}/>}
 </div></CallWorkspaceShell>
}
