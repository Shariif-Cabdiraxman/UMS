import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';

const dir=mkdtempSync(join(tmpdir(),'ums-seed-'));
const path=join(dir,'test.sqlite');
try {
  const workers=Array.from({length:6},()=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['--input-type=module','-e',"import './lib/db.ts'"],{
      env:{...process.env,CAMPUS_DATABASE_PATH:path},stdio:['ignore','ignore','pipe']
    });
    let error='';
    child.stderr.on('data',chunk=>error+=chunk);
    child.on('error',reject);
    child.on('exit',code=>code===0?resolve():reject(new Error(error)));
  }));
  await Promise.all(workers);
  const db=new DatabaseSync(path);
  try {
    assert.equal(db.prepare('SELECT count(*) AS n FROM faculties').get().n,5);
    assert.equal(db.prepare('SELECT count(*) AS n FROM students').get().n,60);
  } finally {db.close();}
  console.log('Concurrent seed verification passed.');
} finally {rmSync(dir,{recursive:true,force:true});}
