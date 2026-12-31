// Dilate only the silhouette alpha. Neither the source pixels nor their fill go to the scanner.
export function scanSprite(T, source, color) {
  const edge = document.createElement('canvas'),
    pad = 5
  const w = (edge.width = source.width + 2 * pad),
    h = (edge.height = source.height + 2 * pad)
  const ctx = edge.getContext('2d')
  for (const [r, tint] of [
    [4, '#20122e'],
    [3, color],
    [1, '#ffffff'],
  ]) {
    const layer = document.createElement('canvas')
    layer.width = w
    layer.height = h
    const c = layer.getContext('2d')
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        if (i * i + j * j <= r * r) c.drawImage(source, pad + i, pad + j)
      }
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = tint
    c.fillRect(0, 0, w, h)
    ctx.drawImage(layer, 0, 0)
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.drawImage(source, pad, pad)
  const map = new T.CanvasTexture(edge)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.NearestFilter
  map.minFilter = T.LinearFilter
  map.generateMipmaps = false
  const outline = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false }),
  )
  outline.scale.set((2.45 * w) / source.width, (2.15 * h) / source.height, 1)
  outline.renderOrder = 10
  return outline
}
