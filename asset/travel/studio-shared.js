/* Shared public utilities. No private rates, credentials or customer records. */
(function(root){"use strict";
 const site="https://travels.ransangroups.com",logo="/asset/travel/ransan-logo.png";
 // The script always lives in <project>/asset/travel/. Resolve from the
 // actual script URL, not the drive root or the public domain root.
 const base=(()=>{try{
  const src=typeof document!=="undefined"?document.currentScript?.src:"";
  if(src)return new URL("../../",src);
  const here=new URL(root.location?.href||site+"/");
  const match=here.pathname.match(/^(.*\/)(?:packages\/[^/]+|car-rental-chennai|airport-transfer-chennai)\/(?:index\.html)?$/i);
  if(match){here.pathname=match[1];here.search="";here.hash="";return here;}
  return new URL("./",here);
 }catch(_){return new URL(site+"/");}})();
 const localPath=path=>new URL(String(path??"").replace(/^\/+/, ""),base).href;
 const pagePath=path=>{const u=new URL(localPath(path));if(base.protocol==="file:"&&/\.html$/i.test(u.pathname)){const env=typeof getIndexEnvironment==="function"?getIndexEnvironment():"LIVE";u.searchParams.set("rsEnv",env==="TEST"?"TEST":"LIVE");}return u.href;};
 const home=(fragment="",query="")=>pagePath((base.protocol==="file:"?"index.html":"")+(query?("?"+query):"")+(fragment?("#"+String(fragment).replace(/^#/,"")):""));
 const canonicalPath=p=>site+"/"+String(p??"").replace(/^\/+/, "");
 const relativeAsset=v=>/^\/?asset\/[A-Za-z0-9_./% -]+(?:[?#][^\s]*)?$/i.test(v)&&!/(?:^|\/)\.{1,2}(?:\/|$)|%2e|%2f|%5c/i.test(v);
 const localAsset=v=>relativeAsset(v)?localPath(v):"";
 const navigation=v=>{const raw=String(v||"").trim();if(!raw)return home();if(raw.startsWith("#"))return raw;if(raw.startsWith("/")&&!raw.startsWith("//")){const parts=new URL(raw,site+"/"),path=parts.pathname.replace(/^\/+/, "");if(!path)return home(parts.hash,parts.search.slice(1));if(/^(?:privacy-policy|terms-and-conditions)\/?$/i.test(path))return canonicalPath(path)+parts.search+parts.hash;const hasPage=/^(?:packages\/[^/]+|car-rental-chennai|airport-transfer-chennai)\/$/.test(path);return pagePath(path+(base.protocol==="file:"&&hasPage?"index.html":"")+parts.search+parts.hash);}return raw;};
 const norm=v=>String(v??"").trim().toLowerCase(),str=v=>String(v??"");
 const slugify=v=>norm(v).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,85)||"holiday";
 const featured={ooty:"Ooty & Coonoor Weekend Escape",munnar:"Munnar & Alleppey Houseboat Special",tirupati:"Tirupati Darshan & Local Temple Tour",kodaikanal:"Kodaikanal – Princess of Hill Stations",goa:"Goa Beach & Leisure Getaway"};
 const slug=p=>Object.keys(featured).find(k=>norm(featured[k])===norm(p.package_name))||slugify(p.package_name+" "+p.city);
 const known=new Set(root.RS_STUDIO_PUBLISHED_PAGES||Object.keys(featured));
 const routePath=p=>known.has(slug(p))?"packages/"+slug(p)+"/":"packages/view/?package="+encodeURIComponent(slug(p));
 const route=p=>{const path=routePath(p);if(base.protocol!=="file:")return localPath(path);const [dir,query]=path.split("?");return pagePath(dir+"index.html"+(query?"?"+query:""));};
 const publicRoute=p=>canonicalPath(routePath(p));
 const matches=(p,f={},typeOf=x=>norm(x.package_type))=>((!f.type||f.type==="all"||typeOf(p)===f.type)&&(!f.destination||norm(p.city)===f.destination)&&(!f.budget||num(p.amount)>0&&num(p.amount)<=Number(f.budget))&&(!f.days||num(p.days)>0&&num(p.days)<=Number(f.days))&&(!f.people||!group(p)||num(p.people)===Number(f.people))&&(!f.theme||norm(p.theme)===f.theme));
 const money=v=>"₹"+(Number(v)||0).toLocaleString("en-IN",{maximumFractionDigits:2});
 const num=v=>Number(String(v??"").replace(/[^0-9.]/g,""))||0;
 const group=p=>norm(p.badge)==="group price";
 const basis=p=>group(p)?(num(p.people)===2?"per couple (2 adults)":"for "+num(p.people)+" adults"):"listed package price; confirm price basis";
 const price=p=>num(p.amount)>0?money(num(p.amount)):"Request a quote";
 const publicImage=v=>{try{const raw=str(v).trim();const u=new URL(raw,site+"/");return raw&&u.protocol==="https:"&&!u.username&&!u.password&&u.pathname!=="/"?u.href:site+logo;}catch(_){return site+logo;}};
 const image=v=>{const raw=str(v).trim(),local=localAsset(raw);if(local)return local;try{const u=new URL(raw,base);if(raw&&base.protocol==="http:"&&u.protocol==="http:"&&u.origin===base.origin&&u.pathname!=="/"&&!u.username&&!u.password)return u.href;}catch(_){}const url=publicImage(raw);if(url===site+logo)return localPath(logo);if(base.protocol==="file:"&&url.startsWith(site+"/asset/")&&relativeAsset(url.slice(site.length)))return localPath(url.slice(site.length));return url;};
 const safeURL=v=>{try{const raw=str(v).trim();if(!raw)return "";const local=localAsset(raw);if(local)return local;const u=new URL(raw,site+"/");return u.protocol==="https:"&&!u.username&&!u.password?u.href:"";}catch(_){return "";}};
 const esc=v=>str(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const lines=v=>str(v).split(/\s*\|\s*|\n+/).map(s=>s.trim()).filter(Boolean);
 const e=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=str(value);return n;};
 const button=(label,fn,cls="rst-btn")=>{const b=e("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
 const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
 const get=async action=>{const r=await apiFetch(action,{cache:"no-store"});if(!r.ok)throw Error("Server unavailable");const d=await r.json();if(!d.success)throw Error(d.message||d.error||"Request failed");return d;};
 const post=async(action,data={})=>{const r=await fetch(getRanSanApiUrl(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,env:getIndexEnvironment(),...data}),cache:"no-store"});if(!r.ok)throw Error("Server unavailable");const j=await r.json();if(!j.success)throw Error(j.message||"Request failed");return j;};
 const fromRecord=f=>({package_name:f.Package_Name,city:f.City,amount:f.Amount,days:f.Days,nights:f.Nights,people:f.People,description:f.Description,image:f.Image,includes:f.Includes,theme:f.Theme,pickup:f.Pickup,badge:f.Badge,itinerary:f.Itinerary,included:f.Included,excluded:f.Excluded,package_type:f.Package_Type});
 function download(blob,name){const url=URL.createObjectURL(blob),a=e("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 // Small self-contained, genuine PDF writer with standard fonts, page wrapping.
 // PDF text uses WinAnsi/ASCII; transliteration fallback for unsupported scripts.
 function pdf(title,sections,photo){
  const ascii=v=>str(v).replace(/₹/g,"Rs. ").replace(/[–—]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').normalize("NFKD").replace(/[^\x20-\x7E\n]/g," ").replace(/ +/g," ");
  const pstr=v=>ascii(v).replace(/[\\()]/g,"\\$&");
  let docs=[],commands=[],y=742;
  const text=(x,y,size,value,bold=false,color="0.09 0.16 0.25")=>commands.push("BT /"+(bold?"F2":"F1")+" "+size+" Tf "+color+" rg "+x+" "+y+" Td ("+pstr(value)+") Tj ET");
  function page(){if(commands.length)docs.push(commands.join("\n"));commands=[];y=735;commands.push("0.05 0.25 0.32 rg 0 785 595 57 re f");text(36,810,18,"RANSAN TRAVELS",true,"1 1 1");text(36,793,9,"HOLIDAY DESK  |  PORUR, CHENNAI / MUMBAI",false,"0.9 1 1");text(36,35,9,"RanSan Travels  |  "+site);text(525,35,9,String(docs.length+1));}
  function write(v,size,bold=false){const limit=Math.floor(515/(size*.54));for(const raw of ascii(v).split("\n")){let out="";for(const word of raw.split(/\s+/)){if(out&&out.length+word.length+1>limit){if(y<62)page();text(36,y,size,out,bold);y-=size+6;out="";}out+=(out?" ":"")+word;}if(y<62)page();text(36,y,size,out,bold);y-=size+6;}}
  page();write(title,19,true);y-=8;
  if(photo){const h=Math.min(205,515*photo.height/photo.width),w=h*photo.width/photo.height;commands.push("q "+w.toFixed(2)+" 0 0 "+h.toFixed(2)+" "+(36+(515-w)/2).toFixed(2)+" "+(y-h).toFixed(2)+" cm /Im1 Do Q");y-=h+18;}
  for(const section of sections){if(y<110)page();write(section[0],13,true);for(const l of Array.isArray(section[1])?section[1]:[section[1]])write(l,11);y-=8;}
  docs.push(commands.join("\n"));const objects=["<< /Type /Catalog /Pages 2 0 R >>","", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
  if(photo)objects.push("<< /Type /XObject /Subtype /Image /Width "+photo.width+" /Height "+photo.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length "+(photo.hex.length+1)+" >>\nstream\n"+photo.hex+">\nendstream");
  const kids=[];for(const stream of docs){const pi=objects.length+1;const si=pi+1;kids.push(pi+" 0 R");objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> "+(photo?"/XObject << /Im1 5 0 R >>":"")+" >> /Contents "+si+" 0 R >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");}
  objects[1]="<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+docs.length+" >>";let out="%PDF-1.4\n",offsets=[0];objects.forEach((o,i)=>{offsets.push(out.length);out+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});const xref=out.length;out+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";return new Blob([out],{type:"application/pdf"});
 }
 async function photoForPDF(url){try{const img=new Image();img.crossOrigin="anonymous";const loaded=await new Promise(resolve=>{let timer=setTimeout(()=>resolve(false),2500);img.onload=()=>{clearTimeout(timer);resolve(true);};img.onerror=()=>{clearTimeout(timer);resolve(false);};img.src=image(url);});if(!loaded)return null;const canvas=document.createElement("canvas"),factor=Math.min(1,1000/img.naturalWidth);canvas.width=Math.round(img.naturalWidth*factor);canvas.height=Math.round(img.naturalHeight*factor);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);const data=atob(canvas.toDataURL("image/jpeg",.72).split(",")[1]);return {width:canvas.width,height:canvas.height,hex:Array.from(data,c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join("")};}catch(_){return null;}}
 async function brochure(p,cfg){const custom=safeURL(cfg?.seo?.pages?.find(i=>i.slug===slug(p))?.brochure);if(custom){const a=e("a");a.href=custom;a.target="_blank";a.rel="noopener";a.click();return;}
  const photo=await photoForPDF(p.image);download(pdf(p.package_name, [["Trip details",p.city+" | "+p.days+" / "+p.nights+" | "+price(p)+" ("+basis(p)+")"],["Overview",p.description||"Contact RanSan Travels for details."],["Itinerary",lines(p.itinerary)],["Inclusions",lines(p.included||p.includes)],["Exclusions",lines(p.excluded).concat(["Air/train fare excluded unless explicitly included in your final quotation."])],["Contact",["Availability and final price subject to confirmation.",cfg?.contact?.locations||"Porur, Chennai / Mumbai",cfg?.contact?.phone||"918148610567",site]]],photo),slug(p)+"-brochure.pdf");}
 root.RanSanStudio={site,logo,base,localPath,pagePath,home,canonicalPath,navigation,publicImage,norm,str,slugify,slug,featured,known,route,routePath,publicRoute,matches,money,num,group,basis,price,image,safeURL,esc,lines,e,button,id,get,post,fromRecord,download,pdf,brochure};
 // Direct-file navigation preserves the explicit environment throughout nested pages.
 if(base.protocol==="file:"&&typeof document!=="undefined"&&document.querySelectorAll){
  document.querySelectorAll("a[href]").forEach(a=>{
   try{const raw=a.getAttribute("href");if(!raw||raw.startsWith("#"))return;const u=new URL(raw,root.location.href);if(u.href.startsWith(base.href)&&/\.html$/i.test(u.pathname))a.href=pagePath(u.href.slice(base.href.length));}catch(_){}
  });
 }
})(window);
