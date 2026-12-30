// COSMETICS
import * as T from 'three';
const V = T.Vector3, Z = 26;
let bananas = 500, own = {}, wear = {};
try { const s = JSON.parse(localStorage.getItem('ape')); if (s) ({bananas, own, wear} = s); } catch {}
const items = [['hat','Top Hat',150],['box','Box Head',200],['badge','OG Badge',100],['pet','OG Lil Ape',250]];
const mat = c => new T.MeshBasicMaterial({color:c});
const add = (p,g,c,x,y,z) => { const m = new T.Mesh(g, c.isMaterial ? c : mat(c)); m.position.set(x,y,z); p.add(m); return m; };
const box = (p,w,h,d,c,x,y,z) => add(p, new T.BoxGeometry(w,h,d), c, x,y,z);
const ball = (p,r,c,x,y,z) => add(p, new T.SphereGeometry(r,12,10), c, x,y,z);
const cyl = (p,r,h,c,y) => add(p, new T.CylinderGeometry(r,r,h,16), c, 0,y,0);
function text(w,h){
  const c = document.createElement('canvas'); c.width = 512; c.height = 512*h/w;
  const map = new T.CanvasTexture(c);
  const mesh = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({map, side:2}));
  return {mesh, c, g:c.getContext('2d'), map};
}
function label(t,w,h,bg){
  const s = text(w,h), g = s.g;
  g.fillStyle = bg; g.fillRect(0,0,512,s.c.height);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold ' + Math.min(s.c.height*0.6, 90) + 'px sans-serif';
  g.fillText(t, 256, s.c.height/2);
  return s.mesh;
}

// Cosmetics
const worn = [];
function dress(torso, head){
  const hat = new T.Group(), crate = new T.Group(), badge = new T.Group(), pet = new T.Group();
  cyl(hat, 0.2, 0.02, 0x111111, 0.16); cyl(hat, 0.12, 0.22, 0x111111, 0.28); cyl(hat, 0.123, 0.04, 0xc0202a, 0.19);
  box(crate, 0.4,0.4,0.4, 0xb98a55, 0,0,0);
  for (const x of [-0.08,0.08]) box(crate, 0.08,0.08,0.01, 0x000000, x,0.03,-0.203);
  const og = label('OG', 0.09, 0.09, '#d4a017'); og.position.set(-0.09,0.07,-0.21); og.rotation.y = Math.PI; badge.add(og);
  ball(pet, 0.07, 0xd9621e, 0,0,0); ball(pet, 0.055, 0xd9621e, 0,0.1,0); ball(pet, 0.035, 0xf2d3a0, 0,0.09,-0.035);
  for (const x of [-0.015,0.015]) ball(pet, 0.008, 0x000000, x,0.105,-0.068);
  for (const x of [-0.055,0.055]) ball(pet, 0.022, 0xd9621e, x,0.11,0);
  pet.position.set(0.24,0.27,0);
  head.add(hat, crate); torso.add(badge, pet);
  worn.push({hat, box:crate, badge, pet});
}

// Room
const room = new T.Group(), solids = [];
function wall(w,h,d,c,x,y,z){
  const m = box(room, w,h,d, c, x,y,z);
  solids.push(new T.Box3().setFromObject(m));
}
wall(4.4,1,8, 0x4a3560, 0,-0.5,28);
wall(0.4,4,8, 0x2c1f40, -2.2,2,28); wall(0.4,4,8, 0x34254c, 2.2,2,28);
wall(4.4,4,0.4, 0x3d2b58, 0,2,23.8); wall(4.4,4,0.4, 0x3d2b58, 0,2,32.2);
const clamp = T.Box3.prototype.clampPoint;
T.Box3.prototype.clampPoint = function(p, out){
  if (p.z < 20 || this.max.y !== 0 || this.max.x !== 8) return clamp.call(this, p, out);
  let best = 1e9;
  for (const b of solids){
    const q = clamp.call(b, p, new V()), d = q.distanceTo(p);
    if (d < best){ best = d; out.copy(q); }
  }
  return out;
};

