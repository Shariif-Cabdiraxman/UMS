import type { Metadata } from 'next';
import './globals.css';
import './hexon.css';
import './workspace.css';
import './motion.css';
import AppShell from '@/components/app-shell';
import { ToastProvider } from '@/components/toasts';
import { rows } from '@/lib/db';
export const metadata: Metadata = { title: 'Campus / Enterprise', description: 'University administration workspace' };
export const dynamic='force-dynamic';
export default function RootLayout({children}:{children:React.ReactNode}) {
 const faculties=rows('SELECT f.name,count(s.id) AS total FROM faculties f LEFT JOIN departments d ON d.faculty_id=f.id LEFT JOIN students s ON s.department_id=d.id GROUP BY f.id ORDER BY total DESC').map(f=>({name:String(f.name),total:Number(f.total)}));
 const updates=rows("SELECT id,title,status FROM announcements WHERE status='Published' ORDER BY id DESC LIMIT 8").map(r=>({id:Number(r.id),title:String(r.title),status:String(r.status)}));
 return <html lang="en"><body><ToastProvider><AppShell faculties={faculties} updates={updates}>{children}</AppShell></ToastProvider></body></html>
}
