const canvas = document.getElementById('paintCanvas');
const ctx = canvas.getContext('2d');
const drawingArea = document.getElementById('drawingArea');
let color = '#f15b78', brushSize = 12, erasing = false, drawing = false;
let history = [], lastPoint = null;

function resizeCanvas() {
  const rect = drawingArea.getBoundingClientRect();
  const old = document.createElement('canvas');
  old.width = canvas.width; old.height = canvas.height;
  if (canvas.width && canvas.height) old.getContext('2d').drawImage(canvas,0,0);
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.style.width = rect.width + 'px'; canvas.style.height = rect.height + 'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if (old.width && old.height) ctx.drawImage(old,0,0,rect.width,rect.height);
}
function saveHistory() {
  history.push(canvas.toDataURL());
  if (history.length > 20) history.shift();
}
function pointFromEvent(e) {
  const r = canvas.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
}
canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); saveHistory(); drawing = true; lastPoint = pointFromEvent(e);
  canvas.setPointerCapture(e.pointerId);
  ctx.beginPath(); ctx.arc(lastPoint.x,lastPoint.y,brushSize/2,0,Math.PI*2);
  ctx.fillStyle = erasing ? '#ffffff' : color; ctx.fill();
});
canvas.addEventListener('pointermove', e => {
  if (!drawing) return;
  e.preventDefault(); const p = pointFromEvent(e);
  ctx.beginPath(); ctx.moveTo(lastPoint.x,lastPoint.y); ctx.lineTo(p.x,p.y);
  ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=brushSize;
  ctx.strokeStyle=erasing?'#ffffff':color; ctx.stroke(); lastPoint=p;
});
function stopDraw(){drawing=false;lastPoint=null}
canvas.addEventListener('pointerup',stopDraw);
canvas.addEventListener('pointercancel',stopDraw);
canvas.addEventListener('pointerleave',e=>{if(e.buttons===0)stopDraw()});

document.getElementById('palette').addEventListener('click', e => {
  const swatch=e.target.closest('.swatch'); if(!swatch)return;
  color=swatch.dataset.color; erasing=false;
  document.querySelectorAll('.swatch').forEach(s=>s.classList.toggle('selected',s===swatch));
  document.getElementById('brushBtn').classList.add('active');
  document.getElementById('eraserBtn').classList.remove('active');
});
document.getElementById('brushSize').addEventListener('input',e=>{
  brushSize=Number(e.target.value);document.getElementById('sizeValue').value=brushSize;
});
document.getElementById('brushBtn').addEventListener('click',()=>{
  erasing=false;document.getElementById('brushBtn').classList.add('active');document.getElementById('eraserBtn').classList.remove('active');
});
document.getElementById('eraserBtn').addEventListener('click',()=>{
  erasing=true;document.getElementById('eraserBtn').classList.add('active');document.getElementById('brushBtn').classList.remove('active');
});
document.getElementById('undoBtn').addEventListener('click',()=>{
  const previous=history.pop();if(!previous)return;
  const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);const r=canvas.getBoundingClientRect();ctx.drawImage(img,0,0,r.width,r.height)};img.src=previous;
});
document.getElementById('clearBtn').addEventListener('click',()=>{
  if(confirm('Clear your coloring?')){saveHistory();ctx.clearRect(0,0,canvas.width,canvas.height)}
});
document.getElementById('downloadBtn').addEventListener('click',()=>{
  const base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
  const b=base.getContext('2d');b.fillStyle='white';b.fillRect(0,0,base.width,base.height);
  const svg=document.getElementById('sampleDrawing');
  const svgData=new XMLSerializer().serializeToString(svg);
  const svgBlob=new Blob([svgData],{type:'image/svg+xml;charset=utf-8'});
  const url=URL.createObjectURL(svgBlob);const img=new Image();
  img.onload=()=>{b.drawImage(img,0,0,base.width,base.height);b.drawImage(canvas,0,0);URL.revokeObjectURL(url);
    const a=document.createElement('a');a.download='my-coloring-artwork.png';a.href=base.toDataURL('image/png');a.click()};
  img.src=url;
});
document.getElementById('imageUpload').addEventListener('change',e=>{
  const file=e.target.files[0];if(!file)return;
  const reader=new FileReader();reader.onload=()=>{
    const img=new Image();img.onload=()=>{
      const svg=document.getElementById('sampleDrawing');svg.style.display='none';
      const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,canvas.width,canvas.height);
      const scale=Math.min(r.width/img.width,r.height/img.height);
      const w=img.width*scale,h=img.height*scale;
      ctx.drawImage(img,(r.width-w)/2,(r.height-h)/2,w,h);
    };img.src=reader.result;
  };reader.readAsDataURL(file);
});
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('mainNav').classList.toggle('open'));
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('mainNav').classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();
if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(drawingArea); else window.addEventListener('resize',resizeCanvas);
window.addEventListener('load',resizeCanvas);
