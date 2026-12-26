'use client';
import { useEffect, useRef } from 'react';
import Link from '@/components/motion-link';
import { Ellipsis } from 'lucide-react';
import { usePopoverMotion } from '@/lib/motion';

export default function ActionMenu({label,href,action}:{label:string;href:string;action:string}) {
 const motion=usePopoverMotion(), root=useRef<HTMLDivElement>(null), trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!motion.open)return;
  const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))motion.close()};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();motion.close();trigger.current?.focus()}};
  window.addEventListener('pointerdown',outside);window.addEventListener('keydown',key);
  return()=>{window.removeEventListener('pointerdown',outside);window.removeEventListener('keydown',key)};
 },[motion.open,motion.close]);
 return <div className="cardmenu" ref={root}>
  <button className="menu-trigger" ref={trigger} aria-label={label} aria-expanded={motion.open} onClick={motion.toggle}><Ellipsis size={17}/></button>
  {motion.open&&<div className={'action-popover '+(motion.closing?'is-closing':'')}><Link href={href} onClick={motion.close}>{action}</Link></div>}
 </div>;
}
