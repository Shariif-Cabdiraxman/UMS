'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { isModule, modules, type ModuleKey } from '@/lib/modules';

type Result={ok:true}|{ok:false;error:string};
function validatedValues(module:ModuleKey,form:FormData) {
 return modules[module].fields.map(f=>{
  const v=String(form.get(f)??'').trim();
  if(!v||v.length>2000) throw new Error('Every field is required and must be under 2000 characters.');
  if(f.endsWith('_id')||f==='mark') {
   const n=Number(v);
   if(!Number.isFinite(n)||(f==='mark'?n<0||n>100:!Number.isInteger(n)||n<1)) throw new Error('Enter a valid numeric value.');
   return n;
  }
  if(f==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error('Enter a valid email address.');
  return v;
 });
}
export async function createRecord(module:string,form:FormData):Promise<Result> {
 if(!isModule(module))return {ok:false,error:'Unknown module.'};
 let values:(string|number)[];
 try{values=validatedValues(module,form)}catch(e){return {ok:false,error:e instanceof Error?e.message:'Check the form fields.'}}
 const fields=modules[module].fields;
 try{db.prepare('INSERT INTO '+module+' ('+fields.join(',')+') VALUES ('+fields.map(()=>'?').join(',')+')').run(...values)}
 catch{return {ok:false,error:'Could not save. Check unique values and related records.'}}
 revalidatePath('/','layout');return {ok:true};
}
export async function updateRecord(module:string,id:number,form:FormData):Promise<Result> {
 if(!isModule(module)||!Number.isInteger(id)||id<1)return {ok:false,error:'Invalid record.'};
 let values:(string|number)[];
 try{values=validatedValues(module,form)}catch(e){return {ok:false,error:e instanceof Error?e.message:'Check the form fields.'}}
 const fields=modules[module].fields;
 try{
  const result=db.prepare('UPDATE '+module+' SET '+fields.map(f=>f+'=?').join(',')+' WHERE id=?').run(...values,id);
  if(!result.changes)return {ok:false,error:'Record not found.'};
 }catch{return {ok:false,error:'Could not save. Check unique values and related records.'}}
 revalidatePath('/','layout');return {ok:true};
}
