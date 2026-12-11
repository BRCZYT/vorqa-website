const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),{profiles,withSocialLinks,wireStaticSite}=require(path.join(root,'shared/social-links.cjs'));
const files=['index.html','akademi.html','iletisim.html'];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.html'))files.push(path.relative(root,p));}}
for(const dir of ['tr','en','ar','vorqa-blog'])walk(path.join(root,dir));
let checked=0;
for(const file of files){const text=fs.readFileSync(file,'utf8');if(text.includes('https://formspree.io/'))continue;if(!text.includes('<footer'))continue;const footer=text.match(/<footer\b[\s\S]*?<\/footer>/i)[0];assert.equal((footer.match(/class="vorqa-social-links"/g)||[]).length,1,file);for(const [label,url] of profiles){assert(footer.includes(`href="${url}"`),file+' '+label);assert(footer.includes(`aria-label="${label}"`),file+' '+label);}for(const m of text.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi))JSON.parse(m[1]);checked++;}
assert.equal(wireStaticSite(root),0,'Social generation must be idempotent');
for(const [lang,base] of [['tr','akademi'],['en','academy'],['ar','academy']]){
 const hub=fs.readFileSync(`${lang}/${base}/index.html`,'utf8'),article=fs.readFileSync(`${lang}/${base}/beton-santrali-kapasite-hesaplama-2026-05-10/index.html`,'utf8');
 for(const text of [hub,article]){assert(!/Vorqa standard|Vorqa standart|معيار Vorqa|80\.3|80,3|28\+/.test(text),lang);assert(text.includes(`lang="${lang}"`));if(lang==='ar')assert(text.includes('dir="rtl"'));}
 assert(article.includes(lang==='tr'?'80,2':'80.2'));assert(article.includes('"dateModified":"2026-12-10"')||article.includes('"dateModified": "2026-12-10"'));
}
async function checkAPI(name,query){const {default:handler}=await import(require('node:url').pathToFileURL(path.join(root,'api',name)).href);let body;const res={setHeader(){},status(n){assert.equal(n,200);return this},send(s){body=s;return this}};await handler({query},res);assert(body?.includes('class="vorqa-social-links"'),name);for(const [,url] of profiles)assert(body.includes(url));assert(body.includes('href="/master.css"'));}
(async()=>{for(const lang of ['tr','en','ar']){await checkAPI('academy-hub.js',{lang,topic:'galvanizing-plants'});await checkAPI('academy-map.js',{lang});}console.log(`PASS: ${checked} static footers; 6 dynamic Academy responses; JSON-LD parsing; three-language truth/number checks; idempotent generation.`);})().catch(e=>{console.error(e);process.exitCode=1});
