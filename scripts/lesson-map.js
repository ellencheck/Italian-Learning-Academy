"use strict";
const buildLessonMap=()=>{
 const main=document.querySelector("main");
 if(!main||main.querySelector(".lesson-sidebar,.article-nav,.auto-lesson-map"))return;
 const hero=main.querySelector(".lesson-hero,.a2-hero,.article-hero");
 const candidates=[...main.querySelectorAll("h2")].filter(h=>!h.closest("header")&&!h.closest("nav"));
 const entries=[];
 candidates.forEach((h,i)=>{
  let target=h.closest("section,.a2-panel,.lesson-section,.article-section")||h.parentElement;
  if(!target||target===main)return;
  if(!target.id)target.id="lesson-topic-"+(i+1);
  const label=h.textContent.trim().replace(/\s+/g," ");
  if(label)entries.push({id:target.id,label});
 });
 if(entries.length<3)return;
 const map=document.createElement("aside");map.className="auto-lesson-map";map.innerHTML='<strong>Lesson map</strong><nav aria-label="Lesson contents"></nav>';
 const nav=map.querySelector("nav");
 entries.forEach((item,i)=>{const a=document.createElement("a");a.href="#"+item.id;a.textContent=(i+1)+". "+item.label;nav.append(a);});
 const layout=document.createElement("div");layout.className="auto-lesson-layout";
 const content=document.createElement("div");content.className="auto-lesson-content";
 const nodes=[...main.childNodes].filter(n=>n!==hero);
 nodes.forEach(n=>content.append(n));
 layout.append(map,content);
 if(hero&&hero.parentNode===main)hero.after(layout);else main.append(layout);
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",buildLessonMap,{once:true});else buildLessonMap();