import {useEffect,useRef} from 'react';
import {ArrowLeft} from 'lucide-react';
import s from './StaffInbox.module.css';
export default function WorkspaceSection({title,onClose,actions,children}){
 const heading=useRef(null);
 useEffect(()=>{heading.current?.focus()},[title]);
 return <section className={s.workspaceSection} aria-label={title}>
  <header className={s.sectionHeader}><button className={s.iconButton} onClick={onClose} aria-label="Back to inbox"><ArrowLeft/></button><h2 ref={heading} tabIndex={-1}>{title}</h2>{actions}</header>
  <div className={s.sectionBody}>{children}</div>
 </section>;
}
