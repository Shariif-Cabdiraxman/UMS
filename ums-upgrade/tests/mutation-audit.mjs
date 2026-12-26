import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const cached=join(process.env.LOCALAPPDATA??'','ms-playwright','chromium-1255','chrome-win64','chrome.exe');
const browser=await chromium.launch({headless:true,...(existsSync(cached)?{executablePath:cached}:{})});
const page=await browser.newPage();
const name='Audit faculty '+Date.now();
try {
 // This test targets the separate server started with CAMPUS_AUDIT=1 and an audit database.
 const response=await page.goto('http://127.0.0.1:3002/faculties',{waitUntil:'networkidle'});
 assert.equal(response?.headers()['x-campus-audit'],'isolated','Refusing to write outside the isolated audit server');
 await page.getByRole('button',{name:'Add faculty'}).click();
 await page.getByRole('dialog').getByLabel('Name',{exact:true}).fill(name);
 await page.getByRole('button',{name:'Save record'}).click();
 await page.getByText('Record created.').waitFor();
 await page.getByRole('textbox',{name:'Search Faculties'}).fill(name);
 await page.getByRole('button',{name:name,exact:true}).click();
 await page.getByRole('button',{name:'Edit record'}).click();
 await page.getByRole('dialog').getByLabel('Name',{exact:true}).fill(name+' updated');
 await page.getByRole('button',{name:'Save record'}).click();
 await page.getByText('Record updated.').waitFor();
 await page.getByRole('textbox',{name:'Search Faculties'}).fill(name+' updated');
 await page.getByRole('button',{name:name+' updated',exact:true}).waitFor();
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('textbox',{name:'Search Faculties'}).fill(name+' updated');
 await page.getByRole('button',{name:name+' updated',exact:true}).waitFor();
 await page.getByRole('button',{name:'Add faculty'}).click();
 await page.getByRole('dialog').getByLabel('Name',{exact:true}).fill(name+' updated');
 await page.getByRole('button',{name:'Save record'}).click();
 await page.getByRole('alert').filter({hasText:'Could not save'}).waitFor();
 await page.getByRole('button',{name:'Cancel'}).click();
 await page.getByRole('dialog').waitFor({state:'hidden'});
 console.log('PASS isolated create, edit, persistence and duplicate validation');
} finally {await browser.close()}
