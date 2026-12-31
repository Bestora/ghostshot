// Per-view rope. A hidden opponent must not give away their position with a visible cable.
export function tether(T, scene, color) {
  const part = (geometry, tint) => {
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: tint }))
    mesh.visible = false
    scene.add(mesh)
    return mesh
  }
  const line = part(new T.BoxGeometry(1, 1, 1), color)
  const tip = part(new T.OctahedronGeometry(0.2), '#fff386')
  const cuff = part(new T.BoxGeometry(0.13, 0.12, 0.19), '#333053')
  const ring = part(new T.BoxGeometry(0.147, 0.14, 0.05), color)
  const hand = new T.Vector3(),
    pin = new T.Vector3()
  return (p, camera, own, visible) => {
    const on = !!p.hook && !p.dead && !p.down && (own || visible)
    line.visible = tip.visible = on
    cuff.visible = ring.visible = on && own
    if (!on) return
    const h = p.hook
    pin.set(h.x, h.y, h.z)
    if (own)
      hand
        .set(-Math.min(0.34, camera.aspect * 0.3), -0.22, -0.57)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
    else hand.set(p.x, p.y + 1, p.z)
    const length = hand.distanceTo(pin)
    line.position.lerpVectors(hand, pin, 0.5)
    line.scale.set(0.043, 0.043, length)
    line.lookAt(pin)
    tip.position.copy(pin)
    if (own) {
      cuff.position.copy(hand)
      cuff.lookAt(pin)
      ring.position.copy(hand)
      ring.quaternion.copy(cuff.quaternion)
      ring.translateZ(0.07)
    }
  }
}
