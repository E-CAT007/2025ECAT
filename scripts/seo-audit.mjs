import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const ROOT=process.cwd();
const BASE="https://e-cat007.github.io/2025ECAT/";
const PAGES=[
 ["index.html",BASE],["about-ecat.html",BASE+"about-ecat.html"],
 ["boards-and-classes.html",BASE+"boards-and-classes.html"],
 ["coaching-danrpur-hooghly.html",BASE+"coaching-danrpur-hooghly.html"],
 ["games.html",BASE+"games.html"],["learning-games.html",BASE+"learning-games.html"],
 ["privacy-policy.html",BASE+"privacy-policy.html"],
 ["ecat-subha-activities.html",BASE+"ecat-subha-activities.html"],
 ["ecat-subha-games.html",BASE+"ecat-subha-games.html"],
 ["ecat-prep-arcade.html",BASE+"ecat-prep-arcade.html"]
];
let passed=0;
const failures=[];
const check=(condition,message)=>condition?passed++:failures.push(message);
const read=file=>fs.readFileSync(path.join(ROOT,file),"utf8");
const find=(source,regex)=>[...source.matchAll(regex)];
const attr=(tag,name)=>{
 const pairs=tag.match(/[A-Za-z_:][A-Za-z0-9_:.-]*=(?:"[^"]*"|'[^']*')/g)||[];
 const item=pairs.find(x=>x.slice(0,x.indexOf("=")).toLowerCase()===name.toLowerCase());
 return item?item.slice(item.indexOf("=")+2,-1):"";
};
const docs=new Map();
const titles=new Set();
const descriptions=new Set();

for(const pair of PAGES){
 const file=pair[0];
 const url=pair[1];
 const html=read(file);
 docs.set(file,html);

 const titleTags=find(html,/<title\b[^>]*>([\s\S]*?)<\/title>/gi);
 const descriptionTags=find(html,/<meta\b[^>]*>/gi).filter(x=>/name=["']description["']/i.test(x[0]));
 const canonicalTags=find(html,/<link\b[^>]*>/gi).filter(x=>/rel=["']canonical["']/i.test(x[0]));
 const title=(titleTags[0]?.[1]||"").replace(/\s+/g," ").trim();
 const description=attr(descriptionTags[0]?.[0]||"","content");

 check(titleTags.length===1&&title.length>=20,file+": exactly one useful page title");
 check(descriptionTags.length===1&&description.length>=65&&description.length<=180,file+": one concise meta description");
 check(canonicalTags.length===1&&attr(canonicalTags[0]?.[0]||"","href")===url,file+": canonical matches live URL");
 check(!titles.has(title),file+": title is unique");
 check(!descriptions.has(description),file+": description is unique");
 titles.add(title);
 descriptions.add(description);

 const metaBy=(kind,key)=>{
  const tags=find(html,/<meta\b[^>]*>/gi).map(x=>x[0]);
  return tags.find(t=>t.includes(kind+'="'+key+'"')||t.includes(kind+"='"+key+"'"))||"";
 };
 const ogSite=metaBy("property","og:site_name");
 const ogTitle=metaBy("property","og:title");
 const ogDesc=metaBy("property","og:description");
 const ogUrl=metaBy("property","og:url");
 const ogImages=find(html,/<meta\b[^>]*>/gi).map(x=>x[0]).filter(t=>/property=["']og:image["']/i.test(t)).map(t=>attr(t,"content"));
 const widths=find(html,/<meta\b[^>]*>/gi).map(x=>x[0]).filter(t=>/property=["']og:image:width["']/i.test(t)).map(t=>attr(t,"content"));
 const heights=find(html,/<meta\b[^>]*>/gi).map(x=>x[0]).filter(t=>/property=["']og:image:height["']/i.test(t)).map(t=>attr(t,"content"));
 const twitterCard=metaBy("name","twitter:card");
 const twitterImage=metaBy("name","twitter:image");

 check(attr(ogSite,"content")==="ECAT Coaching Centre",file+": og:site_name");
 check(attr(ogTitle,"content")===title,file+": og:title");
 check(attr(ogDesc,"content")===description,file+": og:description");
 check(attr(ogUrl,"content")===url,file+": og:url");
 check(ogImages.length===2&&ogImages[0]===BASE+"assets/ecat-advertisement.jpg"&&ogImages[1]===BASE+"assets/ecat-advertisement.webp",file+": JPEG and WebP social images");
 check(widths.length===2&&widths.every(x=>x==="960")&&heights.length===2&&heights.every(x=>x==="640"),file+": both social images are 960×640");
 check(attr(twitterCard,"content")==="summary_large_image"&&attr(twitterImage,"content")===BASE+"assets/ecat-advertisement.jpg",file+": Twitter large-image card");
 check(/rel=["']apple-touch-icon["']/i.test(html)&&html.includes("assets/ecat-apple-touch-icon.png"),file+": Apple touch icon link");
 check(/rel=["']manifest["']/i.test(html)&&html.includes("manifest.webmanifest"),file+": web manifest link");
 check(/rel=["']icon["']/i.test(html)&&html.includes("assets/ecat-icon.svg"),file+": SVG favicon link");

 const imageTags=find(html,/<img\b[^>]*>/gi).map(x=>x[0]);
 const logos=imageTags.filter(t=>t.includes("ecat-logo-original.jpg"));
 if(logos.length)check(logos.every(t=>attr(t,"alt")==="ECAT Coaching Centre logo"),file+": logo alt uses primary brand");
 for(const tag of imageTags){
  check(Boolean(attr(tag,"loading")),file+": image loading hint");
  const hasAlt=/\balt=["'][^"']*["']/i.test(tag);
  const emptyAlt=/\balt=["']\s*["']/i.test(tag);
  const hidden=/aria-hidden=["']true["']/i.test(tag);
  check((hasAlt&&!emptyAlt)||hidden,file+": image has accessible alt or is explicitly decorative");
 }

 const blocks=find(html,/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
 check(blocks.length>0,file+": JSON-LD is present");
 const parsed=[];
 for(let i=0;i<blocks.length;i++){
  try{parsed.push(JSON.parse(blocks[i][1]));passed++;}
  catch{failures.push(file+": JSON-LD block "+(i+1)+" is invalid JSON");}
 }
 check(find(html,/<h1\b[^>]*>/gi).length===1,file+": exactly one H1");
 if(file!=="index.html"){
  check(parsed.some(x=>x["@type"]==="WebPage"||x["@type"]==="CollectionPage"),file+": WebPage or CollectionPage schema");
  check(parsed.some(x=>x["@type"]==="BreadcrumbList"),file+": BreadcrumbList schema");
 }
 if(file==="learning-games.html")check(parsed.some(x=>x["@type"]==="Quiz"),file+": Quiz schema");
 if(["games.html","ecat-subha-activities.html","ecat-subha-games.html","ecat-prep-arcade.html"].includes(file))
  check(parsed.some(x=>x["@type"]==="LearningResource"),file+": LearningResource schema");
}

const manifest=JSON.parse(read("manifest.webmanifest"));
check(manifest.name==="ECAT Coaching Centre"&&manifest.short_name==="ECAT"&&manifest.start_url==="./"&&manifest.scope==="./"&&manifest.display==="standalone","manifest identity and scope");
for(const icon of manifest.icons||[])check(fs.existsSync(path.join(ROOT,icon.src)),"manifest icon exists "+icon.src);
const apple=fs.readFileSync(path.join(ROOT,"assets/ecat-apple-touch-icon.png"));
check(apple.readUInt32BE(16)===180&&apple.readUInt32BE(20)===180,"Apple touch icon is a 180×180 PNG");

const build=read("scripts/build-social-image.mjs");
check(build.includes("sourceMetadata.width !== 960")&&build.includes("sourceMetadata.height !== 640")&&build.includes("outputMetadata.width !== 960")&&build.includes("outputMetadata.height !== 640"),"social build checks source and generated image dimensions");

const sitemap=read("sitemap.xml");
const locations=find(sitemap,/<loc>(.*?)<\/loc>/g).map(x=>x[1]);
check(locations.length===10&&PAGES.every(x=>locations.includes(x[1])),"sitemap includes exactly ten canonical pages");
check(!sitemap.includes("google560e3f82636d23c8")&&!sitemap.includes("(1).html"),"sitemap excludes Search Console and legacy duplicates");
const lastmods=find(sitemap,/<lastmod>(.*?)<\/lastmod>/g);
check(lastmods.length===10&&lastmods.every(x=>x[1]==="2027-01-01"),"sitemap lastmod dates");

const robots=read("robots.txt");
check(robots.includes("Sitemap: "+BASE+"sitemap.xml"),"robots sitemap URL is exact");
check(/User-agent:\s*\*[\r\n]+Allow:\s*\//i.test(robots)&&!/Disallow:\s*\/(assets|css|js)/i.test(robots),"robots does not block render assets");

const index=docs.get("index.html");
const indexSchemas=find(index,/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi).map(x=>JSON.parse(x[1]));
const org=indexSchemas.find(x=>x["@type"]==="EducationalOrganization");
check(org?.name==="ECAT Coaching Centre"&&org?.legalName==="Excellence Centre for Academic Transformation"&&org?.alternateName?.includes("ECAT")&&org?.alternateName?.includes("Excellence Centre for Academic Transformation"),"EducationalOrganization primary/legal/alternate names");
check(org?.employee?.some(x=>x.name==="Hiranmoy Chatterjee"&&/Doctor.*Lawyer.*Senior Guide.*Mentor/.test(x.jobTitle||"")&&/42\+ years/.test(x.description||""))&&org?.employee?.some(x=>x.name==="Subha Chatterjee"&&/Electrical Engineer.*Mentor/.test(x.jobTitle||"")),"faculty Person entities match visible biographies");
check(!JSON.stringify(org).includes("GeoCoordinates")&&!JSON.stringify(org).includes("aggregateRating"),"no guessed coordinates or ratings");
check(Boolean(org?.hasOfferCatalog)&&indexSchemas.some(x=>x["@type"]==="FAQPage"),"offer catalog and FAQ schema preserved");
const event=indexSchemas.find(x=>x["@type"]==="Event");
check(event?.startDate==="2027-01-02"&&event?.eventAttendanceMode==="https://schema.org/OfflineEventAttendanceMode"&&event?.location?.address?.postalCode==="712305","Danrpur Bengali-medium batch Event");

check(find(docs.get("ecat-subha-activities.html"),/<h1\b[^>]*>/gi).length===1&&read("assets/ecat-subha-activities.js").includes("Welcome to"),"Subha Activities has a single scripted welcome H1");

for(const [file,url] of PAGES){
 const html=docs.get(file);
 for(const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)){
  const value=match[1].trim();
  if(!value||value.startsWith("#")||/^(?:data:|https?:|mailto:|tel:|blob:|javascript:)/i.test(value))continue;
  const target=value.split(/[?#]/)[0];
  if(!target||target.endsWith("/"))continue;
  if(/\.(?:html|xml|webmanifest|png|svg|jpg|jpeg|webp|css|js)$/i.test(target))
   check(fs.existsSync(path.resolve(ROOT,target.replace(/^\.?\//,""))),file+": local resource exists "+value);
 }
 check(!/ECAT Coaching Center(?:\s|<)/i.test(html),file+": primary brand spells Centre");
}

console.log("Technical SEO audit: "+passed+" passed, "+failures.length+" failed.");
for(const f of failures)console.error("FAIL "+f);
assert.equal(failures.length,0,"Technical SEO audit failed.");
