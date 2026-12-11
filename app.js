// My Color Books Studio: PDF/image pages + blank canvas, drawing tools and PNG export.
const pageCanvas=document.getElementById('pageCanvas'), drawCanvas=document.getElementById('drawCanvas');
const pageCtx=pageCanvas.getContext('2d'), ctx=drawCanvas.getContext('2d');
const pageSelect=document.getElementById('pageSelect'), pageCount=document.getElementById('pageCount');
const customColor=document.getElementById('customColor'), colorCode=document.getElementById('colorCode');
let currentColor=customColor.value, brushSize=12, currentTool='brush', pdfDoc=null, imageSource=null, history=[], drawing=false, lastPoint=null;
const W=800,H=1100;
function blankPage(){pdfDoc=null;imageSource=null;pageSelect.disabled=true;pageSelect.innerHTML='<option>1</option>';pageCount.textContent='Blank page';document.getElementById('canvasTitle').textContent='Blank coloring page';drawPage();}
function drawPage(){
 pageCtx.fillStyle='#fff';pageCtx.fillRect(0,0,W,H);
 if(imageSource){const r=Math.min(W/imageSource.width,H/imageSource.height);const w=imageSource.width*r,h=imageSource.height*r;pageCtx.drawImage(imageSource,(W-w)/2,(H-h)/2,w,h);}
 else if(!pdfDoc){pageCtx.strokeStyle='#e9e9e9';pageCtx.lineWidth=2;pageCtx.strokeRect(22,22,W-44,H-44);}
 ctx.clearRect(0,0,W,H);history=[];saveHistory();
}
async function loadBook(url){try{if(!window.pdfjsLib){alert('PDF viewer load nahi hua. Internet connection check karein.');return;}pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const res=await fetch(url);if(!res.ok)throw Error('PDF file nahi mili.');const data=await res.arrayBuffer();pdfDoc=await pdfjsLib.getDocument({data}).promise;imageSource=null;pageSelect.disabled=false;pageSelect.innerHTML='';for(let i=1;i<=pdfDoc.numPages;i++){const o=document.createElement('option');o.value=i;o.textContent='Page '+i;pageSelect.appendChild(o);}pageCount.textContent=pdfDoc.numPages+' pages';document.getElementById('canvasTitle').textContent=url.replace('.pdf','').replaceAll('_',' ');await renderPdfPage(1);document.getElementById('studio').scrollIntoView({behavior:'smooth'});}catch(e){alert('PDF open nahi ho saki: '+e.message+'\\nGitHub par PDF aur index.html same folder (root) mein hon.');}}
async function renderPdfPage(n){if(!pdfDoc)return;const page=await pdfDoc.getPage(n);const viewport=page.getViewport({scale:1});const scale=Math.min(W/viewport.width,H/viewport.height);const v=page.getViewport({scale});pageCtx.fillStyle='#fff';pageCtx.fillRect(0,0,W,H);const x=(W-v.width)/2,y=(H-v.height)/2;await page.render({canvasContext:pageCtx,viewport:v,transform:[1,0,0,1,x,y]}).promise;ctx.clearRect(0,0,W,H);history=[];saveHistory();}
pageSelect.addEventListener('change',()=>renderPdfPage(Number(pageSelect.value)));
document.getElementById('blankBtn').addEventListener('click',()=>{blankPage();document.getElementById('studio').scrollIntoView({behavior:'smooth'});});
document.getElementById('fileInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(f.type==='application/pdf'){const url=URL.createObjectURL(f);loadBook(url);}else if(f.type.startsWith('image/')){const img=new Image();img.onload=()=>{pdfDoc=null;imageSource=img;pageSelect.disabled=true;pageCount.textContent='Image page';document.getElementById('canvasTitle').textContent=f.name;drawPage();document.getElementById('studio').scrollIntoView({behavior:'smooth'});};img.src=URL.createObjectURL(f);}else alert('PDF ya image file select karein.');});
function setColor(c){currentColor=c;customColor.value=c;colorCode.textContent=c.toUpperCase();}
customColor.addEventListener('input',e=>{currentColor=e.target.value;colorCode.textContent=currentColor.toUpperCase();});
document.getElementById('swatches').addEventListener('click',e=>{const b=e.target.closest('button[data-color]');if(b)setColor(b.dataset.color);});
document.querySelectorAll('.tool').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tool').forEach(x=>x.classList.remove('active'));b.classList.add('active');currentTool=b.dataset.tool;}));
document.getElementById('brushSize').addEventListener('input',e=>{brushSize=Number(e.target.value);document.getElementById('sizeValue').textContent=brushSize+' px';});
function point(e){const r=drawCanvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
function start(e){e.preventDefault();drawing=true;drawCanvas.setPointerCapture(e.pointerId);lastPoint=point(e);ctx.beginPath();ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineCap='round';ctx.lineJoin='round';}
function move(e){if(!drawing)return;e.preventDefault();const p=point(e);ctx.globalCompositeOperation=currentTool==='eraser'?'destination-out':'source-over';ctx.strokeStyle=currentColor;ctx.lineWidth=currentTool==='pencil'?Math.max(1,brushSize*.45):currentTool==='highlighter'?brushSize*2.2:currentTool==='marker'?brushSize*1.7:brushSize;ctx.globalAlpha=currentTool==='highlighter'?.22:currentTool==='pencil'?.75:currentTool==='marker'?.72:1;ctx.lineTo(p.x,p.y);ctx.stroke();lastPoint=p;}
function end(){if(!drawing)return;drawing=false;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';saveHistory();}
drawCanvas.addEventListener('pointerdown',start);drawCanvas.addEventListener('pointermove',move);drawCanvas.addEventListener('pointerup',end);drawCanvas.addEventListener('pointercancel',end);drawCanvas.addEventListener('pointerleave',end);
function saveHistory(){history.push(ctx.getImageData(0,0,W,H));if(history.length>25)history.shift();}
document.getElementById('undoBtn').addEventListener('click',()=>{if(history.length>1){history.pop();ctx.putImageData(history[history.length-1],0,0);}});
document.getElementById('clearBtn').addEventListener('click',()=>{if(confirm('Is page ki coloring clear karni hai?')){ctx.clearRect(0,0,W,H);saveHistory();}});
document.getElementById('downloadBtn').addEventListener('click',()=>{const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');o.drawImage(pageCanvas,0,0);o.drawImage(drawCanvas,0,0);const a=document.createElement('a');a.download='my-color-books-artwork.png';a.href=out.toDataURL('image/png');a.click();});
blankPage();
