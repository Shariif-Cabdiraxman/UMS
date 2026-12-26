import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const cached=join(process.env.LOCALAPPDATA??'', 'ms-playwright','chromium-1255','chrome-win64','chrome.exe');
const browser=await chromium.launch({headless:true,...(existsSync(cached)?{executablePath:cached}:{})});
const page=await browser.newPage({viewport:{width:1920,height:1080}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const base=process.env.PREVIEW_URL??'http://127.0.0.1:3001';
await mkdir('test-results/hexon',{recursive:true});
const routes=['/','/students','/lecturers','/faculties','/departments','/courses','/enrollments','/grades','/announcements'];
try {
 for(const route of routes){
  const response=await page.goto(base+route,{waitUntil:'networkidle'});
  assert.equal(response?.status(),200,route);
  await page.getByRole('navigation',{name:'Main navigation'}).waitFor();
  if(route!=='/'){
   await page.getByRole('heading',{level:1}).waitFor();
   assert.equal(await page.locator('[aria-current="page"]').count(),1,route+' active navigation');
   assert.ok(await page.locator('.directory-table').isVisible(),route+' table');
  }
  await page.screenshot({path:'test-results/hexon/'+(route.slice(1)||'overview')+'.png',fullPage:true});
  if(route!=='/'){
   await page.getByRole('button',{name:/^Add /}).click();
   assert.ok(await page.getByRole('dialog').isVisible(),route+' create dialog');
   if(['/students','/grades','/announcements'].includes(route))await page.screenshot({path:'test-results/hexon/'+route.slice(1)+'-dialog.png'});
   await page.getByRole('button',{name:'Cancel',exact:true}).click();
   await page.getByRole('dialog').waitFor({state:'hidden'});
   const row=page.locator('.directory-table tbody tr').first();
   if(await row.getByRole('button',{name:/^Actions for /}).count()){
    await row.getByRole('button',{name:/^Actions for /}).click();
    await page.getByRole('menuitem',{name:'View details'}).click();
    await page.getByRole('button',{name:'Edit record'}).click();
    assert.ok(await page.getByRole('button',{name:'Save record'}).isVisible());
    await page.getByRole('button',{name:'Cancel',exact:true}).click();
    await page.getByRole('dialog').waitFor({state:'hidden'});
   }
   await page.getByRole('textbox',{name:/^Search /}).fill('no-matching-record-xyz');
   await page.getByText('No matching records').waitFor();
   await page.getByRole('button',{name:'Clear filters'}).click();
   await page.locator('.directory-table thead button').first().click();
   await page.locator('.directory-table thead button').first().click();
  }
  console.log('PASS '+route);
 }
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/students',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Toggle navigation'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).waitFor();
 await page.getByRole('link',{name:'Courses',exact:true}).click();
 await page.getByRole('heading',{name:'Courses',exact:true}).waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile overflow');
 await page.screenshot({path:'test-results/hexon/mobile-courses.png',fullPage:true});
 for(const route of routes){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile overflow '+route);
 }
 await page.waitForLoadState('networkidle');
 await page.getByRole('button',{name:'Toggle navigation'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS mobile navigation and no browser errors');
} finally {await browser.close()}
