export function normalizeProperty(input) {
 const out={}; if(!input || typeof input!=='object')return out;
 for(const key of ['name','location','description','contact','roomType']) {
  if(typeof input[key]==='string')out[key]=input[key].trim().slice(0,key==='description'?1600:180);
 }
 if(input.price!=='' && input.price!=null && Number.isFinite(Number(input.price)) && Number(input.price)>=0)out.price=Number(input.price);
 if(Array.isArray(input.amenities))out.amenities=[...new Set(input.amenities.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,60)).filter(Boolean))].slice(0,12);
 return out;
}
export function completeness(p){return Math.round([p.name,p.location,p.description,p.roomType,p.price!==undefined && p.price!=='',p.contact,p.amenities?.length].filter(Boolean).length/7*100);}
const escape=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function exportProperty(input){
 const p=normalizeProperty(input); if(!p.name || !p.location)throw new Error('Please add a property name and location before downloading.');
 const contact=p.contact||''; const url=/^https:\/\//i.test(contact)?contact:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)?'mailto:'+contact:/^\+?[\d\s()-]{7,25}$/.test(contact)?'tel:'+contact.replace(/[^\d+]/g,''):'';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(p.name)} · ${escape(p.location)}</title><meta name="description" content="${escape(p.description)}"><style>*{box-sizing:border-box}body{margin:0;color:#233f32;background:#f7f9f4;font:18px/1.7 system-ui}header,main,footer{max-width:1100px;margin:auto;padding:32px}header{display:flex;justify-content:space-between}h1{font:clamp(56px,9vw,110px)/1.05 Georgia;margin:20px 0}h2{font:40px Georgia}.hero{padding:65px 32px 100px;min-height:55vh}.eyebrow{letter-spacing:.16em;text-transform:uppercase;font-size:14px}.description{max-width:680px}.rooms{border-top:1px solid #ccd6cb;padding:50px 0}.tag{display:inline-block;border:1px solid #cad5c9;border-radius:30px;padding:8px 18px;margin:6px}.contact{display:inline-block;background:#244b37;color:white;padding:14px 24px;border-radius:30px;text-decoration:none}footer{border-top:1px solid #ccd6cb;font-size:14px}</style></head><body><header><strong>${escape(p.name)}</strong><span>${escape(p.location)}</span></header><main><section class="hero"><p class="eyebrow">A place to slow down</p><h1>${escape(p.name)}</h1><p class="description">${escape(p.description||'Welcome to our little corner of '+p.location+'.')}</p>${url?`<a class="contact" href="${escape(url)}">Enquire about your stay</a>`:''}</section><section class="rooms"><p class="eyebrow">Make yourself at home</p><h2>${escape(p.roomType||'Your stay')}</h2>${p.price!==undefined?`<p>From ฿${escape(p.price.toLocaleString('en-US'))} / night</p>`:''}<div>${(p.amenities||[]).map(a=>`<span class="tag">${escape(a)}</span>`).join('')}</div></section>${contact?`<section class="rooms"><h2>Let’s plan your visit.</h2><p>${escape(contact)}</p></section>`:''}</main><footer>${escape(p.name)} · Made with EchoTrio</footer></body></html>`;
}

// Inputs keep their raw text while a person is typing. Normalize at export.
export function editProperty(previous, fields){
 const next={...previous,...normalizeProperty(fields)};
 for(const key of ['name','location','description','contact','roomType']){
  if(typeof fields[key]==='string')next[key]=fields[key].slice(0,key==='description'?1600:180);
 }
 return next;
}
