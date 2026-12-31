// All weapons share the same world units, but have different fire patterns.
export const arsenal=[
  {name:'Pulsar', delay:.65, range:60, spread:0, width:.044},
  {name:'Fächer', delay:.94, range:15, spread:.26, width:.045, pellets:7},
  {name:'Wirbel', delay:.15, range:25, spread:.11, width:.025},
  {name:'Lanze', delay:1.04, range:60, spread:0, width:.028, scope:true},
  {name:'Nova', delay:1.12, range:60, spread:0, width:.042, rocket:true},
  {name:'Klinge',delay:.46,range:2.8,melee:true}
]
export const stages=[4,2,3,1,0,5]
export function enableGunGame(s){
  s.gunGame=true
  s.goal=stages.length
  for(const p of s.players){
    p.weapon=stages[Math.min(stages.length-1,p.score)]
    p.cool=0
  }
  s.traces=[]
  s.rockets=[]
}

// Original voxel view models with a common rear grip and interchangeable barrels.
export function blaster(T,make,id,color,shadow){
  const model=new T.Group()
  const ink='#16142c',body='#403964',trim='#908ab7',white='#e1ecff',gold='#ffd45c'
  function block(x,y,z,w,h,d,c,lit=false){
    return make(model,x,y,z,w,h,d,c,lit)
  }
  block(0,-.074,.042,.118,.135,.147,ink)
  block(0,-.105,.09,.16,.118,.175,shadow)
  block(0,-.158,.143,.18,.062,.133,color)
  block(0,-.207,.21,.157,.068,.25,body)
  if(id===5){
    block(0,.01,0,.062,.27,.055,ink)
    block(0,.027,0,.24,.036,.094,trim)
    block(0,.055,0,.128,.045,.086,gold,true)
    block(0,.346,0,.084,.56,.05,color,true)
    block(.014,.36,.027,.025,.59,.012,'#ffffff',true)
    block(.015,.655,0,.054,.074,.05,color,true)
    block(.029,.703,0,.026,.046,.048,white,true)
    block(-.034,.328,0,.03,.515,.053,shadow)
    return model
  }
  block(0,0,.03,.165,.14,.245,ink)
  block(0,.01,.147,.145,.098,.03,body)
  block(0,.018,.166,.086,.04,.01,ink)
  block(0,.019,.174,.059,.013,.012,color,true)
  for(const k of [-1,1]){
    block(k*.074,.047,.03,.033,.07,.224,trim)
    block(k*.053,.081,.09,.024,.044,.045,ink)
    block(k*.053,.09,.116,.016,.009,.01,color,true)
  }
  if(id===0){
    block(0,.03,-.12,.144,.118,.31,trim)
    block(0,.012,-.249,.14,.14,.103,ink)
    block(0,.016,-.3,.114,.117,.077,color)
    block(0,.084,-.15,.036,.038,.06,body)
    block(0,.048,-.015,.169,.058,.197,color)
    for(let i=0;i<3;i++)block(0,.049,-.051+i*.035,.176,.041,.013,body)
  }else if(id===1){
    block(0,0,-.065,.27,.12,.23,body)
    block(0,.059,-.06,.22,.077,.25,color)
    block(0,.09,-.05,.076,.031,.2,ink)
    for(const k of [-1,1]){
      block(k*.077,0,-.27,.14,.14,.35,trim)
      for(let j=0;j<4;j++)block(k*.077,0,-.15-j*.076,.152,.153,.045,j===3?gold:ink)
      block(k*.101,-.016,.046,.054,.099,.085,'#f65a5b')
    }
    block(0,-.08,-.28,.335,.04,.138,shadow)
  }else if(id===2){
    block(0,.016,-.103,.196,.137,.275,body)
    block(0,.06,-.071,.198,.066,.188,color)
    block(0,.005,-.282,.105,.127,.225,ink)
    for(let i=0;i<4;i++)block(0,.013,-.225-i*.045,.128,.145,.019,i%2?shadow:trim)
    block(-.12,-.056,-.004,.088,.178,.128,ink)
    for(let i=0;i<4;i++)block(-.153,.016-i*.036,-.006,.032,.018,.084,gold)
    block(0,.096,-.04,.037,.021,.17,white)
  }else if(id===3){
    block(0,.022,-.159,.132,.13,.405,trim)
    for(const k of [-1,1]){
      block(k*.051,.023,-.418,.062,.09,.443,ink)
      block(k*.051,.068,-.404,.031,.02,.413,color,true)
      block(k*.075,.048,-.112,.022,.032,.312,color)
    }
    block(0,.113,-.042,.081,.09,.176,ink)
    block(0,.136,-.034,.112,.096,.2,body)
    block(0,.136,.069,.083,.066,.025,ink)
    block(0,.136,.086,.063,.046,.015,color,true)
  }else{
    block(0,.016,-.142,.251,.225,.38,ink)
    block(0,.02,-.159,.19,.28,.39,body)
    for(let i=0;i<4;i++){
      const c=i%2?color:trim
      block(0,.024,-.1-i*.085,.293,.193,.054,c)
      block(0,.024,-.1-i*.085,.191,.29,.054,c)
    }
    block(0,.02,-.39,.31,.3,.103,ink)
    block(0,.02,-.4,.344,.197,.09,shadow)
    block(0,.14,-.143,.064,.075,.29,ink)
    block(0,.148,.006,.034,.022,.01,gold,true)
    block(-.142,.01,.001,.038,.072,.126,'#ff8159')
  }
  return model
}
