'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useDialogMotion(onClosed?:()=>void) {
 const ref=useRef<HTMLDialogElement>(null), timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const callback=useRef(onClosed); callback.current=onClosed;
 const show=useCallback(()=>{
  if(timer.current)clearTimeout(timer.current);
  const d=ref.current;if(!d)return;
  d.classList.remove('is-closing');
  if(!d.open)d.showModal();
 },[]);
 const close=useCallback(()=>{
  const d=ref.current;if(!d?.open||d.classList.contains('is-closing'))return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){d.close();return}
  d.classList.add('is-closing');
  timer.current=setTimeout(()=>{d.close();d.classList.remove('is-closing');timer.current=null},180);
 },[]);
 const onClose=useCallback(()=>{if(timer.current)clearTimeout(timer.current);timer.current=null;ref.current?.classList.remove('is-closing');callback.current?.()},[]);
 const onCancel=useCallback((e:React.SyntheticEvent<HTMLDialogElement>)=>{e.preventDefault();close()},[close]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 return {ref,show,close,onClose,onCancel};
}

export function useAnimatedNumber(value:number) {
 const [display,setDisplay]=useState(value);
 const current=useRef(value), frame=useRef(0);
 useEffect(()=>{
  const from=current.current;
  if(from===value)return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const finish=()=>{cancelAnimationFrame(frame.current);current.current=value;setDisplay(value)};
  if(media.matches){finish();return}
  let start=0;
  const tick=(time:number)=>{
   if(!start)start=time;
   const p=Math.min(1,(time-start)/320), eased=1-Math.pow(1-p,3);
   current.current=Math.round(from+(value-from)*eased);setDisplay(current.current);
   if(p<1)frame.current=requestAnimationFrame(tick);
  };
  const preference=()=>{if(media.matches)finish()};
  media.addEventListener('change',preference);
  frame.current=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame.current);media.removeEventListener('change',preference)};
 },[value]);
 return display;
}

export function useMediaQuery(query:string) {
 const [matches,setMatches]=useState(false);
 useEffect(()=>{const media=window.matchMedia(query);const change=()=>setMatches(media.matches);change();media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[query]);
 return matches;
}

export function usePopoverMotion() {
 const [open,setOpen]=useState(false),[closing,setClosing]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const show=useCallback(()=>{if(timer.current)clearTimeout(timer.current);setClosing(false);setOpen(true)},[]);
 const close=useCallback(()=>{
  if(timer.current)clearTimeout(timer.current);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setOpen(false);setClosing(false);return}
  setClosing(true);timer.current=setTimeout(()=>{setOpen(false);setClosing(false);timer.current=null},130);
 },[]);
 const toggle=useCallback(()=>{if(open&&!closing)close();else show()},[open,closing,close,show]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 return {open,closing,show,close,toggle};
}
