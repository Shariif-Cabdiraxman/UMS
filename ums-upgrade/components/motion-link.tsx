'use client';
import { createContext, useContext } from 'react';
import Link from 'next/link';
export const MotionNavigation=createContext<((href:string)=>void)|null>(null);
export default function MotionLink({href,children,className,onClick}:{href:string;children:React.ReactNode;className?:string;onClick?:()=>void}) {
 const navigate=useContext(MotionNavigation);
 return <Link href={href} className={className} onClick={onClick} onNavigate={e=>{if(navigate){e.preventDefault();navigate(href)}}}>{children}</Link>;
}