const screen = text(1.8, 1.4);
screen.mesh.position.set(0, 0.8, Z); room.add(screen.mesh);
function draw(){
  const g = screen.g, row = screen.c.height/5;
  g.fillStyle = '#10131f'; g.fillRect(0,0,512,screen.c.height);
  g.font = 'bold 34px sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillStyle = '#ffd93b'; g.fillText('BANANAS: ' + bananas, 256, row/2);
  items.forEach(([id,name,price], i) => {
    const y = row*(i+1);
    g.fillStyle = wear[id] ? '#1f8a52' : own[id] ? '#35507a' : '#43304f';
    g.fillRect(8, y+4, 496, row-8);
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(name, 24, y+row/2);
    g.textAlign = 'right'; g.fillText(wear[id] ? 'ON' : own[id] ? 'PUT ON' : price + ' bananas', 488, y+row/2);
  });
  screen.map.needsUpdate = true;
  for (const w of worn){
    for (const [id] of items) w[id].visible = !!wear[id];
    w.hat.position.y = wear.box ? 0.05 : 0;
  }
}
function press([id,, price]){
  if (!own[id]){
    if (bananas < price) return;
    bananas -= price; own[id] = true;
  }
  wear[id] = !wear[id];
  draw();
  try { localStorage.setItem('ape', JSON.stringify({bananas, own, wear})); } catch {}
}

// Doors
function door(parent, t, x, z){
  const d = label(t, 0.8, 0.25, '#7b2cbf'); d.position.set(x, 1.35, z); parent.add(d);
  for (const s of [-0.4,0.4]) box(parent, 0.08,1.25,0.08, 0xc77dff, x+s,0.62,z);
}

let ready, rig, cam, me, last = [], wait = 0;
function setup(scene){
  rig = scene.children.find(o => o.children.some(c => c.isPerspectiveCamera));
  const apes = scene.children.filter(o => o.isGroup && o.children.length === 6);
  if (!rig || apes.length < 2) return;
  cam = rig.children.find(c => c.isPerspectiveCamera);
  me = apes.find(a => a.scale.z > 0);
  for (const a of apes) dress(a.children[0], a.children[1]);
  // Dummy that shows what you are wearing
  const dummy = new T.Group(), body = new T.Group(), head = new T.Group();
  ball(body, 0.22, 0xd9621e, 0,0,0); ball(head, 0.17, 0xd9621e, 0,0,0);
  ball(head, 0.12, 0xf2d3a0, 0,-0.03,-0.08);
  for (const x of [-0.05,0.05]) ball(head, 0.025, 0x000000, x,0.01,-0.19);
  head.position.y = 0.38; dummy.add(body, head); dress(body, head);
  dummy.position.set(-1.35, 0.45, 26.4); dummy.rotation.y = Math.PI + 0.5;
  room.add(dummy);
  door(room, 'EXIT', 1.3, 30.8);
  door(scene, 'COSMETICS', -1.3, 6.4);
  scene.add(room); draw(); ready = true;
}
function teleport(x, z){
  const old = rig.position.clone();
  rig.position.set(x - cam.position.x, 0, z - cam.position.z);
  old.subVectors(rig.position, old);
  me.children[2].position.add(old); me.children[4].position.add(old);
  wait = 60;
}
T.Scene.prototype.onBeforeRender = function(renderer){
  if (!ready) return setup(this);
  if (!renderer.xr.isPresenting) return;
  const eye = cam.getWorldPosition(new V());
  if (wait > 0) wait--;
  else if (Math.hypot(eye.x + 1.3, eye.z - 6.4) < 0.45) teleport(0, 27.2);
  else if (Math.hypot(eye.x - 1.3, eye.z - 30.8) < 0.45) teleport(0, 3.5);
  [2,4].forEach((k, n) => {
    const h = me.children[k].position, row = 1.4/5;
    const i = Math.floor((1.5 - h.y)/row) - 1;
    const touch = Math.abs(h.x) < 0.9 && Math.abs(h.z - Z) < 0.12 && i >= 0 && i < 4;
    if (touch && !last[n]) press(items[i]);
    last[n] = touch;
  });
};
