import social from './shared/social-links.cjs';
import {labels,pathForIndustry,contactPath} from './industry-content.mjs';

const copy={
 tr:{menu:'Menüyü Aç / Kapat',copyright:'© 2026 VORQA GLOBAL — TÜM HAKLARI SAKLIDIR',location:'ANKARA, TÜRKİYE'},
 en:{menu:'Open / close menu',copyright:'© 2026 VORQA GLOBAL — ALL RIGHTS RESERVED',location:'ANKARA, TURKEY'},
 ar:{menu:'فتح / إغلاق القائمة',copyright:'© 2026 VORQA GLOBAL — جميع الحقوق محفوظة',location:'أنقرة، تركيا'}
};
export function industryHeader(item,lang){
 const l=labels[lang],c=copy[lang],home=`/${lang}/`,academy=`/${lang}/${lang==='tr'?'akademi':'academy'}/`;
 const links=`<a href="${home}">${l.home}</a><a href="${academy}">${l.academy}</a><a href="${contactPath(lang)}">${l.contact}</a>`;
 return `<header class="industry-header"><div class="industry-header-inner"><a class="industry-brand" href="${home}" aria-label="VORQA Global — ${l.home}"><img class="industry-logo" src="/brand_assets/vorqa_logo_white_cropped.png?v=20261017" alt="VORQA Global" width="720" height="195"></a><nav class="industry-nav" aria-label="${l.home}">${links}</nav><nav class="industry-languages" aria-label="${lang==='ar'?'اللغة':lang==='tr'?'Dil':'Language'}">${['tr','en','ar'].map(code=>`<a href="${pathForIndustry(item,code)}" lang="${code}" hreflang="${code}"${code===lang?' aria-current="page"':''}>${code.toUpperCase()}</a>`).join('')}</nav><details class="industry-mobile-menu"><summary aria-label="${c.menu}"><span></span><span></span><span></span></summary><nav aria-label="${c.menu}"><span class="industry-menu-brand" dir="ltr">VORQA GLOBAL</span>${links}<a href="${home}#industries">${l.industries}</a><a class="industry-button" href="${contactPath(lang)}">${l.quote} <span aria-hidden="true">${lang==='ar'?'←':'→'}</span></a></nav></details></div></header>`;
}
export function industryFooter(lang){
 const l=labels[lang],c=copy[lang],home=`/${lang}/`,academy=`/${lang}/${lang==='tr'?'akademi':'academy'}/`;
 return `<footer class="industry-footer"><div class="industry-wrap"><div class="industry-footer-top"><a href="${home}" aria-label="VORQA Global — ${l.home}"><img class="industry-logo" src="/brand_assets/vorqa_logo_white_cropped.png?v=20261017" alt="VORQA Global" width="720" height="195"></a><a class="industry-footer-academy" href="${academy}">${l.academy}</a>${social.socialLinks()}</div><div class="industry-footer-bottom"><span>${c.copyright}</span><span>${c.location}</span></div></div></footer>`;
}
