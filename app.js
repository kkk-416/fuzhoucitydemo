import * as THREE from './node_modules/three/build/three.module.js';

const canvas = document.querySelector('#scene-canvas');
const audio=document.createElement('audio'); audio.src='./assets/fuzhou-theme.mp3'; audio.loop=true; audio.preload='auto'; audio.volume=.58; document.body.appendChild(audio);
const musicStyle=document.createElement('style'); musicStyle.textContent='.music-toggle{position:fixed;right:4vw;top:72px;bottom:auto;z-index:50;border:1px solid #e6b85d;border-radius:2px;background:#e6b85d;color:#081113;padding:11px 16px;display:block;opacity:1;font:600 11px Arial,sans-serif;letter-spacing:1px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.3)}.music-toggle.is-playing{background:rgba(6,20,22,.86);color:#e6b85d}'; document.head.appendChild(musicStyle);
const musicButton=document.createElement('button'); musicButton.className='music-toggle'; musicButton.type='button'; musicButton.textContent='♪ 播放音乐'; document.body.appendChild(musicButton);
musicButton.addEventListener('click',()=>{if(audio.paused){audio.play().then(()=>{musicButton.textContent='Ⅱ 暂停音乐';musicButton.classList.add('is-playing')}).catch(()=>{})}else{audio.pause();musicButton.textContent='♪ 播放音乐';musicButton.classList.remove('is-playing')}});
const film = document.createElement('video');
film.src = './assets/fuzhou-editorial.mp4';
film.muted = true;
film.playsInline = true;
film.preload = 'auto';
film.autoplay = true;
film.loop = true;
film.setAttribute('aria-hidden', 'true');
film.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;z-index:0;pointer-events:none;opacity:1;';
document.body.insertBefore(film, document.body.firstChild);
film.style.display = 'none';
canvas.style.display = 'none';
const filmLayerStyle=document.createElement('style'); filmLayerStyle.textContent='.scene-section::after{display:none!important}.scene-section{background:transparent!important}.hero,.story,.places,.taste,.contact{background:transparent!important}.hero-copy,.story-copy,.place-card,.taste-copy,.section-label,.hero-meta,.topbar .brand{display:none!important}'; document.head.appendChild(filmLayerStyle);
film.addEventListener('loadedmetadata', () => { film.play().catch(() => {}); }, {once: true});
const sceneSources=['./assets/scenes/hero.mp4','./assets/scenes/sanfang.mp4','./assets/scenes/yantai.mp4?v=clean2','./assets/scenes/food.mp4','./assets/scenes/contact.mp4'];
const sceneVideos=sceneSources.map((src,index)=>{const v=document.createElement('video');v.src=src;v.muted=true;v.loop=true;v.playsInline=true;v.preload=index===0?'auto':'metadata';v.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;z-index:0;pointer-events:none;opacity:0;transition:none;';v.setAttribute('aria-hidden','true');document.body.insertBefore(v,document.body.firstChild);return v;});
let activeScene=-1;
const pageSections=[...document.querySelectorAll('.scene-section')];
function activateScene(index){if(index===activeScene)return;sceneVideos.forEach((v,i)=>{if(i===index){v.style.opacity='1';v.play().catch(()=>{});}else{v.style.opacity='0';v.pause();v.currentTime=0;}});activeScene=index;}
activateScene(0);
let lastFilmProgress=-1;
const navStyle=document.createElement('style'); navStyle.textContent=`.topbar nav a{transition:color .3s,opacity .3s}.topbar nav a.is-active{color:#e6b85d;text-shadow:0 0 16px rgba(230,184,93,.45)}`; document.head.appendChild(navStyle);
const drawerStyle=document.createElement('style'); drawerStyle.textContent=`.info-drawer{position:fixed;z-index:30;right:4vw;top:50%;width:min(360px,82vw);padding:28px;background:rgba(8,25,27,.9);border:1px solid rgba(230,184,93,.4);backdrop-filter:blur(16px);transform:translate(115%,-50%);transition:transform .45s ease;color:#edf3ef}.info-drawer.is-open{transform:translate(0,-50%)}.info-drawer h3{font:400 34px 'Noto Serif SC',serif;margin:12px 0}.info-drawer p{line-height:1.8}.drawer-close{position:absolute;right:14px;top:10px;border:0;background:none;color:#e6b85d;font-size:24px;cursor:pointer}.info-trigger{border:0;background:none;cursor:pointer}`; document.head.appendChild(drawerStyle);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x8ca6a3, 0.018);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 300);
camera.position.set(0, 4.5, 15);
const world = new THREE.Group();
scene.add(world);

