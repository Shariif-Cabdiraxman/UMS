import type { ModuleKey } from './modules';
export const presentation:Record<ModuleKey,{singular:string;description:string;columns:string[];group?:string}> = {
 students:{singular:'student',description:'Student records and academic affiliations.',columns:['name','department_name','status','created_at'],group:'status'},
 lecturers:{singular:'lecturer',description:'Teaching staff and department assignments.',columns:['name','department_name'] ,group:'department_name'},
 faculties:{singular:'faculty',description:'Faculty directory and academic structure.',columns:['name','department_count'],group:undefined},
 departments:{singular:'department',description:'Departments and their parent faculties.',columns:['name','faculty_name','course_count'],group:'faculty_name'},
 courses:{singular:'course',description:'Course catalog and departmental ownership.',columns:['code','name','department_name'],group:'department_name'},
 enrollments:{singular:'enrollment',description:'Course registrations and enrollment status.',columns:['student_name','course_name','term','status','created_at'],group:'status'},
 grades:{singular:'grade',description:'Recorded marks and linked course enrollments.',columns:['student_name','course_name','mark'],group:undefined},
 announcements:{singular:'announcement',description:'Campus communications and publication status.',columns:['title','status','created_at'],group:'status'}
};
export const fieldLabels:Record<string,string>={name:'Name',email:'Email',department_id:'Department',faculty_id:'Faculty',student_id:'Student',course_id:'Course',enrollment_id:'Enrollment',created_at:'Created',department_name:'Department',faculty_name:'Faculty',student_name:'Student',course_name:'Course',department_count:'Departments',course_count:'Courses',mark:'Mark (%)',code:'Course code',term:'Term',status:'Status',title:'Title',body:'Message'};
export const tone=(value:unknown)=>{
 const s=String(value).toLowerCase();
 if(['active','enrolled','published','approved','completed'].includes(s))return 'success';
 if(['draft','pending','waiting','review'].includes(s))return 'warning';
 if(['failed','rejected','withdrawn','cancelled','inactive'].includes(s))return 'danger';
 return 'info';
};
