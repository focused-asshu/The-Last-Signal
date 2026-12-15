// Static, seeded title backdrop. Render at the game's native resolution.
export function landscape() {
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 270
  const ctx = canvas.getContext('2d')!
  let seed = 127
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  const gradient = ctx.createLinearGradient(0, 0, 0, 186)
  ;['#0c1333','#253162','#61477c','#c56c86','#ffb079','#ffe5aa']
    .forEach((color, i) => gradient.addColorStop(i / 5, color))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 480, 270)
  for (let i = 0; i < 218; i++) {
    const x = random()*480, y = random()*125
    rect(x,y,1,1,random() < .6 ? '#b39cc1' : '#fff1cb')
    if (i % 28 === 0) {
      rect(x-2,y,5,1,'#ffdab685')
      rect(x,y-2,1,5,'#ffdab685')
    }
  }
  for (let i = 0; i < 54; i++) {
    rect(random()*480,103+random()*57,random()*69,random()*3,'#ffbd912e')
  }
  function ridge(points: number[], dark: string, light: string, snow: string) {
    let jitter = 0
    for (let x = 0; x < 480; x++) {
      const t = x / 480 * (points.length - 1), i = Math.min(points.length - 2, Math.floor(t))
      const slope = points[i+1] - points[i]
      jitter = .86*jitter + random()*4-2
      const y = Math.floor(points[i] + slope*(t-i) + jitter)
      rect(x, y, 1, 200-y, dark)
      const depth = Math.max(0,(161-y)*.45 + random()*6)
      rect(x,y,1,depth,light)
      for (let j = 0; j < depth; j++) {
        const fold = Math.sin((x+j*.65)*.36) + Math.sin((x+j)*.83)*.5
        if (fold + slope/34 > .6+j/depth) rect(x,y+j,1,1,snow)
        if (fold < j/depth-1.2) rect(x,y+j,1,1,dark)
      }
    }
  }
  ridge([95,117,101,132,119,152,135,156,126,144,113,125,96,110,80],
    '#825483','#c78396','#ffe0ae')
  ridge([119,81,130,113,148,139,167,178,161,151,127,139,94,121,96],
    '#443969','#83699a','#fbb39d')
  function pine(x: number, y: number, h: number, ink: string) {
    rect(x-1,y-h,2,h,ink)
    for (let j=2; j<h*.92; j++) {
      const w = j*.21*(.55+(j%(h/7))/(h/7)*.55) + random()*1.6
      rect(x-w,y-h+j,w*2,1,ink)
    }
  }
  for (let x=0; x<480; x++) {
    const y = 182 - 63*Math.pow(Math.abs(x-245)/245,2) + 4*Math.sin(x*.055)
    rect(x,y,1,194-y,'#242650')
    if (x%3===0) pine(x,y+2,4+random()*11,'#242650')
    if (random()<.085) rect(x,185+random()*6,2,1,'#ffba72')
  }
  // Lake reflection, broken into horizontal ripples.
  for (let y=194; y<270; y++) {
    ctx.drawImage(canvas,0,193-(y-194),480,1,random()*6-3,y,480,1)
    rect(0,y,480,1,'#32285870')
    for (let i=0;i<10;i++) rect(random()*480,y,random()*18,1,'#ffb1a333')
  }
  const ink = '#0d132e'
  // Beacon on the eastern ridge.
  for (let j=0; j<69; j++) {
    const w = 1+j*.14
    for (const side of [-1,1]) {
      rect(395+side*w,105+j,2,1,ink)
      rect(395+side*w*(j%14/7-1),105+j,1,1,ink)
    }
    if (j%14===0) rect(394-w,105+j,2*w+4,2,ink)
  }
  rect(395,87,2,22,ink)
  rect(388,102,16,3,ink)
  for (const r of [12,8,5]) rect(396-r,87-r,r*2,r*2,'#ff604020')
  rect(394,85,4,4,'#ff603b')
  rect(395,85,2,2,'#fff9ad')
  for (let x=0;x<480;x++) {
    const d=Math.abs(x-227)
    const y=269-d*.42+10*Math.sin(x*.044)
    rect(x,y,1,Math.max(0,271-y),ink)
    if (x%5===0 && d>75) pine(x,y+6,10+random()*d*.14,ink)
  }
  for (const [x,h] of [[4,148],[37,121],[64,90],[92,63],[455,139],[428,93],[475,164]])
    pine(x,224,h,ink)
  return canvas
}