scene.add(new THREE.HemisphereLight(0xd9f2ec, 0x526b67, 2.2));
const sun = new THREE.DirectionalLight(0xffe5ad, 5.5);
sun.position.set(-8, 15, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const redGlow = new THREE.PointLight(0xd9875f, 18, 22); redGlow.position.set(-7, 3, -2); scene.add(redGlow);
const blueGlow = new THREE.PointLight(0x6eb8bd, 24, 26); blueGlow.position.set(7, 2, -5); scene.add(blueGlow);

const water = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 70, 90, 70),
  new THREE.ShaderMaterial({ transparent: true, uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x267c88) } }, vertexShader: `
    uniform float uTime; varying float vWave;
    void main(){ vec3 p=position; float w=sin(p.x*.55+uTime*1.2)*.16+cos(p.y*.72+uTime*.9)*.12; p.z+=w; vWave=w; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }
  `, fragmentShader: `
    uniform vec3 uColor; varying float vWave;
    void main(){ float shine=.35+.65*abs(vWave*4.); gl_FragColor=vec4(uColor*shine+vec3(.02,.12,.13),.72); }
  ` })
);
water.rotation.x = -Math.PI / 2; water.position.y = -1.3; water.receiveShadow = true; world.add(water);

const city = new THREE.Group(); world.add(city);
function tileTexture(base, detail, density=18){
  const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'); g.fillStyle=base; g.fillRect(0,0,256,256);
  g.globalAlpha=.18; for(let y=0;y<256;y+=density){g.strokeStyle=detail;g.lineWidth=1;g.beginPath();g.moveTo(0,y+Math.sin(y)*2);g.lineTo(256,y+Math.sin(y)*2);g.stroke()}
  for(let i=0;i<90;i++){g.fillStyle=detail;g.globalAlpha=.04+Math.random()*.1;g.fillRect(Math.random()*256,Math.random()*256,Math.random()*10+1,Math.random()*5+1)}
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,2); return t;
}
const plaster=tileTexture('#c8b99a','#7f7566',22), terracotta=tileTexture('#b87855','#4d3027',28), slate=tileTexture('#263638','#a1b2ac',12), pavement=tileTexture('#625a51','#b0a28d',18);
const facade = new THREE.MeshStandardMaterial({ color: 0xffffff, map:terracotta, roughness: .88, metalness: .02 });
const whiteWall = new THREE.MeshStandardMaterial({ color: 0xffffff, map:plaster, roughness: .95 });
const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map:slate, roughness: .92 });
const tileMat = new THREE.MeshStandardMaterial({ color: 0x415458, roughness: .85 });
const warmWindow = new THREE.MeshBasicMaterial({ color: 0xe6b85d });
function addBuilding(x, z, scale = 1, warm = false) {
  const group = new THREE.Group(); group.position.set(x, -0.9, z); group.scale.setScalar(scale);
  const h = 2.4 + Math.random() * 1.5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.25, h, 1.65), warm ? facade : whiteWall);
  body.position.y = h / 2; body.castShadow = true; group.add(body);
  // Min-style upturned roof and layered tiles.
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.7, .22, 2.05), roofMat); roof.position.y = h + .12; roof.rotation.z = -.035; group.add(roof);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.9, .12, .16), tileMat); ridge.position.set(0,h+.31,0); group.add(ridge);
  [-.82, .82].forEach(xr=>{const e=new THREE.Mesh(new THREE.ConeGeometry(.18,.48,5),tileMat);e.position.set(xr,h+.28,0);e.rotation.z=xr>0?-.35:.35;group.add(e)});
  for(let row=0;row<2;row++) for(let col=0;col<3;col++) { const win=new THREE.Mesh(new THREE.PlaneGeometry(.24,.34),warm?warmWindow:new THREE.MeshBasicMaterial({color:0x527f83})); win.position.set(-.7+col*.7,.85+row*.78,-.84); group.add(win); }
  const gate = new THREE.Mesh(new THREE.BoxGeometry(.64,1.35,.08),new THREE.MeshStandardMaterial({color:0x5d2926,roughness:.72})); gate.position.set(0,.66,-.86); group.add(gate);
  city.add(group);
}
for(let x=-8;x<=8;x+=2.55) for(let z=-1;z>-10;z-=2.45) addBuilding(x+(Math.random()-.5)*.55,z,.66+Math.random()*.25,Math.random()>.76);

