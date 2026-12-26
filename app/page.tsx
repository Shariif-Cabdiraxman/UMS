import { db, count, rows } from '@/lib/db';
import Console from '@/components/console';
export const dynamic='force-dynamic';
export default function Home(){
 const stats={students:count('students'),faculty:count('faculties'),courses:count('courses'),enrollments:count('enrollments')};
 const faculties=rows("SELECT f.name, count(s.id) AS total, count(CASE WHEN datetime(s.created_at)>=datetime('now','-30 days') THEN 1 END) AS days30, count(CASE WHEN datetime(s.created_at)>=datetime('now','-90 days') THEN 1 END) AS days90 FROM faculties f LEFT JOIN departments d ON d.faculty_id=f.id LEFT JOIN students s ON s.department_id=d.id GROUP BY f.id ORDER BY total DESC");
 const recent=rows('SELECT s.name,s.email,c.code,c.name AS course,e.status,e.created_at FROM enrollments e JOIN students s ON s.id=e.student_id JOIN courses c ON c.id=e.course_id ORDER BY e.created_at DESC,e.id DESC LIMIT 8');
 const monthly=rows("SELECT strftime('%Y-%m',created_at) AS month,count(*) AS total FROM enrollments GROUP BY month ORDER BY month");
 const grades=rows("SELECT CASE WHEN mark>=80 THEN 'A' WHEN mark>=70 THEN 'B' WHEN mark>=60 THEN 'C' WHEN mark>=50 THEN 'D' ELSE 'F' END AS grade,count(*) AS total FROM grades GROUP BY grade ORDER BY grade");
 const queue=rows("SELECT e.id,s.name AS title,c.code AS status FROM enrollments e JOIN students s ON s.id=e.student_id JOIN courses c ON c.id=e.course_id LEFT JOIN grades g ON g.enrollment_id=e.id WHERE g.id IS NULL ORDER BY e.id DESC LIMIT 7");
 const series=[
  rows("SELECT count(*) AS total FROM students GROUP BY date(created_at) ORDER BY date(created_at)"),
  rows("SELECT count(d.id) AS total FROM faculties f LEFT JOIN departments d ON d.faculty_id=f.id GROUP BY f.id ORDER BY f.id"),
  rows("SELECT count(c.id) AS total FROM departments d LEFT JOIN courses c ON c.department_id=d.id GROUP BY d.id ORDER BY d.id"),
  monthly
 ].map(series=>series.map(r=>Number(r.total)));
 return <Console stats={stats} faculties={faculties} recent={recent} monthly={monthly} grades={grades} announcements={queue} series={series}/>;
}
