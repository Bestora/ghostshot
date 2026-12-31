export const walls=[
  [-20.5,0,1,42,5],[20.5,0,1,42,5],[0,-20.5,40,1,5],[0,20.5,40,1,5],
  [-6,-2,2,3,3],[6,2,2,3,3],[-2,6,3,2,2],[2,-6,3,2,2],
  [0,-9,2,2,2],[0,9,2,2,2],[-9,0,2,2,2],[9,0,2,2,2],
  ...[-1,1].flatMap(a=>[-1,1].flatMap(b=>[
    [a*13,b*13,4,2,3],[a*14,b*10,2,4,3],
    [a*5,b*14,4,2,2.7],[a*13,b*4,2,4,2.7]
  ]))
]
const spawns=[[-9,9],[9,-9],[9,9],[-9,-9]]
export const refuges=[-1,1].flatMap(a=>[-1,1].flatMap(b=>[
  [a*16,b*16],[a*5,b*17],[a*17,b*4],[a*17,b*11],[a*7,b*8]
]))
export function spawn(i){
  const [x,z]=spawns[i]
  return {x,z,y:0,vy:0,yaw:Math.atan2(-x,z),pitch:0,cool:0,immune:1,dead:0,pulse:0}
}
export function start(s){
  s.players=s.slots.flatMap((source,id)=>source===null?[]:[{...spawn(id),source,id,score:0}])
  if(s.players.length===1){
    const id=s.players[0].id===0?1:0
    s.players.push({...spawn(id),id,source:'bot',score:0})
  }
  s.traces=[]
  s.mode='play'
  s.time=0
}
export function respawn(p,players){
  const foes=players.filter(o=>o!==p&&o.dead<=0)
  let best=-Infinity,spot
  for(const [x,z] of refuges){
    let nearest=40,exposed=0
    for(const o of foes){
      const d=Math.hypot(o.x-x,o.z-z)
      nearest=Math.min(nearest,d)
      if(d<.1||cast({x,z},(o.x-x)/d,(o.z-z)/d,d)>=d)exposed++
    }
    const safety=Math.min(23,nearest)-exposed*11-(nearest<10?40:0)
      -(Math.hypot(p.x-x,p.z-z)<9?14:0)+Math.random()*5
    if(safety>best){best=safety;spot=[x,z]}
  }
  const [x,z]=spot
  Object.assign(p,spawn(0),{x,z,yaw:Math.atan2(-x,z),immune:3,aim:0})
}
function cast(p,dx,dz,max){
  let d=max
  for(const [x,z,w,h] of walls){
    const u=(x-p.x)/(dx||1e-8),v=(z-p.z)/(dz||1e-8)
    const a=w/2/Math.abs(dx||1e-8),b=h/2/Math.abs(dz||1e-8)
    const near=Math.max(u-a,v-b),far=Math.min(u+a,v+b)
    if(near>=0&&far>=near)d=Math.min(d,near)
  }
  return d
}
function bot(s,p,dt){
  const others=s.players.filter(o=>o!==p&&!o.dead)
  const dist=o=>Math.hypot(o.x-p.x,o.z-p.z)
  const o=others.sort((a,b)=>dist(a)-dist(b))[0]
  if(!o)return {}
  const d=dist(o)
  const visible=cast(p,(o.x-p.x)/d,(o.z-p.z)/d,d)>=d
  let angle=Math.atan2(o.x-p.x,p.z-o.z)-p.yaw
  angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  p.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*2.1)
  p.aim=visible?(p.aim||0)+dt:0
  const fire=p.aim>[3.4,2.1,1.2][s.difficulty]&&Math.abs(angle)<.2
  if(fire){p.aim=0;p.yaw+=(Math.random()-.5)*[.65,.36,.19][s.difficulty]}
  return {forward:d>6?.57:-.15,side:visible?Math.sin(s.time*1.35)*.48:.58,fire}
}
export function step(s,dt,controls,sound){
  s.time+=dt
  s.traces=s.traces.filter(t=>(t.life-=dt)>0)
  for(const p of s.players){
    if(p.dead>0){
      p.dead-=dt
      if(p.dead<=0)respawn(p,s.players)
      continue
    }
    const a=p.source==='bot'?bot(s,p,dt):controls(p)
    p.yaw+=(a.turn||0)*dt*3.1*s.sensitivity
    p.pitch=Math.max(-.85,Math.min(.85,p.pitch+(a.look||0)*dt*2*s.sensitivity))
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
    const len=Math.max(1,Math.hypot(a.forward||0,a.side||0))
    const move=dt*5.8/len
    const vx=(dx*(a.forward||0)-dz*(a.side||0))*move
    const vz=(dz*(a.forward||0)+dx*(a.side||0))*move
    const free=(u,v)=>!walls.some(([x,z,w,h])=>Math.abs(u-x)<w/2+.38&&Math.abs(v-z)<h/2+.38)
    if(free(p.x+vx,p.z))p.x+=vx
    if(free(p.x,p.z+vz))p.z+=vz
    if(a.jump&&p.y===0){p.vy=6.9;sound('jump')}
    p.vy-=18*dt
    p.y=Math.max(0,p.y+p.vy*dt)
    p.cool=Math.max(0,p.cool-dt)
    p.immune=Math.max(0,p.immune-dt)
    p.pulse=Math.max(0,p.pulse-dt)
    if(a.echo&&!p.pulse){p.pulse=7;sound('echo')}
    if(!a.fire||p.cool)continue
    p.cool=.65
    p.immune=0
    let range=cast(p,dx,dz,60),target=null
    for(const o of s.players){
      if(o===p||o.dead||o.immune)continue
      const x=o.x-p.x,z=o.z-p.z,t=x*dx+z*dz
      if(t<0||t>range||Math.abs(x*dz-z*dx)>.72+t*.047||Math.abs(p.y-o.y+t*Math.tan(p.pitch))>1.17+t*.025)continue
      target=o
      range=t
    }
    s.traces.push({id:p.id,x:p.x,z:p.z,y:1.26+p.y,dx,dz,dy:Math.tan(p.pitch),range,life:.27})
    sound(target?'hit':'shot')
    if(target){
      target.dead=1.6
      target.killer=p.id
      p.hit=s.time
      if(++p.score>=s.goal){s.winner=p.id;s.mode='end';return}
    }
  }
}
