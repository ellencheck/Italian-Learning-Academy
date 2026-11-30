"use strict";
(()=>{
 const main=document.querySelector("main");
 if(!main||main.querySelector(".lesson-layout"))return;
 const hero=main.querySelector(".a2-hero,.b1-hero,.b2-hero,.c1-hero");
 const back=main.querySelector(".a2-back,.b1-back,.b2-back,.c1-back");
 const bottom=main.querySelector(".a2-navigation,.b1-navigation,.b2-navigation,.c1-navigation,.lesson-nav,.article-pagination");
 const sections=[...main.children].filter(el=>el.tagName==="SECTION"&&el.querySelector(":scope > h2")&&el!==hero);
 if(sections.length<2)return;
 const sidebar=document.createElement("aside");
 sidebar.className="lesson-sidebar";
 const title=document.createElement("strong");title.textContent="Lesson map";sidebar.append(title);
 sections.forEach((section,i)=>{
   const heading=section.querySelector(":scope > h2");
   if(!heading)return;
   if(!section.id)section.id="lesson-map-section-"+(i+1);
   const link=document.createElement("a");
   link.href="#"+section.id;
   link.textContent=i===0?"Learning goals":i+". "+heading.textContent.trim().replace(/\s+/g," ");
   sidebar.append(link);
 });
 const layout=document.createElement("div");layout.className="lesson-layout";
 const content=document.createElement("div");content.className="lesson-main";
 [...main.children].forEach(el=>{
   if(el===hero||el===back||el===bottom)return;
   content.append(el);
 });
 layout.append(sidebar,content);
 if(bottom)main.insertBefore(layout,bottom);else main.append(layout);
})();
