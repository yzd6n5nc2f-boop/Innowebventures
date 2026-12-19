import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

// Queued prose is outside Vite's import graph. Only due entries are merged into
// source collections, before both client and SSR builds, and retained for subsequent build checks in the disposable checkout.
export function releasedEntries(queue, now = Date.now()) {
  if (!Number.isFinite(now)) throw new Error('Invalid publication clock');
  return queue.entries.filter(({post}) => {
    const date = Date.parse(post.publishAt);
    if (!Number.isFinite(date)) throw new Error('Invalid release date: ' + post.slug);
    return date <= now;
  });
}
export async function buildScheduled() {
  const queue = JSON.parse(await readFile('editorial/2027-ai-series/queue.json', 'utf8'));
  const now = process.env.BLOG_PUBLICATION_NOW ? Date.parse(process.env.BLOG_PUBLICATION_NOW) : Date.now();
  const due = releasedEntries(queue, now);
  const paths = ['novemberPartnershipPosts.json','articleEvidence.json','internalLinks.json','pageMetadata.json','socialMetadata.json'].map(p=>'src/content/'+p);
  const originals = new Map(await Promise.all(paths.map(async p=>[p,await readFile(p,'utf8')])));
  const [posts,evidence,links,metadata,social] = paths.map(p=>JSON.parse(originals.get(p)));
  for (const entry of due) {
    const {post} = entry;
    const existing=posts.findIndex(p=>p.slug===post.slug);
    if(existing<0)posts.push(post);else posts[existing]=post;
    evidence.articles[post.slug]=entry.evidence;
    for (const id of entry.evidence.sourceIds) evidence.sources[id]=queue.sources[id];
    links.posts[post.slug]=entry.links;
    metadata['/blog/'+post.slug]=entry.metadata;
    social.images['/blog/'+post.slug]={image:post.image,alt:post.imageAlt,width:1536,height:1024,type:'image/png'};
  }
  try {
    for (const [i,value] of [posts,evidence,links,metadata,social].entries()) await writeFile(paths[i],JSON.stringify(value,null,2)+'\n');
    const result=spawnSync('npm',['run','build:site'],{stdio:'inherit',env:process.env});
    if(result.error)throw result.error;
    if(result.status!==0)throw new Error('Site build failed: '+result.status);
    // Persist a private build-time manifest for checks; never copy it into dist.
    await writeFile('.scheduled-build.json',JSON.stringify({now,released:due.map(e=>e.post.slug)},null,2));
    console.log(`Scheduled series: ${due.length} released; ${queue.entries.length-due.length} kept outside public output.`);
  } catch(error) {
    for(const [p,text] of originals)await writeFile(p,text);
    throw error;
  }
}
if(process.argv[1]?.endsWith('/build-scheduled.mjs'))await buildScheduled();
