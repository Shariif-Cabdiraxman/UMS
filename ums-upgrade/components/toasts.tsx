'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

type Tone='success'|'warning'|'error'|'info';
type Toast={id:number;message:string;tone:Tone;closing?:boolean};
const Context=createContext<(message:string,tone?:Tone)=>void>(()=>{});
export const useToast=()=>useContext(Context);
const icons={success:CheckCircle2,warning:AlertTriangle,error:AlertCircle,info:Info};
function ToastItem({item,dismiss}:{item:Toast;dismiss:(id:number)=>void}) {
 const Icon=icons[item.tone];
 useEffect(()=>{const timer=setTimeout(()=>dismiss(item.id),4500);return()=>clearTimeout(timer)},[item.id,dismiss]);
 return <div className={'toast toast-'+item.tone+(item.closing?' is-closing':'')} role={item.tone==='error'?'alert':'status'}>
  <Icon size={18}/><span>{item.message}</span><button className="hexicon" onClick={()=>dismiss(item.id)} aria-label="Dismiss notification"><X size={15}/></button>
 </div>;
}
export function ToastProvider({children}:{children:React.ReactNode}) {
 const [items,setItems]=useState<Toast[]>([]), counter=useRef(0), timers=useRef<ReturnType<typeof setTimeout>[]>([]);
 const dismiss=useCallback((id:number)=>{
  setItems(v=>v.map(t=>t.id===id?{...t,closing:true}:t));
  const delay=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:150;
  timers.current.push(setTimeout(()=>setItems(v=>v.filter(t=>t.id!==id)),delay));
 },[]);
 const notify=useCallback((message:string,tone:Tone='info')=>{
  const id=++counter.current;setItems(v=>[...v.slice(-3),{id,message,tone}]);
 },[]);
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);
 return <Context.Provider value={notify}>{children}<div className="toast-stack" aria-label="Notifications">{items.map(item=><ToastItem key={item.id} item={item} dismiss={dismiss}/>)}</div></Context.Provider>;
}
