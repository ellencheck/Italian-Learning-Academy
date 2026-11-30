"use strict";
(()=>{
 const main=document.querySelector("main");
 if(!main||main.querySelector(".lesson-sidebar,.article-nav"))return;
 const hero=main.querySelector(".lesson-hero,.a2-hero,.b1-hero,.b2-hero,.c1-hero,.article-hero");
 const back=main.querySelector(".a2-back,.b1-back,.b2-back,.c1-back");
 const bottom=main.querySelector(".a2-navigation,.b1-navigation,.b2-navigation,.c1-navigation,.lesson-nav,.article-pagination");
 const sections=[...main.children].filter(el=>el.tagName==="SECTION"&&el.querySelector(":scope > h2"));
 if(sections.length<2)return;
 const entries=[];
 sections.forEach((section,i)=>{
   const h=section.querySelector(":scope > h2");
   let id=section.id;
   if(!id){id="lesson-section-"+(i+1);section.id=id;}
   const label=h.textContent.trim().replace(/\s+/g," ");
   if(label)entries.push({id,label});
 });
 if(entries.length<2)return;
 const sidebar=document.createElement("aside");
 sidebar.className="lesson-sidebar";
 const strong=document.createElement("strong");strong.textContent="Lesson map";sidebar.append(strong);
 entries.forEach(item=>{const a=document.createElement("a");a.href="#"+item.id;a.textContent=item.label;sidebar.append(a);});
 const layout=document.createElement("div");layout.className="lesson-layout";
 const content=document.createElement("div");content.className="lesson-main";
 [...main.children].forEach(el=>{
   if(el===hero||el===back||el===bottom)return;
   content.append(el);
 });
 layout.append(sidebar,content);
 if(bottom)main.insertBefore(layout,bottom);else main.append(layout);
})();
