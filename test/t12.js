const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:820,height:1100}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await ctx.route('**/*',r=>{const u=r.request().url();
 if(u.includes('supabase.min.js'))return r.fulfill({body:fs.readFileSync('test/fake-supabase.js','utf8'),contentType:'text/javascript'});
 if(u.startsWith('file:'))return r.continue(); if(u.includes('xlsx'))return r.fulfill({body:'',contentType:'text/javascript'}); return r.abort();});
const st=()=>p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('__fakedb'));return {files:Object.keys(d.files).length, withPath:d.rows.books.filter(b=>b.cover_path).length}});
const clean=()=>p.evaluate(()=>{['series-overlay','celebrate-el','shop-detail-overlay'].forEach(i=>{const o=document.getElementById(i); if(o) o.remove();});});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(500);
await p.fill('#login-overlay input[type=email]','h@x.com');await p.fill('#login-overlay input[type=password]','secret123');await p.click('#login-overlay .btn');await p.waitForTimeout(800);
await p.click('.tab >> text=إحصائياتي');await p.waitForTimeout(300);
const [fc]=await Promise.all([p.waitForEvent('filechooser'), p.click('text=استعادة من ملف')]);await fc.setFiles('/home/claude/raffi-private/raffi-import.json');await p.waitForTimeout(7000);
console.log('after import', await st());
// signed URLs fail, reload, then make an edit to trigger sync
await p.evaluate(()=>localStorage.setItem('__nosign','1'));
await p.evaluate(()=>indexedDB.deleteDatabase('raffi'));
await p.reload();await p.waitForTimeout(2500);await clean();
await p.click('.tab >> text=الأمنيات');await p.waitForTimeout(300);
await p.click('text=+ كتاب جديد للقائمة');await p.waitForTimeout(300);await p.fill('#shop-add-overlay input[type=text]','تجربة');await p.click('#shop-add-overlay >> text=أضيفيه للقائمة');await p.waitForTimeout(3000);
console.log('after failed links + edit', await st());
// recovery tool
await p.evaluate(()=>localStorage.removeItem('__nosign'));
await clean();await p.click('.tab >> text=إحصائياتي');await p.waitForTimeout(300);
const [fc2]=await Promise.all([p.waitForEvent('filechooser'), p.click('text=رجّعي الأغلفة من ملف')]);await fc2.setFiles('/home/claude/raffi-private/raffi-import.json');await p.waitForTimeout(6000);
console.log('toast', await p.$eval('#toast-el',e=>e.innerText).catch(()=>''));
console.log('after recovery', await st());
console.log(errs);await b.close();})();
