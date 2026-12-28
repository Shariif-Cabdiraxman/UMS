import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const globalDb = globalThis as unknown as { campusDb?: DatabaseSync };
function open() {
  mkdirSync(join(process.cwd(), 'data'), { recursive: true });
  const db = new DatabaseSync(process.env.CAMPUS_DATABASE_PATH || join(process.cwd(), 'data', 'campus.sqlite'));
  db.exec('PRAGMA busy_timeout=10000');
  db.exec(`PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS faculties(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
  CREATE TABLE IF NOT EXISTS departments(id INTEGER PRIMARY KEY, name TEXT NOT NULL, faculty_id INTEGER NOT NULL REFERENCES faculties(id), UNIQUE(name,faculty_id));
  CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, department_id INTEGER NOT NULL REFERENCES departments(id), status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS lecturers(id INTEGER PRIMARY KEY, name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES departments(id));
  CREATE TABLE IF NOT EXISTS courses(id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES departments(id), lecturer_id INTEGER REFERENCES lecturers(id));
  CREATE TABLE IF NOT EXISTS enrollments(id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students(id), course_id INTEGER NOT NULL REFERENCES courses(id), term TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Enrolled', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(student_id,course_id,term));
  CREATE TABLE IF NOT EXISTS grades(id INTEGER PRIMARY KEY, enrollment_id INTEGER NOT NULL UNIQUE REFERENCES enrollments(id), mark REAL NOT NULL CHECK(mark BETWEEN 0 AND 100));
  CREATE TABLE IF NOT EXISTS announcements(id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Draft', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  CREATE INDEX IF NOT EXISTS enrollment_student ON enrollments(student_id);
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    // Check after acquiring the write lock so concurrent workers cannot seed twice.
    if (!(db.prepare('SELECT count(*) AS n FROM faculties').get() as {n:number}).n) {
      const faculties=['Science & Technology','Business & Economics','Humanities','Health Sciences','Law'];
      const f=db.prepare('INSERT INTO faculties(name) VALUES (?)'); faculties.forEach(n=>f.run(n));
      const d=db.prepare('INSERT INTO departments(name,faculty_id) VALUES (?,?)');
      ['Computer Science','Management','Languages','Public Health','Jurisprudence'].forEach((n,i)=>d.run(n,i+1));
      const l=db.prepare('INSERT INTO lecturers(name,department_id) VALUES (?,?)');
      ['Amina Yusuf','Omar Hassan','Hodan Ali','Farah Ahmed','Maryan Noor'].forEach((n,i)=>l.run(n,i+1));
      const c=db.prepare('INSERT INTO courses(code,name,department_id,lecturer_id) VALUES (?,?,?,?)');
      ['Data Structures','Principles of Management','Academic Writing','Public Health Basics','Introduction to Law'].forEach((n,i)=>c.run(['CS','BUS','ENG','HSC','LAW'][i]+'101',n,i+1,i+1));
      const s=db.prepare('INSERT INTO students(name,email,department_id,created_at) VALUES (?,?,?,?)');
      const en=db.prepare('INSERT INTO enrollments(student_id,course_id,term,created_at) VALUES (?,?,?,?)');
      const g=db.prepare('INSERT INTO grades(enrollment_id,mark) VALUES (?,?)');
      const names=['Amina Ahmed','Omar Ali','Hodan Yusuf','Farah Hassan','Maryan Noor','Ismail Abdi','Layla Omar','Khalid Musa','Hawa Aden','Yusuf Ibrahim','Nadia Osman','Ahmed Said'];
      for(let i=0;i<60;i++) {
        const dept=i%5+1, date=new Date(); date.setMonth(date.getMonth()-(i%6));
        const stamp=date.toISOString().slice(0,19).replace('T',' ');
        const id=Number(s.run(names[i%names.length]+(i>=12?' '+(i+1):''),'student'+(i+1)+'@campus.example',dept,stamp).lastInsertRowid);
        const eid=Number(en.run(id,dept,'2026/2027 · Semester 1',stamp).lastInsertRowid);
        if(i<45) g.run(eid,55+(i*7)%44);
      }
      const a=db.prepare('INSERT INTO announcements(title,body,status) VALUES (?,?,?)');
      a.run('Semester registration is open','Students can now register for courses.','Published');
      a.run('Library opening hours','Check the library schedule for exam preparation.','Published');
    }
    db.exec('COMMIT');
  } catch(e) { db.exec('ROLLBACK'); throw e; }
  return db;
}
export const db=globalDb.campusDb ?? (globalDb.campusDb=open());
export type Row = Record<string,string|number|null>;
export const rows=(sql:string)=>(db.prepare(sql).all() as Row[]).map(row=>({...row}));
const tables=new Set(['faculties','departments','students','lecturers','courses','enrollments','grades','announcements']);
export const count=(table:string)=>{
  if(!tables.has(table))throw new Error('Unknown table');
  return Number((db.prepare('SELECT count(*) AS n FROM '+table).get() as {n:number}).n);
};
