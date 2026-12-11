const fs = require('node:fs');
const path = require('node:path');

// Company-owned destinations verified in the social account handover, 2026-12-10.
const profiles = [
  ['LinkedIn','https://www.linkedin.com/company/122724032/','M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'],
  ['Instagram','https://www.instagram.com/vorqaglobal/','M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3a5 5 0 110 10 5 5 0 010-10zm0 2a3 3 0 100 6 3 3 0 000-6zm5.5-3a1.5 1.5 0 110 3 1.5 1.5 0 010-3z'],
  ['Facebook','https://www.facebook.com/vorqaglobal/','M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.5-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.25c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0022 12z'],
  ['YouTube','https://www.youtube.com/@vorqaglobal','M23 7s-.2-1.5-.8-2.1c-.8-.8-1.6-.8-2-.9C17.4 3.8 12 3.8 12 3.8s-5.4 0-8.2.2c-.4.1-1.2.1-2 .9C1.2 5.5 1 7 1 7S.8 8.8.8 10.6v1.7c0 1.8.2 3.6.2 3.6s.2 1.5.8 2.1c.8.8 1.8.8 2.2.9 1.6.2 8 .2 8 .2s5.4 0 8.2-.2c.4-.1 1.2-.1 2-.9.6-.6.8-2.1.8-2.1s.2-1.8.2-3.6v-1.7C23.2 8.8 23 7 23 7zM9.7 15V7.9l6.3 3.6-6.3 3.5z'],
  ['WhatsApp','https://wa.me/905400086772','M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.4-.2-2.9.8.8-2.9-.2-.4A8 8 0 1112 20zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2 0-.4-.1-.5.2l-.8.9c-.1.1-.3.2-.5 0a6.5 6.5 0 01-3.1-2.7c-.2-.3.2-.3.6-1.1.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3a2.3 2.3 0 00-.7 1.8c0 1 .8 2 .9 2.2.1.1 1.6 2.5 3.9 3.4 1.4.6 2 .6 2.8.5.4-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.6-.3z']
];
function socialLinks(){
  return '<nav class="vorqa-social-links" aria-label="VORQA social media">'+profiles.map(([name,url,icon])=>`<a class="vorqa-social-link" href="${url}" aria-label="${name}" title="${name}" target="_blank" rel="noopener noreferrer"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${icon}"/></svg></a>`).join('')+'</nav>';
}
function withSocialLinks(source){
  // Contact-form provider ownership is pending user verification; leave those pages untouched.
  if(source.includes('https://formspree.io/') || !source.includes('<footer'))return source;
  let out=source.replace(/<footer\b[\s\S]*?<\/footer>/gi,footer=>{
    if(/<nav class="vorqa-social-links"/.test(footer))return footer.replace(/<nav class="vorqa-social-links"[\s\S]*?<\/nav>/g,socialLinks());
    if(/<div class="ft-social"/.test(footer))return footer.replace(/<div class="ft-social"[\s\S]*?<\/div>/g,socialLinks());
    if(/<a class="industry-social"/.test(footer))return footer.replace(/<a class="industry-social"[\s\S]*?<\/a>/g,socialLinks());
    return footer.replace('</footer>',socialLinks()+'</footer>');
  });
  if(out.includes('</head>'))for(const href of ['/tokens.css','/master.css'])if(!out.includes(`href="${href}"`))out=out.replace('</head>',`<link rel="stylesheet" href="${href}"></head>`);
  return out.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,start,body,end)=>{
    try{const data=JSON.parse(body);function visit(v){if(!v||typeof v!=='object')return;if(v['@type']==='Organization')v.sameAs=profiles.slice(0,4).map(x=>x[1]);Object.values(v).forEach(x=>Array.isArray(x)?x.forEach(visit):visit(x));}visit(data);return start+JSON.stringify(data)+end;}catch{return all;}
  });
}
function wireStaticSite(root){
  const files=['index.html','akademi.html','iletisim.html'];
  function walk(dir){if(!fs.existsSync(dir))return;for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,entry.name);if(entry.isDirectory())walk(f);else if(entry.name.endsWith('.html'))files.push(path.relative(root,f));}}
  for(const dir of ['tr','en','ar','vorqa-blog'])walk(path.join(root,dir));
  let count=0;for(const name of files){const f=path.join(root,name);if(!fs.existsSync(f))continue;const old=fs.readFileSync(f,'utf8'),next=withSocialLinks(old);if(next!==old){fs.writeFileSync(f,next);count++;}}
  return count;
}
module.exports={profiles,socialLinks,withSocialLinks,wireStaticSite};
