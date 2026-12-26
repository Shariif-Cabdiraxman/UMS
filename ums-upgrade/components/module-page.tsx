'use client';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Download, Ellipsis, FileText, LoaderCircle, Pencil, Plus, Search, X, Users, BookOpen, Building2, ClipboardList } from 'lucide-react';
import { createRecord, updateRecord } from '@/app/actions';
import { presentation, fieldLabels, tone } from '@/lib/presentation';
import type { ModuleKey } from '@/lib/modules';
import type { Row } from '@/lib/db';
import { useDialogMotion } from '@/lib/motion';
import { useToast } from '@/components/toasts';

type Option={value:string;label:string};
type Props={module:ModuleKey;label:string;fields:string[];records:Row[];options:Record<string,Option[]>;initialOpen:boolean;enrollment?:string;initialRecord?:number};
const icons={students:Users,lecturers:Users,faculties:Building2,departments:Building2,courses:BookOpen,enrollments:ClipboardList,grades:ClipboardList,announcements:FileText};
const format=(field:string,value:unknown)=>value==null||value===''?'—':field==='created_at'?String(value).slice(0,10):String(value);

function SelectionCheck({checked,mixed=false,onChange,label}:{checked:boolean;mixed?:boolean;onChange:()=>void;label:string}) {
 const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(ref.current)ref.current.indeterminate=mixed},[mixed]);
 return <input ref={ref} className="selection-check" type="checkbox" checked={checked} onChange={onChange} aria-label={label}/>;
}
function RecordRows({record:r,selected,expanded,onCheck,columns,open,toggleExpanded,action}:{record:Row;selected:boolean;expanded:boolean;onCheck:()=>void;columns:string[];open:()=>void;toggleExpanded:()=>void;action:React.ReactNode}) {
 return <>
  <tr className={selected?'row-selected':''}>
   <td><SelectionCheck label={'Select record '+r.id} checked={selected} onChange={onCheck}/></td>
   {columns.map((f,i)=><td key={f}>{f==='status'?<span className={'status-badge tone-'+tone(r[f])}><i/>{format(f,r[f])}</span>:i===0?<button className="record-link" onClick={open}>{format(f,r[f])}</button>:format(f,r[f])}</td>)}
   <td>{action}</td>
  </tr>
  <tr className="expanded-row" aria-hidden={!expanded}><td colSpan={columns.length+2}>
   <div className={'row-expand '+(expanded?'expanded':'')} inert={!expanded}><div><div className="row-expand-inner">
    {columns.map(f=><span key={f}><small>{fieldLabels[f]??f}</small><b>{format(f,r[f])}</b></span>)}
    <button className="hexbutton" onClick={toggleExpanded}>Collapse</button>
   </div></div></div>
  </td></tr>
 </>;
}
export default function ModulePage({module,label,fields,records,options,initialOpen,enrollment,initialRecord}:Props){
 const config=presentation[module], Icon=icons[module];
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('All statuses'),[sort,setSort]=useState(config.columns[0]),[ascending,setAscending]=useState(true);
 const [page,setPage]=useState(1),[size,setSize]=useState(10);
 const [category,setCategory]=useState('All departments');
 const initial=records.find(r=>r.id===initialRecord)??null;
 const [mode,setMode]=useState<'detail'|'edit'|'create'|null>(initialOpen?'create':initial?'detail':null),[selected,setSelected]=useState<Row|null>(initial);
 const [drawer,setDrawer]=useState(!!initial&&!initialOpen);
 const [rowMenu,setRowMenu]=useState<{record:Row;top:number;left:number}|null>(null);
 const [checked,setChecked]=useState<Set<number>>(new Set()),[expandedRows,setExpandedRows]=useState<Set<number>>(new Set());
 const [menuClosing,setMenuClosing]=useState(false);
 const menuTimer=useRef<ReturnType<typeof setTimeout>|null>(null), menuTrigger=useRef<HTMLElement|null>(null), menuRef=useRef<HTMLDivElement>(null);
 const [error,setError]=useState(''),[pending,start]=useTransition();
 const toast=useToast();
 const dialog=useDialogMotion(()=>{setMode(null);setError('');setDrawer(false)});
 useEffect(()=>{if(mode)dialog.show()},[mode,dialog.show]);
 useEffect(()=>{if(initialOpen)setMode('create');else if(initialRecord){const r=records.find(r=>r.id===initialRecord);if(r){setSelected(r);setDrawer(true);setMode('detail')}}},[initialOpen,initialRecord]);
 useEffect(()=>()=>{if(menuTimer.current)clearTimeout(menuTimer.current)},[]);
 const closeMenu=(restore=false)=>{
  setMenuClosing(true);
  if(menuTimer.current)clearTimeout(menuTimer.current);
  const finish=()=>{setRowMenu(null);setMenuClosing(false);if(restore)menuTrigger.current?.focus()};
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else menuTimer.current=setTimeout(finish,130);
 };
 useEffect(()=>{
  if(!rowMenu)return;
  menuRef.current?.querySelector<HTMLElement>('button')?.focus();
  const dismiss=(e:Event)=>{if(e.type==='keydown'){
   const key=(e as KeyboardEvent).key;
   if(key==='Escape'){e.preventDefault();closeMenu(true);return}
   if(key==='ArrowDown'||key==='ArrowUp'){e.preventDefault();const items=Array.from(menuRef.current?.querySelectorAll<HTMLElement>('button')??[]);const i=items.indexOf(document.activeElement as HTMLElement);items[(i+(key==='ArrowDown'?1:items.length-1))%items.length]?.focus()}return;
   }
   if(e.type==='pointerdown'&&(e.target as Element).closest('.floating-menu,.row-action'))return;
   closeMenu();
  };
  window.addEventListener('pointerdown',dismiss);window.addEventListener('keydown',dismiss);window.addEventListener('scroll',dismiss,true);window.addEventListener('resize',dismiss);
  return()=>{window.removeEventListener('pointerdown',dismiss);window.removeEventListener('keydown',dismiss);window.removeEventListener('scroll',dismiss,true);window.removeEventListener('resize',dismiss)};
 },[rowMenu]);
 const statuses=Array.from(new Set(records.map(r=>String(r.status??'')).filter(Boolean))).sort();
 const departments=Array.from(new Set(records.map(r=>String(r.department_name??'')).filter(Boolean))).sort();
 const matching=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return records.filter(r=>(!q||Object.values(r).join(' ').toLowerCase().includes(q))&&(filter==='All statuses'||r.status===filter)&&(category==='All departments'||r.department_name===category))
   .sort((a,b)=>{const x=a[sort]??'',y=b[sort]??'';return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true}))*(ascending?1:-1)});
 },[records,query,filter,category,sort,ascending]);
 const pages=Math.max(1,Math.ceil(matching.length/size)), safePage=Math.min(page,pages);
 const visible=matching.slice((safePage-1)*size,safePage*size);
 const open=(kind:'detail'|'edit'|'create',record:Row|null=null)=>{setDrawer(kind==='detail'||(kind==='edit'&&mode==='detail'));setSelected(record);setError('');setMode(kind)};
 const close=dialog.close;
 const submit=(form:FormData)=>start(async()=>{
  try {const result=mode==='edit'&&selected?await updateRecord(module,Number(selected.id),form):await createRecord(module,form);
   if(!result.ok){setError(result.error);return}
   toast(mode==='edit'?'Record updated.':'Record created.','success');close();
  }catch{setError('Could not save. Check required fields, unique values and related records.')}
 });
 const sortBy=(field:string)=>{if(sort===field)setAscending(!ascending);else{setSort(field);setAscending(true)}setPage(1)};
 const toggleCheck=(id:number)=>setChecked(old=>{const next=new Set(old);if(next.has(id))next.delete(id);else next.add(id);return next});
 const checkPage=()=>setChecked(old=>{const next=new Set(old),all=visible.every(r=>next.has(Number(r.id)));visible.forEach(r=>all?next.delete(Number(r.id)):next.add(Number(r.id)));return next});
 const toggleExpanded=(id:number)=>setExpandedRows(old=>{const next=new Set(old);if(next.has(id))next.delete(id);else next.add(id);return next});
 const exportSelected=()=>{
  const data=[fields,...records.filter(r=>checked.has(Number(r.id))).map(r=>fields.map(f=>r[f]))];
  const csv=data.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download=module+'-selection.csv';a.click();URL.revokeObjectURL(url);
 };
 const unique=(key:string)=>new Set(records.map(r=>r[key]).filter(Boolean)).size;
 const countStatus=(status:string)=>records.filter(r=>r.status===status).length;
 const summary: [string,string|number][] = module==='students'?[['Active students',countStatus('Active')],['Departments',unique('department_name')]]
  :module==='lecturers'?[['Departments',unique('department_name')],['Assigned staff',records.filter(r=>r.department_name).length]]
  :module==='faculties'?[['Departments',records.reduce((n,r)=>n+Number(r.department_count),0)]]
  :module==='departments'?[['Faculties',unique('faculty_name')],['Courses',records.reduce((n,r)=>n+Number(r.course_count),0)]]
  :module==='courses'?[['Departments',unique('department_name')]]
  :module==='enrollments'?[['Enrolled',countStatus('Enrolled')],['Statuses',unique('status')]]
  :module==='announcements'?[['Published',countStatus('Published')],['Drafts',countStatus('Draft')]]
  :[['Average mark',records.length?(records.reduce((n,r)=>n+Number(r.mark),0)/records.length).toFixed(1)+'%':'—'],['Pass rate',records.length?(records.filter(r=>Number(r.mark)>=50).length/records.length*100).toFixed(1)+'%':'—']];
 return <main className="workspace-page">
  <div className="workspace-heading"><div className="heading-identity"><span className="heading-icon"><Icon size={20}/></span><div><div className="eyeline">Workspace / {label}</div><h1>{label}</h1><p>{config.description}</p></div></div>
   <button className="hexprimary" onClick={()=>open('create')}><Plus size={16}/> Add {config.singular}</button>
  </div>
  <div className="module-summary">{[['Total records',records.length] as [string,number],...summary].map(([name,value],i)=><div key={name}><span>{name}</span><strong className={'summary-value summary-'+i}>{typeof value==='number'?value.toLocaleString():value}</strong></div>)}</div>
  {module==='faculties'&&<section className="directory-panel"><div className="directory-head"><div><h2>Academic structure</h2><p>Departments by faculty</p></div></div>
   <div className="faculty-grid">{records.map(r=><button className="faculty-tile" key={String(r.id)} onClick={()=>open('detail',r)}><Building2 size={17}/><b>{r.name}</b><span>{r.department_names||'No departments assigned'}</span></button>)}</div></section>}
  {module==='grades'&&<section className="directory-panel"><div className="directory-head"><div><h2>Mark distribution</h2><p>Recorded grades by score band</p></div></div>
   <div className="score-bands">{[['A',80,101],['B',70,80],['C',60,70],['D',50,60],['F',0,50]].map(([label,min,max],i)=>{const n=records.filter(r=>Number(r.mark)>=Number(min)&&Number(r.mark)<Number(max)).length;return <div key={label}><span>{label}</span><div><i style={{width:(n/Math.max(1,records.length)*100)+'%',background:['#a78bfa','#60a5fa','#34d399','#fbbf24','#f87171'][i]}}/></div><b>{n}</b></div>})}</div></section>}
  <section className="directory-panel">
   <div className="directory-head"><div><h2>{module==='grades'?'Grade ledger':module==='announcements'?'Announcement register':label+' directory'}</h2><p>{config.description}</p></div><span className="record-count">{records.length} records</span></div>
   <div className="directory-inner">
    <div className="directory-toolbar"><label className="search-field"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={'Search '+label.toLowerCase()+'...'} aria-label={'Search '+label}/></label>
     {statuses.length>0&&<select className="hexselect" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1)}} aria-label="Filter by status"><option>All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select>}
     {departments.length>0&&<select className="hexselect" value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}} aria-label="Filter by department"><option>All departments</option>{departments.map(s=><option key={s}>{s}</option>)}</select>}
     <span className="toolbar-spacer"/><span className="result-count">{matching.length} results</span>
    </div>
    {checked.size>0&&<div className="selection-bar"><span>{checked.size} selected</span><button className="hexbutton" onClick={exportSelected}><Download size={14}/> Export selected</button><button className="hexbutton" onClick={()=>setChecked(new Set())}>Clear selection</button></div>}
    <div className="directory-scroll"><table className="directory-table"><thead><tr><th><SelectionCheck label="Select visible records" checked={visible.length>0&&visible.every(r=>checked.has(Number(r.id)))} mixed={visible.some(r=>checked.has(Number(r.id)))&&!visible.every(r=>checked.has(Number(r.id)))} onChange={checkPage}/></th>{config.columns.map(f=><th key={f} aria-sort={sort===f?(ascending?'ascending':'descending'):'none'}><button onClick={()=>sortBy(f)}>{fieldLabels[f]??f}<span className="sort-indicator" key={sort===f?String(ascending):'idle'}>{sort===f?(ascending?<ArrowUp size={13}/>:<ArrowDown size={13}/>):<ArrowDownUp size={13}/>}</span></button></th>)}<th><span className="sr-only">Actions</span></th></tr></thead>
    <tbody key={safePage+'-'+size+'-'+sort+'-'+ascending} className="result-rows">{visible.map(r=><RecordRows key={String(r.id)} record={r} selected={checked.has(Number(r.id))} expanded={expandedRows.has(Number(r.id))}
     onCheck={()=>toggleCheck(Number(r.id))} columns={config.columns} open={()=>open('detail',r)} toggleExpanded={()=>toggleExpanded(Number(r.id))}
     action={<button className="row-action" aria-label={'Actions for '+config.singular+' '+r.id} aria-expanded={rowMenu?.record.id===r.id} onClick={e=>{menuTrigger.current=e.currentTarget;const b=e.currentTarget.getBoundingClientRect();if(rowMenu?.record.id===r.id){closeMenu();return}setMenuClosing(false);setRowMenu({record:r,left:Math.max(8,b.right-150),top:b.bottom+130>window.innerHeight?b.top-124:b.bottom+4})}}><Ellipsis size={17}/></button>}/>)}
     {!visible.length&&<tr><td colSpan={config.columns.length+2}><div className="empty-state"><Search size={20}/><b>No matching records</b><span>Adjust your search or filters to see more results.</span><button className="hexbutton" onClick={()=>{setQuery('');setFilter('All statuses');setCategory('All departments');setPage(1)}}>Clear filters</button></div></td></tr>}
    </tbody></table></div>
    <div className="pagination"><span>Showing {matching.length?(safePage-1)*size+1:0}–{Math.min(safePage*size,matching.length)} of {matching.length}</span>
     <div><label>Rows <select className="hexselect" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,20,50].map(n=><option key={n}>{n}</option>)}</select></label>
      <button className="row-action" disabled={safePage===1} onClick={()=>setPage(safePage-1)} aria-label="Previous page"><ChevronLeft size={16}/></button><span>{safePage} / {pages}</span><button className="row-action" disabled={safePage===pages} onClick={()=>setPage(safePage+1)} aria-label="Next page"><ChevronRight size={16}/></button></div>
    </div>
   </div>
  </section>
  {rowMenu&&<div ref={menuRef} className={'floating-menu '+(menuClosing?'is-closing':'')} role="menu" style={{top:rowMenu.top,left:rowMenu.left}}>
   <button role="menuitem" onClick={()=>{open('detail',rowMenu.record);setRowMenu(null)}}><FileText size={15}/> View details</button>
   <button role="menuitem" onClick={()=>{open('edit',rowMenu.record);setRowMenu(null)}}><Pencil size={15}/> Edit record</button>
   <button role="menuitem" onClick={()=>{toggleExpanded(Number(rowMenu.record.id));setRowMenu(null);menuTrigger.current?.focus()}}><ChevronDown size={15}/> Toggle row details</button>
  </div>}
  <dialog ref={dialog.ref} aria-labelledby="record-dialog-title" className={'hex-dialog record-dialog '+(drawer?'detail-drawer':'')} onClose={dialog.onClose} onCancel={dialog.onCancel} onClick={e=>{if(e.target===e.currentTarget)close()}}>
   {mode&&<><div className="dialog-heading"><div><div className="eyeline">{label}</div><h2 id="record-dialog-title">{mode==='detail'?'Record details':(mode==='edit'?'Edit ':'Add ')+config.singular}</h2><p>{mode==='detail'?'Review the information for this record.':'Complete the fields below to save the record.'}</p></div><button className="hexicon" onClick={close} aria-label="Close dialog"><X size={17}/></button></div>
    {mode==='detail'&&selected?<><div className="detail-grid">{['id',...fields].map(f=><div key={f}><span>{fieldLabels[f]??(f==='id'?'Record ID':f)}</span><b>{options[f]?.find(o=>o.value===String(selected[f]))?.label??format(f,selected[f])}</b></div>)}</div>
     <div className="dialog-footer"><button className="hexbutton" onClick={close}>Close</button><button className="hexprimary" onClick={()=>open('edit',selected)}><Pencil size={15}/> Edit record</button></div></>
    :<form onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
      <div className="form-grid">{fields.map(f=><label key={f}><span>{fieldLabels[f]??f}</span>
       {options[f]?<select name={f} required defaultValue={mode==='edit'?String(selected?.[f]??''):f==='enrollment_id'?(enrollment??''):''}><option value="">Select {String(fieldLabels[f]??f).toLowerCase()}</option>{options[f].map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
       :f==='body'?<textarea name={f} required maxLength={2000} defaultValue={mode==='edit'?String(selected?.[f]??''):''} rows={4}/>
       :f==='status'?<select name={f} required defaultValue={mode==='edit'?String(selected?.[f]??''):module==='students'?'Active':module==='enrollments'?'Enrolled':'Draft'}>{Array.from(new Set([...(module==='students'?['Active','Inactive']:module==='enrollments'?['Enrolled','Completed','Withdrawn']:['Draft','Published']),...statuses])).map(s=><option key={s}>{s}</option>)}</select>
       :<input name={f} required maxLength={2000} type={f==='mark'?'number':f==='email'?'email':'text'} min={f==='mark'?0:undefined} max={f==='mark'?100:undefined} step={f==='mark'?'any':undefined} defaultValue={mode==='edit'?String(selected?.[f]??''):''}/>}
      </label>)}</div>
      {error&&<p className="form-error" role="alert">{error}</p>}
      <div className="dialog-footer"><button type="button" className="hexbutton" onClick={close}>Cancel</button><button className="hexprimary" disabled={pending}>{pending&&<LoaderCircle className="loading-spinner" size={15}/>} {pending?'Saving…':'Save record'}</button></div>
     </form>}
   </>}
  </dialog>
 </main>
}