const street = new THREE.Mesh(new THREE.PlaneGeometry(20, 24), new THREE.MeshStandardMaterial({color:0xffffff,map:pavement,roughness:1})); street.rotation.x=-Math.PI/2; street.position.set(0,-1.22,-5); street.receiveShadow=true; city.add(street);
for(let i=-7;i<8;i+=1.2){const line=new THREE.Mesh(new THREE.BoxGeometry(.025,.01,20),new THREE.MeshBasicMaterial({color:0xe6b85d,transparent:true,opacity:.22}));line.position.set(i,-1.19,-5);city.add(line)}
for(let i=-6;i<=6;i+=3){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.1,8),new THREE.MeshStandardMaterial({color:0x594539,roughness:1}));trunk.position.set(i, -.65, -2.2+(i%2)*1.5);city.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,1),new THREE.MeshStandardMaterial({color:0x5e8068,roughness:1}));crown.position.set(i,.08,-2.2+(i%2)*1.5);crown.scale.y=1.2;city.add(crown)}

// 烟台山不是一座单独的山体，而是坡地上的历史商业街。
const yantai = new THREE.Group(); yantai.position.set(0, -1.05, -7); world.add(yantai);
const yantaiGround = new THREE.Mesh(new THREE.PlaneGeometry(24, 26), new THREE.MeshStandardMaterial({color:0xffffff,map:pavement,roughness:.96})); yantaiGround.rotation.x=-Math.PI/2; yantaiGround.position.y=-.16; yantaiGround.receiveShadow=true; yantai.add(yantaiGround);
const shopColors=[0xd2b99c,0xb9c4bd,0xc98e68,0xe1d6bf];
for(let i=-5;i<=5;i++){
  const h=2.1+((i+5)%3)*.65, side=i%2?1:-1, x=i*1.75;
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.45,h,2.25),new THREE.MeshStandardMaterial({color:shopColors[(i+5)%shopColors.length],roughness:.9})); b.position.set(x,h/2-.16,side*2.1); b.castShadow=true; yantai.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(1.7,.14,2.5),roofMat); roof.position.set(x,h+.01,side*2.1); yantai.add(roof);
  const awning=new THREE.Mesh(new THREE.BoxGeometry(1.18,.06,.5),new THREE.MeshStandardMaterial({color:i%2?0xb73b35:0x397780,roughness:.8})); awning.position.set(x,.95,side*1.0); yantai.add(awning);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(.65,.22,.035),new THREE.MeshBasicMaterial({color:0xe6b85d})); sign.position.set(x,1.45,side*1.0); yantai.add(sign);
}
for(let i=-4;i<=4;i+=2){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.5,8),new THREE.MeshStandardMaterial({color:0x303d3b,metalness:.5}));pole.position.set(i,.7,0);yantai.add(pole);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),new THREE.MeshBasicMaterial({color:0xffd98a}));bulb.position.set(i,1.5,0);yantai.add(bulb)}
const riverBand=new THREE.Mesh(new THREE.PlaneGeometry(24,3),new THREE.MeshBasicMaterial({color:0x6baeb0,transparent:true,opacity:.65}));riverBand.rotation.x=-Math.PI/2;riverBand.position.set(0,-.12,-5);yantai.add(riverBand);

// 美食章节独立的暖色餐桌主体，不复用烟台山商业街模型。
const food = new THREE.Group(); food.position.set(0,-1.05,-6); world.add(food);
const table = new THREE.Mesh(new THREE.CylinderGeometry(4.8,5.2,.35,64),new THREE.MeshStandardMaterial({color:0x6c3b2b,roughness:.72})); table.position.y=-.05; food.add(table);
const bowlMat = new THREE.MeshStandardMaterial({color:0xf0dfbd,roughness:.55});
for(let i=0;i<6;i++){const a=i*Math.PI/3, bowl=new THREE.Mesh(new THREE.SphereGeometry(.72,24,12),bowlMat); bowl.scale.y=.34; bowl.position.set(Math.cos(a)*2.45,.42,Math.sin(a)*2.45); food.add(bowl); const filling=new THREE.Mesh(new THREE.SphereGeometry(.27,16,10),new THREE.MeshStandardMaterial({color:i%2?0xd38c45:0x8ba9a0,roughness:.7})); filling.position.set(bowl.position.x,bowl.position.y+.15,bowl.position.z); food.add(filling)}
const centerBowl=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,16),new THREE.MeshStandardMaterial({color:0xc88b52,roughness:.6})); centerBowl.scale.y=.3; centerBowl.position.y=.45; food.add(centerBowl);
for(let i=-2;i<=2;i++){const steam=new THREE.Mesh(new THREE.TorusGeometry(.22,.025,6,18),new THREE.MeshBasicMaterial({color:0xffe7bd,transparent:true,opacity:.42}));steam.position.set(i*.25,1.1+Math.abs(i)*.12,0);steam.rotation.x=Math.PI/2;food.add(steam)}

