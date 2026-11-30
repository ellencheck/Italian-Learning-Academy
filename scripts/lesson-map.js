"use strict";
(()=>{
 const main=document.querySelector("main");
 if(!main||main.querySelector(".lesson-sidebar,.article-nav,.generated-lesson-sidebar"))return;
 const hero=main.querySelector(".lesson-hero,.a2-hero,.b1-hero,.b2-hero,.c1-hero,.article-hero");
 const back=main.querySelector(".a2-back,.b1-back,.b2-back,.c1-back");
 const bottom=main.querySelector(".a2-navigation,.b1-navigation,.b2-navigation,.c1-navigation,.lesson-nav,.article-pagination");
 const sections=[...main.children].filter(el=>el.tagName==="SECTION"&&el.querySelector(":scope > h2"));
 if(sections.length<2)return;
 const entries=[];
 sections.forEach((section,i)=>{
   const h=section.querySelector(":scope > h2");
   if(!h)return;
   if(!section.id)section.id="lesson-map-section-"+(i+1);
   const raw=h.textContent.trim().replace(/\s+/g," ");
   entries.push({id:section.id,label:raw});
 });
 if(entries.length<2)return;
 const sidebar=document.createElement("aside");
 sidebar.className="generated-lesson-sidebar";
 const title=document.createElement("strong");title.textContent="Lesson map";sidebar.append(title);
 entries.forEach((item,i)=>{
   const a=document.createElement("a");a.href="#"+item.id;
   a.textContent=i===0?"Learning goals":(i)+". "+item.label;
   sidebar.append(a);
 });
 const layout=document.createElement("div");layout.className="generated-lesson-layout";
 const content=document.createElement("div");content.className="generated-lesson-main";
 [...main.children].forEach(el=>{
   if(el===hero||el===back||el===bottom)return;
   content.append(el);
 });
 layout.append(sidebar,content);
 if(bottom)main.insertBefore(layout,bottom);else main.append(layout);
})();
