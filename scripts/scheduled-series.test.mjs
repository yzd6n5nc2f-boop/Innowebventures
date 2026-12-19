import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { releasedEntries } from './build-scheduled.mjs';
const queue=JSON.parse(await readFile('editorial/2027-ai-series/queue.json','utf8'));
test('five Tuesday releases are included only at or after their own UTC release boundary',()=>{
 assert.deepEqual(queue.entries.map(e=>e.post.publishAt.slice(0,10)),['2027-01-12','2027-01-19','2027-01-26','2027-02-02','2027-02-09']);
 for(const [i,e] of queue.entries.entries()){
  const time=Date.parse(e.post.publishAt);
  assert.equal(new Date(time).getUTCDay(),2);
  assert.equal(releasedEntries(queue,time-1).length,i);
  assert.equal(releasedEntries(queue,time).length,i+1);
 }
});
test('each article has four FAQs, checked inline citations, descriptive internal links and an image',async()=>{
 const meta=JSON.parse(await readFile('src/content/pageMetadata.json','utf8'));
 for(const e of queue.entries){
  assert.equal(e.evidence.faq.length,4);
  assert.ok(e.editorialNotes.length>=3);
  const external=e.links.body.filter(l=>l.to.startsWith('https:'));
  assert.equal(external.length,e.evidence.sourceIds.length);
  for(const id of e.evidence.sourceIds)assert.ok(external.some(l=>l.to===queue.sources[id].url));
  const internal=e.links.body.filter(l=>l.to.startsWith('/'));assert.ok(internal.length>=2&&internal.length<=5);
  for(const l of e.links.body){const section=e.post.sections.find(s=>(s.heading||'Introduction')===l.section);assert.ok(section.paragraphs[l.paragraph].includes(l.anchor));if(l.to.startsWith('/'))assert.ok(meta[l.to],l.to);}
  assert.ok(e.metadata.title.length<60&&e.metadata.description.length<155);
  await readFile('public'+e.post.image);
 }
});
test('built output contains no unreleased prose, URLs or routing entries',async()=>{
 const manifest=JSON.parse(await readFile('.scheduled-build.json','utf8'));
 const config=await readFile('dist/staticwebapp.config.json','utf8');
 const sitemap=await readFile('dist/sitemap.xml','utf8');const llms=await readFile('dist/llms.txt','utf8');
 const files=[];async function walk(dir){for(const f of await readdir(dir,{withFileTypes:true})){if(f.isDirectory())await walk(dir+'/'+f.name);else if(/\.(js|html|xml|txt|json)$/.test(f.name))files.push(dir+'/'+f.name);}}await walk('dist');
 const output=(await Promise.all(files.map(f=>readFile(f,'utf8')))).join('\n');
 for(const e of queue.entries){
  if(manifest.released.includes(e.post.slug)){
   assert.ok(config.includes('/blog/'+e.post.slug));assert.ok(sitemap.includes('/blog/'+e.post.slug));assert.ok(llms.includes('/blog/'+e.post.slug));
   const html=await readFile('dist/blog/'+e.post.slug+'/index.html','utf8');assert.ok(html.includes('data-external-citation'));assert.ok(html.includes('Frequently asked questions'));assert.ok(html.includes('By '));
  }else{
   assert.ok(!output.includes(e.post.slug),'Leaked URL: '+e.post.slug);
   assert.ok(!output.includes(e.post.sections[0].paragraphs[0]),'Leaked prose: '+e.post.slug);
  }
 }
});
