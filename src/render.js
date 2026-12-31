import {pickupModels,bonuses} from './pickups.js'
import * as T from 'three'
import {city} from './city.js'
import {arsenal,blaster} from './arsenal.js'
import {palette,ghost} from './art.js'
const color=i=>palette[i][0]
export function init(s){
  s.gfx?.scene.traverse(o=>{
    o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()
    if(o.isInstancedMesh)o.dispose()
  })
  const renderer=s.renderer??=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:false})
  renderer.autoClear=false
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(76,1,.04,122)
  scene.background=new T.Color('#45286d')
  scene.fog=new T.FogExp2('#794994',.027)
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
  city(T,scene,s.activeArena)
  const blast=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#ff9c46',transparent:true,opacity:.6,wireframe:true}))
  scene.add(blast)
  const actors=s.players.map(p=>{
    const canvas=document.createElement('canvas')
    ghost(canvas,p.id,s.skins[p.id])
    const map=new T.CanvasTexture(canvas)
    map.magFilter=T.NearestFilter
    const spirit=new T.Sprite(new T.SpriteMaterial({map,transparent:true}))
    spirit.scale.set(2.45,2.15,1);scene.add(spirit)
    const guns=arsenal.map((_,id)=>{
      const gun=blaster(T,box,id,color(p.id),palette[p.id][2])
      camera.add(gun)
      return gun
    })
    const rocket=box(scene,0,0,0,.39,.39,.39,'#fff78a',true)
    const rays=Array.from({length:7},()=>box(scene,0,0,0,.046,.046,1,color(p.id),true))
    return {spirit,guns,rays,rocket}
  })
  scene.add(camera)
  s.gfx={scene,camera,actors,blast,loot:pickupModels(T,scene,s.pickups)}
  document.querySelector('#views').innerHTML=s.players.map(p=>`<div class="view" style="--pc:${color(p.id)}"><strong></strong><div class="reticle">+</div><small></small><div class="notice"></div></div>`).join('')
}
export function render(s){
  const {scene,camera,actors,blast}=s.gfx
  const renderer=s.renderer
  const w=innerWidth,h=innerHeight
  if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false)
  blast.visible=s.blast?.life>0
  if(blast.visible){
    blast.position.set(s.blast.x,s.blast.y,s.blast.z)
    blast.scale.setScalar((.3-s.blast.life)*12)
  }
  s.gfx.loot.forEach(({mesh,ring},i)=>{
    mesh.visible=ring.visible=s.pickups[i].available<=s.time
    mesh.rotation.y=s.time*1.78
    mesh.position.y=1.15+Math.sin(s.time*3+i)*.15
  })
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
    camera.fov=p.zoom?35:76
    camera.updateProjectionMatrix()
    camera.position.set(p.x,1.42+p.y,p.z)
    camera.rotation.set(p.pitch,-p.yaw,p.roll||0,'YXZ')
    actors.forEach(({spirit,guns,rays,rocket},j)=>{
      const o=s.players[j]
      spirit.visible=i!==j&&!o.dead&&(s.time-o.lastFire<.31||p.pulse>5.6||o.pulse>5.6)
      spirit.position.set(o.x,o.y+1,o.z)
      guns.forEach((gun,k)=>{
        gun.visible=i===j&&!p.dead&&k===p.weapon&&!p.zoom
        if(gun.visible){
          const recoil=Math.max(0,1-(s.time-(p.lastFire??-1))/.18)
          gun.position.set(Math.min(.27,camera.aspect*.26),-.255+Math.sin(s.time*3)*.005,-.655+.046*recoil)
          gun.rotation.set(.16*recoil,.23,-.025)
          if(arsenal[k].melee){
            const swing=Math.sin(Math.PI*Math.min(1,(s.time-(p.lastFire??-1))/.34))
            gun.position.set(Math.min(.27,camera.aspect*.31)-swing*.35,-.3+swing*.11,-.59)
            gun.rotation.set(-.47-swing*.78,.18,-.34+swing*1.72)
          }
          gun.scale.setScalar(.91)
        }
      })
      const shot=s.rockets.find(r=>r.id===o.id)
      rocket.visible=!!shot
      if(shot){rocket.position.set(shot.x,shot.y,shot.z);rocket.rotation.y=s.time*9}
      const shots=s.traces.filter(t=>t.id===o.id)
      rays.forEach((ray,k)=>{
        const t=shots[k]
        ray.visible=!!t
        if(t){
          ray.position.set(t.x+t.dx*t.range/2,t.y+t.dy*t.range/2,t.z+t.dz*t.range/2)
          ray.scale.z=t.range*Math.hypot(1,t.dy)
          ray.lookAt(t.x,t.y,t.z)
        }
      })
    })
    renderer.render(scene,camera)
    const el=views[i]
    Object.assign(el.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
    el.children[0].textContent='P'+(p.id+1)+(p.source==='bot'?' BOT':'')+'  '+p.score+'/'+s.goal+'  '+arsenal[p.weapon].name.toUpperCase()
    el.children[1].style.opacity=p.cool>.1?.45:1
    el.children[2].textContent=(p.wall?'WALLRUN  ':'')+bonuses.filter(b=>p[b.id]>s.time).map(b=>b.name+' '+Math.ceil(p[b.id]-s.time)+'s\n').join('')+(p.immune>0?'SCHUTZ '+Math.ceil(p.immune)+'s  ':'')+'ECHO '+(p.pulse?Math.ceil(p.pulse)+'s':p.source==='keys'?'[Q]':'[LB]')
    el.children[3].textContent=p.dead?'P'+(p.killer+1)+' trifft dich':s.time-p.hit<.9?(s.gunGame?arsenal[p.weapon].name.toUpperCase():' +1 TREFFER'):s.time-p.got<1.1?p.pickup:''
    el.classList.toggle('dead',!!p.dead)
  })
}
