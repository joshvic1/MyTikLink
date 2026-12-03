import {useEffect,useRef} from 'react';
import {ArrowLeft,CircleCheck} from 'lucide-react';
import s from './StaffInbox.module.css';
export default function WorkspaceSection({title,onClose,actions,children,notifications=false,unread=0,hideBack=false}){
 const heading=useRef(null);
 useEffect(()=>{heading.current?.focus()},[title]);
 return <section className={`${s.workspaceSection} ${notifications?s.notificationsSection:''}`} aria-label={title}>
  <header className={s.sectionHeader}>{notifications?<div className={s.notificationHeading}><h2 ref={heading} tabIndex={-1}>{title}<CircleCheck size={18} strokeWidth={1.6} aria-hidden="true"/></h2><small>{unread} unread</small></div>:<>{!hideBack&&<button className={s.iconButton} onClick={onClose} aria-label="Back to inbox"><ArrowLeft/></button>}<h2 ref={heading} tabIndex={-1}>{title}</h2></>}{actions}</header>
  <div className={s.sectionBody}>{children}</div>
 </section>;
}
