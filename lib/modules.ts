export const modules = {
 students:{label:'Students',table:'students',fields:['name','email','department_id','status']},
 lecturers:{label:'Lecturers',table:'lecturers',fields:['name','department_id']},
 faculties:{label:'Faculties',table:'faculties',fields:['name']},
 departments:{label:'Departments',table:'departments',fields:['name','faculty_id']},
 courses:{label:'Courses',table:'courses',fields:['code','name','department_id']},
 enrollments:{label:'Enrollments',table:'enrollments',fields:['student_id','course_id','term','status']},
 grades:{label:'Grades',table:'grades',fields:['enrollment_id','mark']},
 announcements:{label:'Announcements',table:'announcements',fields:['title','body','status']}
} as const;
export type ModuleKey=keyof typeof modules;
export const isModule=(s:string):s is ModuleKey=>Object.hasOwn(modules,s);
