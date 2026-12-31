import * as T from 'three'
import {walls} from './sim.js'
import {palette,ghost} from './art.js'
const color=i=>palette[i][0]
export function init(s){
  const renderer=s.renderer??=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:false})
  renderer.autoClear=false
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(76,1,.04,80)
  scene.background=new T.Color('#45286d')
  scene.fog=new T.FogExp2('#7b428f',.021)
  const cube=new T.BoxGeometry()
  const box=(parent,x,y,z,w,h,d,shade,lit=false)=>{
    const m=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color:shade}):new T.MeshLambertMaterial({color:shade}))
    m.position.set(x,y,z);m.scale.set(w,h,d)
    parent.add(m)
    return m
  }
  scene.add(new T.HemisphereLight(0xffeeff,0xa69bfc,1.7))
  const sun=new T.DirectionalLight('#ffeddb',2)
  sun.position.set(6,10,3);scene.add(sun)
  box(scene,0,-.1,0,42,.2,42,'#302955')
  for(let i=-20;i<=20;i+=2){
    box(scene,i,.001,0,.03,.01,40,'#67599b',true)
    box(scene,0,.001,i,40,.01,.03,'#67599b',true)
  }
  walls.forEach(([x,z,w,d,h],i)=>{
    const col=color(i%4)
    box(scene,x,h/2,z,w,h,d,'#403769')
    for(const y of [.18,h-.22]){
      box(scene,x,y,z,w+.02,.12,d+.02,col,true)
    }
    if(i<4)for(let j=-18;j<=18;j+=4){
      box(scene,x||j,2.4,z||j,x?1.35:.5,5.4,z?1.35:.5,'#262149')
      box(scene,x||j,3,z||j,x?1.4:.24,2.5,z?1.4:.24,col,true)
    }
  })
  const crystal=box(scene,0,3,0,1.2,1.2,1.2,'#ffb3f6',true)
  crystal.rotation.x=.8
  const actors=s.players.map(p=>{
    const canvas=document.createElement('canvas')
    ghost(canvas,p.id,s.skins[p.id])
    const map=new T.CanvasTexture(canvas)
    map.magFilter=T.NearestFilter
    const spirit=new T.Sprite(new T.SpriteMaterial({map,transparent:true}))
    spirit.scale.set(2.45,2.15,1);scene.add(spirit)
    const gun=new T.Group()
    box(gun,0,0,0,.17,.18,.52,'#261e48')
    box(gun,0,.045,-.06,.185,.115,.31,color(p.id))
    box(gun,0,0,-.26,.135,.13,.16,'#151430')
    box(gun,0,.11,-.09,.042,.04,.05,'#ffffff')
    box(gun,0,0,.091,.18,.19,.04,'#897faf')
    box(gun,0,.035,.12,.12,.035,.01,color(p.id),true)
    box(gun,0,-.11,.12,.165,.14,.18,color(p.id))
    camera.add(gun)
    const ray=box(scene,0,0,0,.058,.058,1,color(p.id),true)
    return {spirit,gun,ray}
  })
  scene.add(camera)
  s.gfx={scene,camera,actors,crystal}
  document.querySelector('#views').innerHTML=s.players.map(p=>`<div class="view" style="--pc:${color(p.id)}"><strong></strong><div class="reticle">+</div><small></small><div class="notice"></div></div>`).join('')
}
export function render(s){
  const {scene,camera,actors,crystal}=s.gfx
  const renderer=s.renderer
  const w=innerWidth,h=innerHeight
  if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false)
  crystal.rotation.y=s.time
  const n=s.players.length
  renderer.setScissorTest(true)
  const views=document.querySelector('#views').children
  s.players.forEach((p,i)=>{
    const wide=n===2&&w/h<1.38 || n===3&&i===2
    const width=wide?w:Math.floor(w/2),height=n===2&&!wide?h:Math.floor(h/2)
    const x=wide?0:(i%2)*width,y=n===2?(wide?i*height:0):Math.floor(i/2)*height
    renderer.setViewport(x,h-y-height,width,height)
    renderer.setScissor(x,h-y-height,width,height)
    renderer.clear()
    camera.aspect=width/height
    camera.updateProjectionMatrix()
    camera.position.set(p.x,1.42+p.y,p.z)
    camera.rotation.set(p.pitch,-p.yaw,0,'YXZ')
    actors.forEach(({spirit,gun,ray},j)=>{
      const o=s.players[j]
      spirit.visible=i!==j&&!o.dead&&(o.cool>.34||p.pulse>5.6||o.pulse>5.6)
      spirit.position.set(o.x,o.y+1,o.z)
      gun.visible=i===j&&!p.dead
      gun.position.set(Math.min(.27,camera.aspect*.31),-.264+Math.sin(s.time*3)*.008,-.56+Math.max(0,p.cool-.48)*.5)
      const t=s.traces.find(t=>t.id===o.id)
      ray.visible=!!t
      if(t){
        ray.position.set(t.x+t.dx*t.range/2,t.y+t.dy*t.range/2,t.z+t.dz*t.range/2)
        ray.scale.z=t.range*Math.hypot(1,t.dy)
        ray.lookAt(t.x,t.y,t.z)
      }
    })
    renderer.render(scene,camera)
    const el=views[i]
    Object.assign(el.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
    el.children[0].textContent='P'+(p.id+1)+(p.source==='bot'?' BOT':'')+'  '+p.score+'/'+s.goal
    el.children[1].style.opacity=p.cool>.1?.45:1
    el.children[2].textContent=(p.immune>0?'SCHUTZ '+Math.ceil(p.immune)+'s  ':'')+'ECHO '+(p.pulse?Math.ceil(p.pulse)+'s':p.source==='keys'?'[Q]':'[LB]')
    el.children[3].textContent=p.dead?'P'+(p.killer+1)+' trifft dich':s.time-p.hit<.8?'+1 TREFFER':''
    el.classList.toggle('dead',!!p.dead)
  })
}
