import { rows } from '@/lib/db';
export const dynamic='force-dynamic';
export function GET() {
 const data=rows('SELECT s.name,s.email,c.code,e.status,e.created_at FROM enrollments e JOIN students s ON s.id=e.student_id JOIN courses c ON c.id=e.course_id ORDER BY e.id DESC');
 const escapeCell=(value:unknown)=>{
  let text=String(value??'');
  // Prevent spreadsheet applications from interpreting exported values as formulas.
  if(/^[\s]*[=+\-@\t\r]/.test(text))text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
 };
 const csv=[['Student','Email','Course','Status','Date'],...data.map(r=>[r.name,r.email,r.code,r.status,r.created_at])].map(row=>row.map(escapeCell).join(',')).join('\n');
 return new Response(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="enrollments.csv"','Cache-Control':'no-store'}});
}
