import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {X,ZoomIn,ZoomOut,RotateCcw} from 'lucide-react';
import s from './ImageViewer.module.css';
const clamp=n=>Math.max(1,Math.min(5,n));
export default function ImageViewer({src,alt,onClose}){
 const [view,setView]=useState({scale:1,x:0,y:0});
 const current=useRef(view),points=useRef(new Map()),gesture=useRef(null),close=useRef(),dialog=useRef();current.current=view;
 const reset=()=>setView({scale:1,x:0,y:0});
 const zoom=amount=>setView(v=>{const scale=clamp(v.scale+amount);return scale===1?{scale,x:0,y:0}:{...v,scale};});
 useEffect(()=>{const previous=document.activeElement;close.current?.focus();return()=>{previous?.focus?.();};},[]);
 const baseline=()=>{const p=[...points.current.values()];gesture.current=p.length>1?{distance:Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),...current.current}:p.length?{px:p[0].x,py:p[0].y,...current.current}:null;};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();onClose();}if(e.key==='Tab'){const buttons=[...dialog.current.querySelectorAll('button:not(:disabled)')];const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
 return createPortal(<div ref={dialog} className={s.viewer} role="dialog" aria-modal="true" aria-label="Image preview" onKeyDown={key}>
 <header className={s.toolbar}><span>Image preview</span><button ref={close} type="button" onClick={onClose} aria-label="Close image preview"><X size={22}/></button></header>
 <div className={s.stage} onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});baseline();}} onPointerMove={e=>{if(!points.current.has(e.pointerId))return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...points.current.values()],g=gesture.current;if(!g)return;if(p.length>1&&g.distance){const scale=clamp(g.scale*Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)/g.distance);setView(scale===1?{scale:1,x:0,y:0}:{scale,x:g.x,y:g.y});}else if(p.length===1&&g.scale>1){setView({scale:g.scale,x:g.x+p[0].x-g.px,y:g.y+p[0].y-g.py});}}} onPointerUp={e=>{points.current.delete(e.pointerId);baseline();}} onPointerCancel={e=>{points.current.delete(e.pointerId);baseline();}} onDoubleClick={()=>current.current.scale>1?reset():zoom(1)}>
 <img draggable="false" src={src} alt={alt} style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})`,cursor:view.scale>1?'grab':'zoom-in'}}/>
 </div><footer className={s.controls}><button type="button" disabled={view.scale<=1} onClick={()=>zoom(-.5)} aria-label="Zoom out"><ZoomOut size={20}/></button><output aria-live="polite">{Math.round(view.scale*100)}%</output><button type="button" disabled={view.scale>=5} onClick={()=>zoom(.5)} aria-label="Zoom in"><ZoomIn size={20}/></button><button type="button" onClick={reset} aria-label="Reset image zoom"><RotateCcw size={19}/></button></footer><p className={s.hint}>Pinch or use + / − to zoom · Drag to move · Double-tap to reset or zoom</p>
 </div>,document.body);
}