const particleCount = innerWidth < 700 ? 650 : 1300;
const points = []; for(let i=0;i<particleCount;i++){ const r=THREE.MathUtils.randFloat(5,25), a=Math.random()*Math.PI*2; points.push(new THREE.Vector3(Math.cos(a)*r,THREE.MathUtils.randFloat(-1,10),Math.sin(a)*r-8)); }
const particleGeo = new THREE.BufferGeometry().setFromPoints(points);
const particles = new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xb6e2dc,size:.045,transparent:true,opacity:.58,blending:THREE.AdditiveBlending})); world.add(particles);

let progress=0, target=0, time=0;
const progressBar=document.createElement('div'); progressBar.style.cssText='position:fixed;left:4vw;right:4vw;bottom:17px;height:1px;background:rgba(230,184,93,.25);z-index:20;pointer-events:none;'; const progressFill=document.createElement('span'); progressFill.style.cssText='display:block;width:0;height:100%;background:#e6b85d;'; progressBar.appendChild(progressFill); document.body.appendChild(progressBar);
function sceneAtViewport(){let best=0,bestDistance=Infinity;pageSections.forEach((section,index)=>{const r=section.getBoundingClientRect();const distance=Math.abs((r.top+r.height/2)-innerHeight/2);if(distance<bestDistance){bestDistance=distance;best=index;}});return best;}
addEventListener('scroll',()=>{target=scrollY/(document.body.scrollHeight-innerHeight); activateScene(sceneAtViewport());},{passive:true});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
function render(t){ time=t*.001; progress+=(target-progress)*.075; water.material.uniforms.uTime.value=time; particles.rotation.y=time*.025; city.rotation.y=Math.sin(time*.13)*.025;
  const p=progress; progressFill.style.width=`${p*100}%`; updateNav(p); camera.position.x=THREE.MathUtils.lerp(-.5,3.8,p)+Math.sin(p*Math.PI*4)*1.4; camera.position.y=THREE.MathUtils.lerp(4.8,2.0,p)+Math.sin(p*Math.PI)*.55; camera.position.z=THREE.MathUtils.lerp(16,6,p); camera.rotation.z=Math.sin(p*Math.PI*2)*-.035; camera.lookAt(THREE.MathUtils.lerp(0,1.4,p),THREE.MathUtils.lerp(1.2,.4,p),-4-p*5);
  const cityPhase=THREE.MathUtils.smoothstep(p,.08,.46), streetIn=THREE.MathUtils.smoothstep(p,.32,.52), streetOut=1-THREE.MathUtils.smoothstep(p,.58,.70), foodIn=THREE.MathUtils.smoothstep(p,.62,.80); city.scale.setScalar(1-cityPhase*.92); city.position.y=THREE.MathUtils.lerp(0,-1.8,cityPhase); yantai.scale.setScalar((.2+streetIn*.8)*streetOut); yantai.position.y=THREE.MathUtils.lerp(1.5,0,streetIn); food.scale.setScalar(foodIn); food.position.y=THREE.MathUtils.lerp(1.5,0,foodIn); world.position.y=Math.sin(time*.4)*.08; world.rotation.y=THREE.MathUtils.lerp(0,.18,p); renderer.render(scene,camera); requestAnimationFrame(render); }
requestAnimationFrame(render);
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const el=document.querySelector(a.getAttribute('href'));if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'})}}));
const drawer=document.querySelector('.info-drawer'), drawerKicker=document.querySelector('#drawer-kicker'), drawerTitle=document.querySelector('#drawer-title'), drawerCopy=document.querySelector('#drawer-copy');
const placeInfo={"san-fang":['SAN FANG QI XIANG','三坊七巷','福州保存最完整的传统街区之一。建议从南后街进入，沿着坊巷慢行，观察马鞍墙、木门窗与古厝院落。'],yantai:['YANTAI MOUNTAIN','烟台山商业街','历史建筑、坡地街巷与沿江生活交织的城市片区。适合下午漫步，傍晚在老建筑与店铺灯光中感受江风。']};
document.querySelectorAll('.info-trigger').forEach(btn=>btn.addEventListener('click',()=>{const info=placeInfo[btn.dataset.place];drawerKicker.textContent=info[0];drawerTitle.textContent=info[1];drawerCopy.textContent=info[2];drawer.classList.add('is-open');drawer.setAttribute('aria-hidden','false')}));
document.querySelector('.drawer-close').addEventListener('click',()=>{drawer.classList.remove('is-open');drawer.setAttribute('aria-hidden','true')});
const navLinks=[...document.querySelectorAll('.topbar nav a')];
function updateNav(p){const active=p<.22?'#top':p<.46?'#story':p<.68?'#places':p<.86?'#taste':'#contact';navLinks.forEach(link=>link.classList.toggle('is-active',link.getAttribute('href')===active||active==='#top'&&link.getAttribute('href')==='#story'));}
