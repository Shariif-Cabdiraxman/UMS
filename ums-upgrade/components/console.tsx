'use client';
import { useEffect, useState } from 'react';
import Link from '@/components/motion-link';
import { Users, Building2, BookOpen, ClipboardList, Search, BarChart3, FileText, ArrowUpRight, Check } from 'lucide-react';
import { useAnimatedNumber } from '@/lib/motion';
import ActionMenu from '@/components/action-menu';
import type { Row } from '@/lib/db';
const chartColors=['#a78bfa','#60a5fa','#34d399','#fbbf24','#f87171'];
function statusTone(status:unknown){
 const s=String(status).toLowerCase();
 if(['enrolled','active','completed','approved','published'].includes(s))return 'success';
 if(['pending','draft','review','waiting'].includes(s))return 'warning';
 if(['failed','rejected','withdrawn','cancelled'].includes(s))return 'danger';
 return 'info';
}
function Spark({values,variant}:{values:number[];variant:number}){
 const max=Math.max(1,...values), min=Math.min(0,...values);
 const pts=values.map((v,i)=>[2+i*96/Math.max(1,values.length-1),57-(v-min)/(max-min)*49]);
 const line=pts.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');
 const color=chartColors[variant];
 return <svg viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true" className="spark-chart">{variant===1||variant===2 ? values.map((v,i)=><rect className="chart-bar" key={i} x={i*100/Math.max(1,values.length)+1} y={60-v/max*48} width={Math.max(1,100/Math.max(1,values.length)-2)} height={v/max*48} rx="1" fill={color} opacity=".8"/>) : <>{values.length>0&&<path className="chart-area" d={line+' L98,64 L2,64 Z'} fill={color} opacity=".16"/>}<path className="chart-line" pathLength={1} d={line} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/></>}</svg>
}
function MetricValue({value}:{value:number}){const displayed=useAnimatedNumber(value);return <>{displayed.toLocaleString()}</>}
function Radial({faculties,active,onSelect,onPin}:{faculties:Row[];active:number|null;onSelect:(i:number|null)=>void;onPin:(i:number)=>void}){
 const [tip,setTip]=useState<number|null>(null);
 const max=Math.max(1,...faculties.map(f=>Number(f.total)));
 const colors=chartColors;
 const point=(r:number,a:number)=>[160+r*Math.cos(a),160+r*Math.sin(a)];
 return <><svg className="radial" viewBox="0 0 320 320" role="img" aria-label="Student distribution by faculty">
 {[42,68,94,120,146].map(r=><circle key={r} cx="160" cy="160" r={r} fill="none" stroke="#3c424c" strokeDasharray="2 3"/>)}
 {faculties.map((f,i)=>{if(!Number(f.total))return null;const n=faculties.length,a=-Math.PI/2+i*2*Math.PI/n+.035,b=-Math.PI/2+(i+1)*2*Math.PI/n-.035,r=46+Number(f.total)/max*96;const p=point(42,a),q=point(r,a),v=point(r,b),w=point(42,b);return <path key={i} className="chart-sector" style={{opacity:active===null||active===i?1:.25}} d={`M ${p} L ${q} A ${r} ${r} 0 ${n===1?1:0} 1 ${v} L ${w} A 42 42 0 ${n===1?1:0} 0 ${p} Z`} fill={colors[i%5]} onMouseEnter={()=>{setTip(i);onSelect(i)}} onMouseLeave={()=>{setTip(null);onSelect(null)}} onClick={()=>onPin(i)}/>})}
 <text x="160" y="157" textAnchor="middle" fontSize="23" fontWeight="700" fill="var(--ink)">{active===null?faculties.reduce((a,f)=>a+Number(f.total),0):faculties[active]?.total}</text><text x="160" y="173" textAnchor="middle" fontSize="10" fill="var(--muted)">Students</text></svg>
 {tip!==null&&<div className="chart-tooltip" role="tooltip"><i style={{background:colors[tip%5]}}/>{faculties[tip]?.name} · {faculties[tip]?.total} students</div>}</>
}
export default function Console({stats,faculties,recent,monthly,grades,announcements,series}:{stats:{students:number;faculty:number;courses:number;enrollments:number};faculties:Row[];recent:Row[];monthly:Row[];grades:Row[];announcements:Row[];series:number[][]}){
 const [query,setQuery]=useState(''),[period,setPeriod]=useState('All time'),[done,setDone]=useState<number[]>([]),[statusFilter,setStatusFilter]=useState('All statuses');
 const [hovered,setHovered]=useState<number|null>(null),[pinned,setPinned]=useState<number|null>(null),[share,setShare]=useState(false);
 const active=hovered??pinned;
 useEffect(()=>{try{const saved=JSON.parse(sessionStorage.getItem('campus-reviewed-queue')??'[]');if(Array.isArray(saved))setDone(saved.filter(n=>typeof n==='number'))}catch{}},[]);
 const dismissQueue=(id:number)=>setDone(old=>{const next=[...new Set([...old,id])];try{sessionStorage.setItem('campus-reviewed-queue',JSON.stringify(next))}catch{}return next});
 const distribution:Row[]=faculties.map(f=>({...f,total:Number(f[period==='Last 30 days'?'days30':period==='Last 90 days'?'days90':'total'])}));
 const distributionTotal=distribution.reduce((n,f)=>n+Number(f.total),0);
 const filtered=recent.filter(r=>Object.values(r).join(' ').toLowerCase().includes(query.toLowerCase())&&(statusFilter==='All statuses'||r.status===statusFilter));
 const kpis=[['Students',stats.students,Users],['Faculties',stats.faculty,Building2],['Courses',stats.courses,BookOpen],['Enrollments',stats.enrollments,ClipboardList]] as const;
 const descriptions=['Student records','Departments by faculty','Courses by department','Registrations by month'];
 const change=(i:number)=>{const v=series[i],last=v.at(-1)??0,prior=v.at(-2)??0;return prior?((last-prior)/prior*100):0};
 return <div className="hexcontent">
<h1 className="hexheading">Overview</h1>
 <section className="hexkpis">{kpis.map(([label,n,Icon],i)=><article className="hexkpi" key={label}><div className="hexkphead"><span className="hexglyph"><Icon size={17}/></span><div><b>{label}</b><small>{descriptions[i]}</small></div><ActionMenu label={label+' options'} href={['/students','/faculties','/courses','/enrollments'][i]} action={'Open '+label.toLowerCase()}/></div><div className="hexkpsurface"><div className="hexkpvalue"><MetricValue value={n}/> {(i===0||i===3)&&<span className="changebadge">{change(i)>0?'+':''}{change(i).toFixed(1)}%</span>}</div><p className="kpisub">{i===0?'Total student records':i===1?'Department counts per faculty':i===2?'Course counts per department':'Total course registrations'}</p><div className="spark"><Spark values={series[i]} variant={i}/></div></div><div className="kpifoot"><span>{i===0?'Latest day':i===3?'Latest month':'Highest group'} <b>{i===0||i===3?(series[i].at(-1)??0):Math.max(0,...series[i])}</b></span><span>{i===0||i===3?'Previous':'Groups'} <b>{i===0||i===3?(series[i].at(-2)??0):series[i].length}</b></span></div></article>)}</section>
 <section className="hexgrid"><article className="hexpanel radialpanel"><div className="hexpanelhead"><div><h2>Student distribution</h2><p>Students by faculty</p></div><select className="hexselect" value={period} onChange={e=>{setPeriod(e.target.value);setHovered(null);setPinned(null)}} aria-label="Distribution date range"><option>All time</option><option>Last 90 days</option><option>Last 30 days</option></select></div>
 <div className="hexinner distribution"><div className="radialbody"><Radial key={period} faculties={distribution} active={active} onSelect={setHovered} onPin={i=>setPinned(p=>p===i?null:i)}/></div><div className="distributiondetail"><div className="distributiontotal"><small>{active===null?'Total students':'Selected faculty'}</small><strong>{active===null?distributionTotal:distribution[active]?.total}</strong><span>{active===null?'Across '+faculties.length+' faculties':String(distribution[active]?.name)}</span><button className="share-toggle" aria-pressed={share} onClick={()=>setShare(!share)}>{share?'Show counts':'Show share (%)'}</button></div><div className="radiallegend">{distribution.map((f,i)=><button key={i} className={'legend-item '+(active===i?'is-active':'')} aria-pressed={pinned===i} onClick={()=>setPinned(pinned===i?null:i)} onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)} onFocus={()=>setHovered(i)} onBlur={()=>setHovered(null)}><i style={{background:chartColors[i%chartColors.length]}}/><span>{f.name}</span><b>{share?(Number(f.total)/Math.max(1,distributionTotal)*100).toFixed(1)+'%':f.total}</b></button>)}</div></div></div>
 <div className="hexpanelfoot"><span>Faculty breakdown</span><Link href="/faculties">View faculties <ArrowUpRight size={14}/></Link></div></article>
 <article className="hexpanel actionpanel"><div className="hexpanelhead"><div><h2>Action queue</h2><p>{announcements.filter(a=>!done.includes(Number(a.id))).length} grades to review</p></div><ActionMenu label="Action queue options" href="/grades" action="Open grade ledger"/></div>
 <div className="hexinner actioninner">
 <div className="actionlist">{announcements.map((a,i)=>!done.includes(Number(a.id))&&<div className="actionrow" key={i}><span className="actionglyph"><FileText size={15}/></span><div><Link href={'/grades?new=1&enrollment='+a.id}><b>{a.title}</b></Link><small>{a.status} · Grade pending</small></div><button className="mini" onClick={()=>dismissQueue(Number(a.id))} aria-label="Dismiss for this session"><Check size={15}/></button></div>)}{announcements.every(a=>done.includes(Number(a.id)))&&<p className="queueempty">No remaining items in this session.</p>}</div>
 </div>
 <div className="hexpanelfoot"><span>Grade review</span><Link href="/grades">View all <ArrowUpRight size={14}/></Link></div></article></section>
 <section className="hexpanel hexqueue"><div className="hexpanelhead"><div><h2>Enrollment activity</h2><p>Latest course registrations</p></div><Link className="hexbutton" href="/enrollments">View all <ArrowUpRight size={14}/></Link></div>
 <div className="queuestats"><span>Recent <b>{recent.length}</b></span><span>Enrolled <b>{recent.filter(r=>r.status==='Enrolled').length}</b></span><span>Courses <b>{new Set(recent.map(r=>r.code)).size}</b></span></div>
 <div className="hexfilters"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search enrollments..." aria-label="Search enrollments"/></label><div className="filterright"><select className="hexselect" aria-label="Filter by status" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{['All statuses',...Array.from(new Set(recent.map(r=>String(r.status))))].map(s=><option key={s}>{s}</option>)}</select><span>{filtered.length} records</span></div></div>
 <div className="tablewrap"><table><thead><tr><th>Student</th><th>Course</th><th>Status</th><th>Registered</th></tr></thead><tbody>{filtered.map((r,i)=><tr key={i}><td><div className="person"><span className="initial">{String(r.name).split(' ').slice(0,2).map(x=>x[0]).join('')}</span><span><b>{r.name}</b><small>{r.email}</small></span></div></td><td><b>{r.code}</b><small>{r.course}</small></td><td><span className={'badge tone-'+statusTone(r.status)}>● {r.status}</span></td><td>{String(r.created_at).slice(0,10)}</td></tr>)}{!filtered.length&&<tr><td colSpan={4}>No matching enrollments.</td></tr>}</tbody></table></div></section>
 <section className="hexpanel extras"><div className="hexpanelhead"><div><h2>Academic performance</h2><p>Recorded grades</p></div><BarChart3 size={18}/></div><div className="gradekeys">{grades.map(r=><span key={String(r.grade)}>{r.grade} <b>{r.total}</b></span>)}</div><Link href="/grades">Open grade ledger <ArrowUpRight size={14}/></Link></section>
 </div>
}
