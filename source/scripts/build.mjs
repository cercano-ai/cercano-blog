import {spawnSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,readdir,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {parse,stringify} from 'yaml';
import {highlight} from './highlight.mjs';

const preview = process.argv.includes('--drafts');
const dest = preview ? '.preview' : 'out';
const config = parse(await readFile('SiteConfig.yml','utf8'));
const base = new URL(preview ? 'http://127.0.0.1:8435/' : config.baseUrl);
config.baseUrl=base.origin;
config.sitemap={baseUrl:base.href};
const basePath=config.basePath=base.pathname.replace(/\/$/,'');
const absolute = url => new URL(url.slice(1),base);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date = new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const posts = [];
for (const file of await readdir('posts')) {
  if (!file.endsWith('.md')) continue;
  const slug = path.basename(file,'.md');
  const source = (await readFile('posts/'+file,'utf8')).replaceAll('\r\n','\n');
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug==='assets') throw Error('Invalid filename or front matter in '+file);
  const meta = parse(match[1]);
  if (typeof meta.draft !== 'boolean') throw Error(file+' needs draft: true or false');
  if (meta.draft && !preview) continue;
  for (const key of ['title','description','topic','author','published']) {
    if (typeof meta[key] !== 'string' || !meta[key].trim()) throw Error(file+' needs '+key);
  }
  const day = new Date(meta.published);
  if (day.toISOString().slice(0,10)!==meta.published) throw Error('Expected YYYY-MM-DD in '+file);
  if (meta.cover && (!/^\/assets\/[\w.-]+$/.test(meta.cover) || !meta.coverAlt)) throw Error('Invalid cover or missing coverAlt in '+file);
  posts.push({...meta,day,displayDate:date.format(day),url:'/'+slug+'/',body:match[2]});
}
posts.sort((a,b)=>b.day-a.day || a.url.localeCompare(b.url));

function listing(p,lead) {
  const title = lead ? 'h1' : 'h3';
  const art = lead && p.cover ? `<img src="${basePath}${escape(p.cover)}" alt="${escape(p.coverAlt)}">` : '';
  return `<a class="${lead?'lead':'row'}" href="${basePath}${p.url}"><div><p class="eyebrow">${p.draft?'Draft · ':''}${escape(p.topic)} · <time datetime="${p.published}">${p.displayDate}</time></p><${title}>${escape(p.title)}</${title}><p class="summary">${escape(p.description)}</p>${lead?'<span class="read">Read post</span>':''}</div>${art}</a>`;
}
function home() {
  if (!posts.length) return '<div class="empty"><h1>Cercano Blog</h1><p>Our first post is in the works. <a href="https://developer.cercloud.ai/">Explore the documentation</a></p></div>';
  return '<div>'+listing(posts[0],true)+'</div>' + (posts.length>1 ? '\n\n<section><h2>More posts</h2>'+posts.slice(1).map(p=>listing(p,false)).join('')+'</section>' : '');
}
function feed() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Cercano Blog</title><link>${base}</link><description>Notes on building Cercano, routing models, and running AI agents locally.</description>
${posts.filter(p=>!p.draft).map(p=>{
    const url=absolute(p.url);
    return `<item><title>${escape(p.title)}</title><description>${escape(p.description)}</description><link>${url}</link><guid>${url}</guid><pubDate>${p.day.toUTCString()}</pubDate></item>`;
  }).join('\n')}
</channel></rss>`;
}
function code(match,lang,html) {
  const text=html.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&');
  const result=highlight(text,lang);
  return result===null ? match : `<code class="hljs language-${lang}">${result}</code>`;
}
await mkdir('.tools',{recursive:true});
const stage=await mkdtemp(path.resolve('.tools/site-'));
try {
  await writeFile(path.join(stage,'SiteConfig.yml'),stringify(config));
  for (const name of ['templates','content']) await cp(name,path.join(stage,name),{recursive:true});
  const pages=[{kind:'home',title:'Home',description:'Notes on building Cercano, routing models, and running AI agents locally.',url:'/',body:home()},...posts];
  for (const {url,body,day,...fields} of pages) {
    const folder=path.join(stage,'content',url);
    await mkdir(folder,{recursive:true});
    const metadata=Object.entries(fields).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n');
    await writeFile(path.join(folder,'index.md'),`---\n${metadata}\n---\n\n${body}\n`);
  }
  const run=spawnSync(path.resolve('.tools/bin/chloroplast'),['build'],{cwd:stage,stdio:'inherit'});
  if (run.status!==0) throw run.error || Error('Chloroplast failed');
  const out=path.join(stage,'out');
  for (const page of pages) {
    const file=path.join(out,page.url,'index.html');
    let html=(await readFile(file,'utf8')).replace(/<code class="language-([\w-]+)">([\s\S]*?)<\/code>/g,code);
    // Chloroplast's automatic named anchors would nest links inside the index cards.
    if (page.kind==='home') html=html.replace(/<a name="[^"]*"><\/a>/g,'');
    const head=preview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${absolute(page.url)}">`;
    html=html.replace('</head>',head+'\n</head>');
    await writeFile(file,html);
  }
  await writeFile(path.join(out,'feed.xml'),feed());
  await writeFile(path.join(out,'.nojekyll'),'');
  await rm(dest,{recursive:true,force:true});
  await rename(out,dest);
} finally {
  await rm(stage,{recursive:true,force:true});
}
