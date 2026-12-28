const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={name:"Мой первый сайт",bg:"#ffffff",accent:"#22D3EE",font:"Inter, Arial, sans-serif",nodes:[],selected:null,history:[],future:[],preview:false};
const uid=()=>Math.random().toString(36).slice(2,10);
const defaults={
 heading:{type:"heading",text:"Создавай что-то прекрасное",size:42,color:"#20212a",align:"left",weight:"800",margin:18},
 text:{type:"text",text:"Это твой новый сайт. Нажми на этот текст и напиши здесь что-нибудь своё. Меняй стиль, добавляй элементы и смотри результат в реальном времени.",size:16,color:"#626575",align:"left",margin:18},
 button:{type:"button",text:"Узнать больше",url:"#",size:14,color:"#08212a",bg:"#22D3EE",align:"left",margin:18},
 image:{type:"image",url:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",alt:"Изображение",width:100,margin:18},
 spacer:{type:"spacer",height:40},
 divider:{type:"divider",color:"#e5e6eb",margin:22},
 section:{type:"section",text:"Новая секция",bg:"#eff7f9",padding:24,margin:20}
};
function snapshot(){state.history.push(JSON.stringify({nodes:state.nodes,selected:state.selected,bg:state.bg,accent:state.accent,font:state.font}));if(state.history.length>60)state.history.shift();state.future=[]}
function restore(raw){const x=JSON.parse(raw);Object.assign(state,x);render()}
function add(type){snapshot();const n={id:uid(),...structuredClone(defaults[type])};state.nodes.push(n);state.selected=n.id;render();toast("Элемент добавлен")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function elementHTML(n,edit=false){let s="";const common=`class="${edit?"editor-node":""} ${edit&&state.selected===n.id?"selected":""}" data-id="${n.id}" data-label="${n.type}"`;
switch(n.type){case"heading":s=`<h1 ${common} style="font-size:${n.size}px;color:${n.color};text-align:${n.align};font-weight:${n.weight};margin-bottom:${n.margin}px">${esc(n.text)}</h1>`;break;
case"text":s=`<p ${common} style="font-size:${n.size}px;color:${n.color};text-align:${n.align};margin-bottom:${n.margin}px;line-height:1.7">${esc(n.text)}</p>`;break;
case"button":s=`<div ${common} style="text-align:${n.align};margin-bottom:${n.margin}px"><a class="site-button" href="${esc(n.url)}" style="font-size:${n.size}px;color:${n.color};background:${n.bg}">${esc(n.text)}</a></div>`;break;
case"image":s=`<div ${common} style="margin-bottom:${n.margin}px"><img src="${esc(n.url)}" alt="${esc(n.alt)}" style="width:${n.width}%"></div>`;break;
case"spacer":s=`<div ${common} style="height:${n.height}px"></div>`;break;
case"divider":s=`<hr ${common} style="border:0;border-top:1px solid ${n.color};margin:0 0 ${n.margin}px">`;break;
case"section":s=`<section ${common} style="background:${n.bg};padding:${n.padding}px;margin-bottom:${n.margin}px;border-radius:12px"><h2 style="margin:0;color:#252633;font-size:22px">${esc(n.text)}</h2><p style="color:#666;line-height:1.6;margin:10px 0 0">Добавь сюда элементы, чтобы оформить отдельный блок страницы.</p></section>`;break}
return s}
function isMobile(){return window.matchMedia("(max-width: 860px)").matches}
function openMobilePanel(which){if(!isMobile())return;const left=$("#leftPanel"),right=$("#rightPanel");left.classList.toggle("mobile-open",which==="left");right.classList.toggle("mobile-open",which==="right");$("#mobileBackdrop").classList.add("show");document.body.classList.add("drawer-open");$$(".mobile-dock button").forEach(b=>b.classList.toggle("active",b.dataset.mobilePanel===which||(which==="left"&&b.hasAttribute("data-mobile-layers"))))}
function closeMobilePanels(){ $("#leftPanel").classList.remove("mobile-open");$("#rightPanel").classList.remove("mobile-open");$("#mobileBackdrop").classList.remove("show");document.body.classList.remove("drawer-open");$$(".mobile-dock button").forEach(b=>b.classList.remove("active")) }
function renderCanvasAndLayers(){const c=$("#editorCanvas");c.style.background=state.bg;c.style.fontFamily=state.font;c.innerHTML=state.nodes.length?state.nodes.map(n=>elementHTML(n,true)).join(""):`<div style="text-align:center;padding:90px 20px;color:#a4a6b1"><div style="font-size:35px;margin-bottom:12px">✦</div><b style="color:#646777">Твой холст пока пуст</b><p style="font-size:12px">Добавь первый элемент с панели слева</p></div>`;
$$(".editor-node").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();state.selected=el.dataset.id;render();if(isMobile())openMobilePanel("right")}));
$("#layerCount").textContent=state.nodes.length===1?"1 элемент":state.nodes.length>=2&&state.nodes.length<=4?`${state.nodes.length} элемента`:`${state.nodes.length} элементов`;$("#layers").innerHTML=state.nodes.map(n=>`<div class="layer ${state.selected===n.id?"active":""}" data-layer="${n.id}"><span class="layer-icon">${({heading:"H",text:"¶",button:"▣",image:"▧",spacer:"↕",divider:"—",section:"▤"})[n.type]}</span><span class="layer-name">${esc(n.text||({image:"Изображение",spacer:"Отступ",divider:"Разделитель"}[n.type]))}</span><span class="layer-type">${n.type}</span></div>`).join("")||`<p class="muted">Здесь появятся добавленные элементы.</p>`;
$$(".layer").forEach(el=>el.onclick=()=>{state.selected=el.dataset.layer;render();if(isMobile())openMobilePanel("right")})}
function render(){renderCanvasAndLayers();
$("#emptyInspector").classList.toggle("hidden",!!selected());$("#inspector").classList.toggle("hidden",!selected());if(selected())renderInspector();
$("#siteBg").value=state.bg;$("#siteAccent").value=state.accent;$("#siteFont").value=state.font;$("#projectName").value=state.name}
function selected(){return state.nodes.find(n=>n.id===state.selected)}
function field(label,key,type="text",opts={}){let n=selected(),v=n[key]??"";if(type==="textarea")return `<label class="field">${label}<textarea data-prop="${key}">${esc(v)}</textarea></label>`;if(type==="select")return `<label class="field">${label}<select data-prop="${key}">${opts.values.map(([a,b])=>`<option value="${a}" ${v===a?"selected":""}>${b}</option>`).join("")}</select></label>`;return `<label class="field">${label}<input data-prop="${key}" type="${type}" value="${esc(v)}" ${opts.min!==undefined?`min="${opts.min}"`:""} ${opts.max!==undefined?`max="${opts.max}"`:""}></label>`}
function renderInspector(){let n=selected(),h=`<div class="inspector-title">${({heading:"Заголовок",text:"Текст",button:"Кнопка",image:"Изображение",spacer:"Отступ",divider:"Разделитель",section:"Секция"})[n.type]}</div>`;
if(["heading","text","section","button"].includes(n.type))h+=field("Содержимое","text","textarea");
if(n.type==="button")h+=field("Ссылка при нажатии","url");
if(n.type==="image"){h+=field("URL изображения","url")+field("Описание (alt)","alt")}
if(["heading","text","button"].includes(n.type))h+=field("Размер текста (px)","size","number",{min:8,max:100});
if(["heading","text"].includes(n.type))h+=field("Цвет текста","color","color");
if(n.type==="button")h+=field("Цвет текста","color","color")+field("Цвет кнопки","bg","color");
if(n.type==="image")h+=field("Ширина (%)","width","number",{min:10,max:100});
if(n.type==="spacer")h+=field("Высота (px)","height","number",{min:0,max:500});
if(n.type==="divider")h+=field("Цвет линии","color","color");
if(n.type==="section")h+=field("Фон секции","bg","color")+field("Внутренний отступ","padding","number",{min:0,max:100});
if(["heading","text","button"].includes(n.type))h+=field("Выравнивание","align","select",{values:[["left","Слева"],["center","По центру"],["right","Справа"]]});
if(["heading","text","button","image","divider","section"].includes(n.type))h+=field("Нижний отступ (px)","margin","number",{min:0,max:120});
h+=`<div class="field-row"><button class="secondary" id="moveUp">↑ Вверх</button><button class="secondary" id="moveDown">↓ Вниз</button></div><button class="danger-btn" id="deleteNode">Удалить элемент</button>`;
$("#inspector").innerHTML=h;$$("[data-prop]").forEach(inp=>{let historyCaptured=false;inp.addEventListener("focus",()=>{if(!historyCaptured){snapshot();historyCaptured=true}});inp.addEventListener("input",()=>{n[inp.dataset.prop]=inp.type==="number"?Number(inp.value):inp.value;renderCanvasAndLayers()});inp.addEventListener("change",()=>{historyCaptured=false})});
$("#deleteNode").onclick=()=>{snapshot();state.nodes=state.nodes.filter(x=>x.id!==n.id);state.selected=null;render()};
$("#moveUp").onclick=()=>move(n.id,-1);$("#moveDown").onclick=()=>move(n.id,1)}
function move(id,delta){let i=state.nodes.findIndex(n=>n.id===id),j=i+delta;if(j<0||j>=state.nodes.length)return;snapshot();[state.nodes[i],state.nodes[j]]=[state.nodes[j],state.nodes[i]];render()}
function cssForExport(){return `*{box-sizing:border-box}body{margin:0;background:${state.bg};font-family:${state.font};color:#20212a}.page{max-width:1100px;margin:0 auto;padding:56px 7%}.site-button{display:inline-block;padding:12px 19px;border-radius:7px;text-decoration:none}img{max-width:100%;height:auto;display:block;border-radius:8px}@media(max-width:600px){.page{padding:30px 6%}}`}
function siteHTML(){return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="${state.accent}"><title>${esc(state.name)}</title><link rel="stylesheet" href="style.css"></head><body><main class="page">${state.nodes.map(n=>elementHTML(n,false)).join("\n")}</main></body></html>`}
function preview(){const html=siteHTML().replace('<link rel="stylesheet" href="style.css">',`<style>${cssForExport()}</style>`);$("#previewFrame").srcdoc=html;$("#previewOverlay").classList.remove("hidden")}
function crc32(data){let c=-1;for(let i=0;i<data.length;i++){c^=data[i];for(let j=0;j<8;j++)c=(c>>>1)^(-(c&1)&0xedb88320)}return(c^-1)>>>0}
function zipStore(entries){const enc=new TextEncoder(),locals=[],centrals=[];let offset=0;for(const [name,content] of Object.entries(entries)){let nb=enc.encode(name),data=typeof content==="string"?enc.encode(content):content,crc=crc32(data),l=new Uint8Array(30+nb.length+data.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0,true);v.setUint16(8,0,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,nb.length,true);l.set(nb,30);l.set(data,30+nb.length);locals.push(l);let ce=new Uint8Array(46+nb.length),d=new DataView(ce.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(10,0,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,nb.length,true);d.setUint32(42,offset,true);ce.set(nb,46);centrals.push(ce);offset+=l.length}
let centralSize=centrals.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,centrals.length,true);d.setUint16(10,centrals.length,true);d.setUint32(12,centralSize,true);d.setUint32(16,offset,true);return new Blob([...locals,...centrals,end],{type:"application/zip"})}
function download(blob,name){let a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function projectData(){return JSON.stringify({format:"pagecraft-project",version:1,name:state.name,bg:state.bg,accent:state.accent,font:state.font,nodes:state.nodes},null,2)}
async function unzip(file){let b=await file.arrayBuffer(),v=new DataView(b),u=new Uint8Array(b),e=new TextDecoder();let end=-1;for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw Error("Не найден ZIP-архив");let count=v.getUint16(end+10,true),p=v.getUint32(end+16,true),out={};for(let k=0;k<count;k++){if(v.getUint32(p,true)!==0x02014b50)throw Error("Повреждён ZIP");let method=v.getUint16(p+10,true),size=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),name=e.decode(u.slice(p+46,p+46+nl));p+=46+nl+el+cl;if(name.endsWith("/"))continue;let ln=v.getUint16(off+26,true),le=v.getUint16(off+28,true),start=off+30+ln+le,raw=u.slice(start,start+v.getUint32(off+18,true));let data=method===0?raw:method===8?new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()):null;if(!data)throw Error("Неподдерживаемый метод сжатия");out[name]=data.length>0?e.decode(data):""}return out}
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
$$("[data-add]").forEach(b=>b.onclick=()=>{add(b.dataset.add);if(isMobile()){closeMobilePanels();openMobilePanel("right")}});
$("#startBlank").onclick=()=>{$("#welcome").classList.add("hidden");if(!state.nodes.length){add("heading");add("text");add("button")}};
$("#openExisting").onclick=$("#importBtn").onclick=()=>$("#zipInput").click();
$("#zipInput").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let z=await unzip(f),raw=z["project.json"];if(!raw)throw Error("В архиве нет project.json. Загрузи ZIP, скачанный из Pagecraft.");let p=JSON.parse(raw);if(p.format!=="pagecraft-project")throw Error("Это не проект Pagecraft");Object.assign(state,{name:p.name||"Импортированный проект",bg:p.bg||"#fff",accent:p.accent||"#22D3EE",font:p.font||"Inter, Arial, sans-serif",nodes:p.nodes||[],selected:null,history:[],future:[]});$("#welcome").classList.add("hidden");render();toast("Проект успешно загружен")}catch(err){toast(err.message)}e.target.value=""};
$("#saveBtn").onclick=()=>download(zipStore({"project.json":projectData(),"README.txt":"Проект Pagecraft. Для продолжения работы откройте ZIP в Pagecraft Studio на GitHub Pages."}),`${state.name.replace(/[^\wа-яё-]+/gi,"-")}-project.zip`);
$("#exportBtn").onclick=()=>download(zipStore({"index.html":siteHTML(),"style.css":cssForExport(),"README.txt":"Готовый статический сайт. Загрузите содержимое этой папки в репозиторий GitHub Pages."}),`${state.name.replace(/[^\wа-яё-]+/gi,"-")}-website.zip`);
$("#playBtn").onclick=preview;$("#mobilePlay").onclick=preview;$("#closePreview").onclick=()=>$("#previewOverlay").classList.add("hidden");
$$(".view-tab").forEach(b=>b.onclick=()=>{$$(".view-tab").forEach(x=>x.classList.toggle("active",x===b));$("#canvasShell").className="canvas-shell "+b.dataset.view});
$("#siteBg").oninput=e=>{snapshot();state.bg=e.target.value;render()};$("#siteAccent").oninput=e=>{snapshot();state.accent=e.target.value;render()};$("#siteFont").onchange=e=>{snapshot();state.font=e.target.value;render()};
$("#undoBtn").onclick=()=>{if(!state.history.length)return;state.future.push(JSON.stringify({nodes:state.nodes,selected:state.selected,bg:state.bg,accent:state.accent,font:state.font}));restore(state.history.pop())};
$("#redoBtn").onclick=()=>{if(!state.future.length)return;state.history.push(JSON.stringify({nodes:state.nodes,selected:state.selected,bg:state.bg,accent:state.accent,font:state.font}));restore(state.future.pop())};
$("#projectName").onchange=e=>state.name=e.target.value;
$("#editorCanvas").onclick=e=>{if(e.target.id==="editorCanvas"){state.selected=null;render()}};
$$("[data-mobile-panel]").forEach(b=>b.onclick=()=>openMobilePanel(b.dataset.mobilePanel));
$("[data-mobile-layers]").onclick=()=>{openMobilePanel("left");setTimeout(()=>$("#layers").scrollIntoView({behavior:"smooth",block:"start"}),100)};
$$("[data-close-panels]").forEach(b=>b.addEventListener("click",closeMobilePanels));
window.addEventListener("resize",()=>{if(!isMobile())closeMobilePanels()});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();$("#saveBtn").click()}if(e.key==="Escape")$("#previewOverlay").classList.add("hidden")});
render();