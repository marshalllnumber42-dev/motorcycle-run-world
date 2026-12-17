(() => {
const state={speed:0,distance:0,steer:0,gas:false,brake:false,left:false,right:false};
const bike=document.querySelector('#bike'),rig=document.querySelector('#camera-rig'),traffic=document.querySelector('#traffic'),lines=document.querySelector('#road-lines'),scenery=document.querySelector('#scenery');
const speedText=document.querySelector('#speed'),distanceText=document.querySelector('#distance');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for(let z=-12;z>-480;z-=12){const d=document.createElement('a-box');d.setAttribute('position','0 0.09 '+z);d.setAttribute('width','0.13');d.setAttribute('height','0.035');d.setAttribute('depth','5');d.setAttribute('color','#f4f0d0');lines.appendChild(d)}
for(let z=-15;z>-480;z-=18){for(const side of [-1,1]){const t=document.createElement('a-cone');t.setAttribute('position',(side*(9+Math.random()*7))+' 1.8 '+(z-Math.random()*8));t.setAttribute('radius-bottom','1.1');t.setAttribute('radius-top','0.05');t.setAttribute('height','3.6');t.setAttribute('color','#246b35');scenery.appendChild(t)}}
const colors=['#e53935','#1976d2','#f5f5f5','#f9a825','#424242'],cars=[];
for(let i=0;i<9;i++){const c=document.createElement('a-box');c.setAttribute('width','1.65');c.setAttribute('height','1.1');c.setAttribute('depth','3');c.setAttribute('color',colors[i%colors.length]);c.setAttribute('position',[-3.8,0,3.8][i%3]+' 0.62 '+(-35-i*42));traffic.appendChild(c);cars.push(c)}
function bind(id,key){const e=document.getElementById(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();state[key]=true});['pointerup','pointercancel','pointerleave'].forEach(n=>e.addEventListener(n,ev=>{ev.preventDefault();state[key]=false}))}
bind('gas','gas');bind('brake','brake');bind('left','left');bind('right','right');
const keys={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{if(keys[e.code]){state[keys[e.code]]=true;e.preventDefault()}});
window.addEventListener('keyup',e=>{if(keys[e.code]){state[keys[e.code]]=false;e.preventDefault()}});
window.addEventListener('blur',()=>{Object.keys(state).forEach(k=>{if(typeof state[k]==='boolean')state[k]=false})});
let previous=performance.now();
function tick(now){const dt=Math.min((now-previous)/1000,0.05);previous=now;state.speed+=(state.gas?34:0)*dt;state.speed-=(state.brake?85:9)*dt;state.speed=clamp(state.speed,0,150);const input=(state.right?1:0)-(state.left?1:0);state.steer+=(input-state.steer)*Math.min(1,dt*5);const p=bike.object3D.position;p.x=clamp(p.x+state.steer*(state.speed/150)*8*dt,-4.6,4.6);bike.object3D.rotation.z=-state.steer*0.18;rig.object3D.position.x=p.x*0.55;const travel=state.speed*0.18*dt;state.distance+=travel/1609;cars.forEach(c=>{const q=c.object3D.position;q.z+=travel;if(q.z>7){q.z=-330-Math.random()*120;q.x=[-3.8,0,3.8][Math.floor(Math.random()*3)]}});speedText.textContent=Math.round(state.speed);distanceText.textContent=state.distance.toFixed(1)+' mi';requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();