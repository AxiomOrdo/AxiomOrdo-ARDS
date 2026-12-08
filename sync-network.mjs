import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.',import.meta.url));
const destinations=JSON.parse(readFileSync(new URL('./site-network.json',import.meta.url),'utf8'));
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let changed=0;
for(const file of readdirSync(root).filter(file => file.endsWith('.html'))){
 const path=new URL(file,import.meta.url);
 let html=readFileSync(path,'utf8'); const before=html;
 html=html.replace(/<!-- AxiomOrdo network:start -->[\s\S]*?<!-- AxiomOrdo network:end -->/g,'');
 html=html.replace(/<!-- AxiomOrdo related:start -->[\s\S]*?<!-- AxiomOrdo related:end -->/g,'');
 const depth=file.split('/').length-1;
 const css='../'.repeat(depth)+'network.css';
 if(!html.includes('data-network-style'))html=html.replace('</head>',`<link rel="stylesheet" data-network-style href="${css}"></head>`);
 const nav=`<!-- AxiomOrdo network:start --><nav class="ao-network" data-site-network="true" aria-label="AxiomOrdo network"><p>AxiomOrdo network</p><ul>${destinations.filter(item=>item.id!=='ards').map(item=>`<li><a href="${escape(item.href)}">${escape(item.label)}</a></li>`).join('')}</ul></nav><!-- AxiomOrdo network:end -->`;
 if(/<\/footer>/i.test(html))html=html.replace(/<\/footer>/i,nav+'</footer>');
 else html=html.replace('</body>',`<footer data-network-footer="true">${nav}</footer></body>`);
 const related = /^(specification|developer|governance)\.html$/.test(file) ? [
 ['Gate Zero: recorded evidence example','https://gate-zero.tech/verification.html'],
 ['Meriden: applied maritime resources','https://www.meridencompliance.com/resources/'],
 ['AxiomOrdo authority policy','https://www.axiomordo.com/company/authority-policy']
] : [];
 if(related.length){
 const section=`<!-- AxiomOrdo related:start --><section class="ao-related" data-related-resources="true" aria-label="Related resources"><h2>Applied examples and related resources</h2>${'ards'==='ards'?'<p>These are applied examples and supporting resources, not certification or endorsement.</p>':''}<ul>${related.map(([label,href])=>`<li><a href="${escape(href)}">${escape(label)}</a></li>`).join('')}</ul></section><!-- AxiomOrdo related:end -->`;
 html=html.replace(/<footer\b/i,section+'<footer');
 }
 if(html!==before){if(process.argv.includes('--check'))throw Error(`Network markup out of date: ${file}`);writeFileSync(path,html);changed++;}
}
console.log(`Network pages updated: ${changed}`);
