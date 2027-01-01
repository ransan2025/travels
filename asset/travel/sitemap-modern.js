/* Search the local sitemap; every link remains crawlable and works without JS. */
(function(){
"use strict";
const input=document.getElementById("smSearch"),clear=document.getElementById("smClear"),count=document.getElementById("smCount"),empty=document.getElementById("smEmpty"),bar=document.getElementById("smSearchBar");
if(!input||!bar||!clear||!count||!empty)return;
const sections=Array.from(document.querySelectorAll(".sm-section[data-sm-section]"));
const normalize=value=>String(value||"").toLocaleLowerCase().normalize("NFKC").replace(/\s+/g," ").trim();
function apply(){
 const words=normalize(input.value).split(" ").filter(Boolean);let total=0;
 for(const section of sections){let visible=0;for(const li of section.querySelectorAll(".sm-grid > li")){
  const haystack=normalize(li.textContent+" "+li.querySelector("a")?.getAttribute("href")+" "+section.querySelector("h2")?.textContent);
  const show=words.every(w=>haystack.includes(w));li.hidden=!show;if(show){visible++;total++}
 }section.hidden=visible===0}
 count.textContent=total+" matching "+(total===1?"page or service":"pages and services");empty.hidden=total!==0;
}
bar.hidden=false;count.hidden=false;input.addEventListener("input",apply);clear.addEventListener("click",()=>{input.value="";apply();input.focus()});apply();
})();
