import { notFound } from 'next/navigation';
import { isModule, modules } from '@/lib/modules';
import { rows } from '@/lib/db';
import ModulePage from '@/components/module-page';
export const dynamic='force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{module:string}>;searchParams:Promise<{new?:string;enrollment?:string;record?:string}>}){
 const {module}=await params;
 if(!isModule(module)) notFound();
 const {new:open,enrollment,record}=await searchParams;
 const faculties=rows('SELECT id,name FROM faculties ORDER BY name');
 const departments=rows('SELECT id,name,faculty_id FROM departments ORDER BY name');
 const students=rows('SELECT id,name FROM students ORDER BY name');
 const courses=rows('SELECT id,code,name,department_id FROM courses ORDER BY code');
 const enrollments=rows('SELECT e.id,e.student_id,e.course_id FROM enrollments e ORDER BY e.id DESC');
 const lookup=(list:typeof faculties,id:unknown,key='name')=>list.find(r=>r.id===id)?.[key]??'';
 const enrollmentLabel=(id:unknown)=>{const e=enrollments.find(r=>r.id===id);return e?String(lookup(students,e.student_id))+' · '+String(lookup(courses,e.course_id,'code')):''};
 const records=rows('SELECT * FROM '+module+' ORDER BY id DESC').map(r=>{
  const e=module==='grades'?enrollments.find(e=>e.id===r.enrollment_id):r;
  return {...r,department_name:lookup(departments,r.department_id),faculty_name:lookup(faculties,r.faculty_id),
   student_name:lookup(students,e?.student_id),course_name:lookup(courses,e?.course_id,'code'),
   department_count:departments.filter(d=>d.faculty_id===r.id).length,course_count:courses.filter(c=>c.department_id===r.id).length,
   department_names:departments.filter(d=>d.faculty_id===r.id).map(d=>d.name).join(', ')};
 });
 const options:Record<string,{value:string;label:string}[]>={
  faculty_id:faculties.map(r=>({value:String(r.id),label:String(r.name)})),
  department_id:departments.map(r=>({value:String(r.id),label:String(r.name)+' · '+String(lookup(faculties,r.faculty_id))})),
  student_id:students.map(r=>({value:String(r.id),label:String(r.name)})),
  course_id:courses.map(r=>({value:String(r.id),label:String(r.code)+' · '+String(r.name)})),
  enrollment_id:enrollments.map(r=>({value:String(r.id),label:enrollmentLabel(r.id)}))
 };
 return <ModulePage key={module} module={module} label={modules[module].label} fields={[...modules[module].fields]} records={records} options={options} initialOpen={open==='1'} initialRecord={record&&/^\d+$/.test(record)?Number(record):undefined} enrollment={module==='grades'&&enrollment&&/^\d+$/.test(enrollment)?enrollment:undefined}/>;
}
