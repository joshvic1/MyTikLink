import {useEffect,useRef,useState} from 'react';
import {CheckCheck} from 'lucide-react';
import s from './StaffInbox.module.css';
const WIDTH=100;
export default function ConversationRow({onOpen,onActions,onMarkRead,unread=false,swipeOpen=false,onSwipeChange,busy=false,children,...props}){
 const timer=useRef(),start=useRef(),held=useRef(false),offset=useRef(0);
 const [drag,setDrag]=useState(null);
 const clear=()=>clearTimeout(timer.current);
 useEffect(()=>()=>clear(),[]);
 const finish=(cancelled=false)=>{clear();const point=start.current;start.current=null;if(point?.horizontal){held.current=true;onSwipeChange?.(!cancelled&&offset.current<-35);}setDrag(null);};
 const x=unread?(drag??(swipeOpen?-WIDTH:0)):0;
 return <div className={s.swipeRow} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))onSwipeChange?.(false);}}>
 {unread&&<button type="button" className={s.swipeRead} disabled={busy} tabIndex={swipeOpen?0:-1} aria-hidden={!swipeOpen} onClick={e=>{e.stopPropagation();onMarkRead?.();}}><CheckCheck size={21}/><span>Mark as read</span></button>}
 <button {...props} type="button" style={{...props.style,touchAction:'pan-y',WebkitTouchCallout:'none',userSelect:'none',position:'relative',transform:`translateX(${x}px)`,transition:drag===null?undefined:'none'}}
 onPointerDown={e=>{clear();held.current=false;if(e.button!==0)return;start.current={x:e.clientX,y:e.clientY,initial:swipeOpen?-WIDTH:0};offset.current=start.current.initial;timer.current=setTimeout(()=>{held.current=true;start.current=null;onActions();},550);}}
 onPointerMove={e=>{const point=start.current;if(!point)return;const dx=e.clientX-point.x,dy=e.clientY-point.y;if(!point.horizontal&&Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){clear();start.current=null;return;}if(unread&&!point.horizontal&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){clear();point.horizontal=true;held.current=true;e.currentTarget.setPointerCapture(e.pointerId);}if(point.horizontal){offset.current=Math.max(-WIDTH,Math.min(0,point.initial+dx));setDrag(offset.current);}else if(Math.hypot(dx,dy)>10)clear();}}
 onPointerUp={()=>finish()} onPointerCancel={()=>finish(true)} onPointerLeave={()=>{if(!start.current?.horizontal){clear();start.current=null;}}}
 onContextMenu={e=>{e.preventDefault();clear();start.current=null;held.current=true;onActions();}}
 onKeyDown={e=>{if(e.key==='Escape'){onSwipeChange?.(false);return;}if(e.key==='ArrowLeft'&&unread){e.preventDefault();onSwipeChange?.(true);}if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();onActions();}}}
 onClick={e=>{if(held.current){e.preventDefault();held.current=false;return;}if(swipeOpen){onSwipeChange?.(false);return;}onOpen();}}>{children}</button></div>;
}
