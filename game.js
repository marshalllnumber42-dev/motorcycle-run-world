(() => {
const state={speed:0,distance:0,steer:0,gas:false,brake:false,rearBrake:false,left:false,right:false};
const vipPrices={gold:100000,neon:200000,carbon:500000,ice:100000,purple:200000,flame:500000};
const bikeColors={red:'#c62828',blue:'#1565c0',black:'#20252b',gold:'#e0ad25',neon:'#39ff88',carbon:'#555b66',ice:'#a9e9ff',purple:'#9c45d8',flame:'#ff542e'};
const weeklyCatalog=[['gold','neon','carbon'],['ice','purple','flame']];
const todayUTC=new Date();
const mondayUTC=new Date(Date.UTC(todayUTC.getUTCFullYear(),todayUTC.getUTCMonth(),todayUTC.getUTCDate()));
const daysSinceMonday=(mondayUTC.getUTCDay()+6)%7;
mondayUTC.setUTCDate(mondayUTC.getUTCDate()-daysSinceMonday);
const weekNumber=Math.floor(mondayUTC.getTime()/604800000);
const featuredBikes=weeklyCatalog[((weekNumber%weeklyCatalog.length)+weeklyCatalog.length)%weeklyCatalog.length];
const weeklyHeading=document.querySelector('.weekly-heading');
if(weeklyHeading)weeklyHeading.textContent="THIS WEEK'S VIP BIKES · ROTATES MONDAYS";
let coins=Number(localStorage.getItem('mrwCoins')||0);if(!Number.isFinite(coins)||coins<0)coins=0;
let ownedBikes=JSON.parse(localStorage.getItem('mrwOwnedBikes')||'["red","blue","black"]');
let selectedBike='red',paidMiles=0;
const coinText=document.querySelector('#coins'),garageCoins=document.querySelector('#garage-coins'),shopMessage=document.querySelector('#shop-message');
function saveShop(){localStorage.setItem('mrwCoins',String(coins));localStorage.setItem('mrwOwnedBikes',JSON.stringify(ownedBikes));coinText.textContent=Math.floor(coins).toLocaleString();garageCoins.textContent=Math.floor(coins).toLocaleString();}
function refreshBikeButtons(){document.querySelectorAll('[data-bike]').forEach(button=>{const id=button.dataset.bike,price=vipPrices[id],owned=ownedBikes.includes(id),featured=!price||featuredBikes.includes(id);button.hidden=!featured&&!owned;button.classList.toggle('selected',id===selectedBike);button.classList.toggle('locked',!!price&&!owned);if(price)button.textContent=owned?id.toUpperCase()+' VIP · OWNED':id.toUpperCase()+' VIP · '+price.toLocaleString()+' COINS';});}
saveShop();
const bike=document.querySelector('#bike'),rig=document.querySelector('#camera-rig'),traffic=document.querySelector('#traffic'),lines=document.querySelector('#road-lines'),scenery=document.querySelector('#scenery');
const speedText=document.querySelector('#speed'),distanceText=document.querySelector('#distance');
const scene=document.querySelector('a-scene');
const firstCamera=document.querySelector('#first-camera'),thirdCamera=document.querySelector('#third-camera'),cockpit=document.querySelector('#cockpit');
const cameraToggle=document.querySelector('#camera-toggle'),garage=document.querySelector('#garage'),garageOpen=document.querySelector('#garage-open'),rideButton=document.querySelector('#ride-button'),bikeBody=document.querySelector('#bike-body');
let thirdPerson=false;
cameraToggle.addEventListener('click',()=>{thirdPerson=!thirdPerson;firstCamera.setAttribute('camera','active',!thirdPerson);thirdCamera.setAttribute('camera','active',thirdPerson);cockpit.setAttribute('visible',!thirdPerson);cameraToggle.textContent=thirdPerson?'FIRST PERSON':'THIRD PERSON'});
garageOpen.addEventListener('click',()=>{garage.classList.remove('hidden');state.gas=false;state.brake=false});
rideButton.addEventListener('click',()=>garage.classList.add('hidden'));
document.querySelectorAll('[data-bike]').forEach(button=>button.addEventListener('click',()=>{
 const id=button.dataset.bike,price=vipPrices[id]||0;
 if(!ownedBikes.includes(id)){
  if(coins<price){shopMessage.textContent='This week's VIP bike costs '+price.toLocaleString()+' coins. You need '+(price-coins).toLocaleString()+' more.';return;}
  coins-=price;ownedBikes.push(id);saveShop();shopMessage.textContent='VIP bike unlocked! It is now yours.';
 }
 selectedBike=id;bikeBody.setAttribute('color',bikeColors[id]);refreshBikeButtons();
}));
refreshBikeButtons();

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(parent,pos,size,color){const e=document.createElement('a-box');e.setAttribute('position',pos);e.setAttribute('width',size[0]);e.setAttribute('height',size[1]);e.setAttribute('depth',size[2]);e.setAttribute('color',color);parent.appendChild(e);return e}
for(let z=-12;z>-480;z-=12){box(lines,'0 0.09 '+z,[0.13,0.035,5],'#f4f0d0')}
const treeColors=['#246b35','#2e7d32','#356f3b'];
for(let z=-15;z>-480;z-=18){for(const side of [-1,1]){const t=document.createElement('a-cone');t.setAttribute('position',(side*(9+Math.random()*7))+' 1.8 '+(z-Math.random()*8));t.setAttribute('radius-bottom','1.1');t.setAttribute('radius-top','0.05');t.setAttribute('height','3.6');t.setAttribute('color',treeColors[Math.floor(Math.random()*treeColors.length)]);scenery.appendChild(t)}}
// Small roadside towns alternate with open countryside.
const buildingColors=['#b9a58a','#d2c4a8','#8d9ba6','#c47b55','#a9b4a0','#d8d0c0'];
for(let town=0;town<4;town++){
 const center=-85-town*112;
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(13+j*4.2),z=center-j*5-(Math.random()*5);
   const w=3.2+Math.random()*2.2,h=4+Math.random()*10,d=4+Math.random()*3;
   const b=document.createElement('a-entity');b.setAttribute('position',x+' '+(h/2)+' '+z);
   box(b,'0 0 0',[w,h,d],buildingColors[Math.floor(Math.random()*buildingColors.length)]);
   // Simple bright windows on the road-facing wall.
   const face=side<0? w/2+0.015 : -w/2-0.015;
   for(let floor=0;floor<Math.floor(h/2.3);floor++)for(let win=0;win<2;win++){
    const wx=face,wy=-h/2+1.1+floor*2.1,wz=(win-.5)*1.35;
    const windowBox=box(b,wx+' '+wy+' '+wz,[0.06,0.8,0.72],'#8bc8df');
   }
   scenery.appendChild(b);
  }
 }
 // A small fuel stop at each town entrance.
 const station=document.createElement('a-entity');station.setAttribute('position',(town%2? -1:1)*15+' 0 '+(center+15));
 box(station,'0 2.1 0',[8,4.2,6],'#e5dfd1');box(station,'0 4.35 0',[8.4,.35,6.4],'#c62828');
 box(station,'0 1.4 3.08',[2.4,1.1,.08],'#315d83');scenery.appendChild(station);
}
const colors=['#e53935','#1976d2','#f5f5f5','#f9a825','#424242'],cars=[];
for(let i=0;i<9;i++){const c=document.createElement('a-box');c.setAttribute('width','1.65');c.setAttribute('height','1.1');c.setAttribute('depth','3');c.setAttribute('color',colors[i%colors.length]);c.setAttribute('position',[-3.8,0,3.8][i%3]+' 0.62 '+(-35-i*42));traffic.appendChild(c);cars.push(c)}
function bind(id,key){const e=document.getElementById(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();state[key]=true});['pointerup','pointercancel','pointerleave'].forEach(n=>e.addEventListener(n,ev=>{ev.preventDefault();state[key]=false}))}
bind('gas','gas');bind('brake','brake');bind('left','left');bind('right','right');
const keys={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{if(keys[e.code]){state[keys[e.code]]=true;e.preventDefault()}});
window.addEventListener('keyup',e=>{if(keys[e.code]){state[keys[e.code]]=false;e.preventDefault()}});
window.addEventListener('blur',()=>{Object.keys(state).forEach(k=>{if(typeof state[k]==='boolean')state[k]=false})});
let previous=performance.now();
function tick(now){
 const dt=Math.min((now-previous)/1000,0.05);previous=now;
 // Quest Touch left trigger acts as the motorcycle's rear brake.
 const xrSession=scene.renderer&&scene.renderer.xr?scene.renderer.xr.getSession():null;
 state.rearBrake=false;
 if(xrSession){
  for(const source of xrSession.inputSources){
   if(source.handedness==='left'&&source.gamepad&&source.gamepad.buttons[0]){
    state.rearBrake=source.gamepad.buttons[0].pressed||source.gamepad.buttons[0].value>0.15;
   }
  }
 }
 state.speed+=(state.gas?34:0)*dt;
 const brakingForce=(state.brake?85:0)+(state.rearBrake?38:0);
 state.speed-=(brakingForce||9)*dt;state.speed=clamp(state.speed,0,150);
 const input=(state.right?1:0)-(state.left?1:0);state.steer+=(input-state.steer)*Math.min(1,dt*5);
 const p=bike.object3D.position;p.x=clamp(p.x+state.steer*(state.speed/150)*8*dt,-4.6,4.6);bike.object3D.rotation.z=-state.steer*0.18;rig.object3D.position.x=p.x*0.55;
 const travel=state.speed*0.18*dt;state.distance+=travel/1609;
 const earnedMiles=Math.floor(state.distance)-paidMiles;
 if(earnedMiles>0){paidMiles+=earnedMiles;coins+=earnedMiles*10;saveShop();}
 cars.forEach(c=>{const q=c.object3D.position;q.z+=travel;if(q.z>7){q.z=-330-Math.random()*120;q.x=[-3.8,0,3.8][Math.floor(Math.random()*3)]}});
 // Scroll road markings and scenery toward the rider, then recycle them ahead.
 [lines,scenery].forEach(group=>Array.from(group.children).forEach(obj=>{obj.object3D.position.z+=travel;if(obj.object3D.position.z>18)obj.object3D.position.z-=500}));
 speedText.textContent=Math.round(state.speed);distanceText.textContent=state.distance.toFixed(1)+' mi';
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();