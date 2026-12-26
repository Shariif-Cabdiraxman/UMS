'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Users, GraduationCap, Building2, Network, BookOpen, ClipboardList, Award, Megaphone, PanelLeftClose, ChevronRight, ChevronDown, Download, Plus, Layers3, Search, X, Bell, Check, PanelLeftOpen } from 'lucide-react';
import { useDialogMotion, useMediaQuery, usePopoverMotion } from '@/lib/motion';
import { MotionNavigation } from '@/components/motion-link';

const groups = [
 {label:'Workspace', items:[['Overview',LayoutDashboard,'/'],['Students',Users,'/students'],['Lecturers',GraduationCap,'/lecturers']]},
 {label:'Academic structure', items:[['Faculties',Building2,'/faculties'],['Departments',Network,'/departments'],['Courses',BookOpen,'/courses']]},
 {label:'Operations', items:[['Enrollments',ClipboardList,'/enrollments'],['Grades',Award,'/grades'],['Announcements',Megaphone,'/announcements']]}
] as const;
export const destinations=groups.flatMap(g=>g.items.map(([label,Icon,href])=>({label,Icon,href})));
type Update={id:number;title:string;status:string};

export default function AppShell({children,faculties,updates}:{children:React.ReactNode;faculties:{name:string;total:number}[];updates:Update[]}) {
 const path=usePathname(), router=useRouter(), small=useMediaQuery('(max-width: 800px)');
 const [collapsed,setCollapsed]=useState(false), [mobile,setMobile]=useState(false), [query,setQuery]=useState('');
 const [expanded,setExpanded]=useState<Record<string,boolean>>({Workspace:true,'Academic structure':true,Operations:true});
 const [tooltip,setTooltip]=useState<{label:string;top:number;left:number}|null>(null);
 const notificationPanel=usePopoverMotion(),[read,setRead]=useState<number[]>([]);
 const notifications=notificationPanel.open;
 const [pending,start]=useTransition();
 const side=useRef<HTMLElement>(null), toggleRef=useRef<HTMLButtonElement>(null), bell=useRef<HTMLDivElement>(null);
 const search=useDialogMotion();
 const current=destinations.find(d=>d.href===path) ?? destinations[0];
 const navigate=(href:string)=>{setMobile(false);setTooltip(null);notificationPanel.close();start(()=>router.push(href))};
 const openSearch=()=>{setQuery('');notificationPanel.close();search.show()};
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('campus-read-updates')??'[]');if(Array.isArray(saved))setRead(saved.filter(n=>typeof n==='number'))}catch{}},[]);
 const markRead=(ids:number[])=>{setRead(old=>{const next=Array.from(new Set([...old,...ids]));try{localStorage.setItem('campus-read-updates',JSON.stringify(next))}catch{}return next})};
 const unread=updates.filter(u=>!read.includes(u.id)).length;
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setQuery('');notificationPanel.close();search.show()}
   if(e.key==='Escape'){setMobile(false);notificationPanel.close();setTooltip(null)}
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[search.show,notificationPanel.close]);
 useEffect(()=>{
  setMobile(false);notificationPanel.close();setTooltip(null);
  const group=groups.find(g=>g.items.some(item=>item[2]===path));
  if(group)setExpanded(v=>({...v,[group.label]:true}));
 },[path,notificationPanel.close]);
 useEffect(()=>{if(!window.matchMedia('(max-width: 800px)').matches)setMobile(false)},[small]);
 useEffect(()=>{
  if(!small||!mobile)return;
  const previous=document.activeElement as HTMLElement|null;
  const bodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  const focusable=()=>Array.from(side.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')??[]).filter(e=>e.getClientRects().length>0);
  focusable()[0]?.focus();
  const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab')return;const list=focusable();if(!list.length)return;
   if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1)?.focus()}
   else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}};
  window.addEventListener('keydown',trap);
  return()=>{document.body.style.overflow=bodyOverflow;window.removeEventListener('keydown',trap);previous?.focus()};
 },[small,mobile]);
 useEffect(()=>{
  if(!notifications)return;
  const outside=(e:PointerEvent)=>{if(!bell.current?.contains(e.target as Node))notificationPanel.close()};
  window.addEventListener('pointerdown',outside);return()=>window.removeEventListener('pointerdown',outside);
 },[notifications,notificationPanel.close]);
 const toggle=()=>{setTooltip(null);if(window.matchMedia('(max-width: 800px)').matches)setMobile(v=>!v);else setCollapsed(v=>!v)};
 const tip=(label:string,el:HTMLElement)=>{if(!collapsed||small)return;const r=el.getBoundingClientRect();setTooltip({label,top:r.top+r.height/2,left:r.right+8})};
 const colors=['#a78bfa','#60a5fa','#34d399','#fbbf24'];
 return <MotionNavigation.Provider value={navigate}><div className={'hexshell motion-shell '+(collapsed?'shell-collapsed':'')+(mobile?' mobile-open':'')}>
  <button className="shell-scrim" aria-label="Close navigation" tabIndex={mobile?0:-1} onClick={()=>setMobile(false)}/>
  <aside ref={side} className="hexside" inert={small&&!mobile} aria-label="Workspace navigation">
   <div className="sidebar-brand-row"><Link className="hexbrand" href="/" onNavigate={e=>{e.preventDefault();navigate('/')}}><span className="brandmark"><Layers3 size={20}/></span><div className="brand-label"><b>Campus</b><small>Enterprise</small></div></Link>
    <button className="hexicon mobile-close" onClick={()=>setMobile(false)} aria-label="Close navigation"><X size={18}/></button></div>
   <nav className="hexnav" aria-label="Main navigation">{groups.map(g=>{
    const isOpen=expanded[g.label]||(collapsed&&!small);
    return <div className="navgroup" key={g.label}>
     <button className="group-toggle" aria-expanded={!!isOpen} onClick={()=>setExpanded(v=>({...v,[g.label]:!v[g.label]}))}><span>{g.label}</span><ChevronDown size={14} className={isOpen?'':'chevron-closed'}/></button>
     <div className={'nav-group-content '+(isOpen?'expanded':'')} inert={!isOpen}><div>{g.items.map(([label,Icon,href])=><Link key={href} href={href}
      onNavigate={e=>{e.preventDefault();navigate(href)}} onMouseEnter={e=>tip(label,e.currentTarget)} onMouseLeave={()=>setTooltip(null)}
      onFocus={e=>tip(label,e.currentTarget)} onBlur={()=>setTooltip(null)} aria-label={label} aria-current={path===href?'page':undefined} className={path===href?'current':''}>
       <Icon size={17}/><span className="nav-label">{label}</span></Link>)}</div></div>
    </div>
   })}</nav>
   {faculties.length>0&&<div className="sideprogress"><div className="groupname">Faculty enrollment</div>{faculties.slice(0,4).map((f,i)=><Link href="/faculties" onNavigate={e=>{e.preventDefault();navigate('/faculties')}} className="sideprog" key={f.name}><i style={{background:colors[i%4]}}/><span>{f.name}</span><b>{f.total}</b></Link>)}</div>}
   <div className="sideprofile"><span className="avatar">CE</span><div className="profile-label"><b>Campus Enterprise</b><small>Local workspace</small></div></div>
  </aside>
  {tooltip&&<div className="nav-tooltip" role="tooltip" style={{top:tooltip.top,left:tooltip.left}}>{tooltip.label}</div>}
  <div className="hexmain">
   <header className="hextop"><button ref={toggleRef} className="hexicon" onClick={toggle} aria-label="Toggle navigation" aria-expanded={small?mobile:!collapsed}>{collapsed&&!small?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button>
    <span className="topdivider"/><div className="hexcrumb">Workspace <ChevronRight size={14}/> <b>{current.label}</b></div>
    <div className="topactions"><button className="hexbutton shell-search" onClick={openSearch} aria-label="Search pages"><Search size={15}/><span>Search</span><kbd>Ctrl K</kbd></button>
     <div className="notification-wrap" ref={bell}><button className="hexicon notification-trigger" onClick={()=>notificationPanel.toggle()} aria-label={'Announcements, '+unread+' unread'} aria-expanded={notifications}><Bell size={18}/>{unread>0&&<i/>}</button>
      {notifications&&<div className={"notification-popover "+(notificationPanel.closing?"is-closing":"")}><div className="notification-head"><b>Announcements</b><button onClick={()=>markRead(updates.map(u=>u.id))} disabled={!unread} className="hexbutton"><Check size={14}/> Mark read</button></div>
       <div className="notification-list">{updates.length?updates.map(u=><Link key={u.id} className={read.includes(u.id)?'read':'unread'} href={'/announcements?record='+u.id} onNavigate={e=>{e.preventDefault();navigate('/announcements?record='+u.id)}} onClick={()=>{markRead([u.id]);notificationPanel.close()}}><i/><span><b>{u.title}</b><small>{u.status} announcement · {read.includes(u.id)?'Read':'Unread'}</small></span></Link>):<p>No announcements yet.</p>}</div>
      </div>}
     </div>
     {path==='/'&&<><a className="hexbutton" href="/api/enrollments/export"><Download size={15}/> Export</a><Link className="hexprimary" href="/enrollments?new=1" onNavigate={e=>{e.preventDefault();navigate('/enrollments?new=1')}}><Plus size={16}/> New enrollment</Link></>}
    </div>
   </header>
   <div key={path} className={'route-stage '+(pending?'route-pending':'')}>{children}</div>
   {pending&&<div className="route-progress" role="status" aria-label="Loading page"/>}
  </div>
  <dialog ref={search.ref} aria-label="Search pages" className="hex-dialog search-dialog" onClose={search.onClose} onCancel={search.onCancel} onClick={e=>{if(e.target===e.currentTarget)search.close()}}>
   <div className="dialog-search"><Search size={17}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search pages..." aria-label="Search pages"/><button className="hexicon" onClick={search.close} aria-label="Close search"><X size={16}/></button></div>
   <div className="search-results">{destinations.filter(d=>d.label.toLowerCase().includes(query.toLowerCase())).map(({label,Icon,href})=><button key={href} onClick={()=>{search.close();navigate(href)}}><Icon size={16}/>{label}<ChevronRight size={14}/></button>)}{!destinations.some(d=>d.label.toLowerCase().includes(query.toLowerCase()))&&<p>No matching pages.</p>}</div>
  </dialog>
 </div></MotionNavigation.Provider>
}
