// The eight guest performers use the same face and hand positions as the first four.
// Each costume has its own silhouette behind the body and details in front of the hair.
export const costumes = [
  ['Yuzu', '#ff803c', '#ba3349', '#ffdc86', '#ffdbb0', '#ec906a', '#fc7a88'],
  ['Momo', '#ff94bb', '#b54384', '#fff0e0', '#c87c59', '#91465a', '#ff8978'],
  ['Astra', '#5a5adc', '#332174', '#a281ff', '#ffdbb0', '#ec906a', '#fc7a88'],
  ['Byte', '#8df344', '#167b60', '#ebff9a', '#9f5847', '#693253', '#f6827c'],
  ['Coral', '#23ccce', '#146290', '#caffed', '#efae7a', '#b75753', '#e56858'],
  ['Lyra', '#ffcf69', '#cb652d', '#ffffdf', '#9e5541', '#643849', '#ef8179'],
  ['Pip', '#844945', '#48244c', '#ec9462', '#ffd9b9', '#ed947f', '#ff867f'],
  ['Ember', '#f7f0ff', '#9460aa', '#ffffff', '#b46d63', '#743d53', '#fb777f'],
]
export function costume(
  skin,
  { patch, put, poly, ink, white, gold, rose, light, mid, deep, hair, shade, shine, ice },
) {
  const sides = (fn) => {
    for (const k of [-1, 1]) fn(k, k === 1 ? 40 : 14)
  }
  function star(x, y, c) {
    put(x - 2, y, 5, 1, c)
    put(x, y - 2, 1, 5, c)
    put(x - 1, y - 1, 3, 3, c)
    put(x, y, 1, 1, white)
  }
  function back() {
    patch(12, 11, 30, 17, shade)
    if (skin === 8) {
      // A fox brush with a pale tip.
      poly(hair, 21, 39, 12, 43, 5, 39, 2, 30, 4, 19, 8, 25, 14, 28, 12, 34)
      poly(shine, 4, 19, 8, 25, 13, 28, 8, 27, 6, 31, 3, 29)
    } else if (skin === 9 || skin === 11) {
      sides((k, x) => {
        for (let i = 0; i < 3; i++) {
          const u = x + k * (i + 3),
            v = 9 + i * 7
          patch(u - 6, v, 12 - i, 12, shade)
          patch(u - 5, v, 10 - i, 9, hair)
          patch(u - 4, v + 2, 5, 3, shine)
        }
      })
    } else if (skin === 10 || skin === 14) {
      poly(shade, 13, 14, 41, 13, 47, 37, 35, 34, 11, 40, 4, 39, 9, 33)
      poly(hair, 14, 16, 19, 19, 15, 32, 8, 37)
      if (skin === 10)
        for (const [x, y] of [
          [11, 29],
          [9, 36],
          [42, 32],
        ])
          star(x, y, gold)
    } else if (skin === 12) {
      poly(hair, 16, 12, 9, 10, 5, 18, 3, 33, 12, 27, 8, 27, 16, 20)
      poly(shine, 10, 14, 6, 23, 11, 18)
      patch(10, 12, 6, 5, gold)
    } else if (skin === 13) {
      sides((k, x) => {
        for (let i = 0; i < 3; i++) {
          const u = x + k * (11 - i * 2),
            v = 14 + i * 7
          poly(i === 1 ? '#96c5ff' : white, x - k * 8, v + 8, u, v, u - k * 3, v + 8, x - k * 7, v + 14)
        }
      })
    } else {
      poly('#d21358', 20, 29, 6, 22, 2, 11, 20, 19, 36, 19, 51, 10, 48, 23, 35, 30)
      poly(hair, 18, 13, 39, 11, 43, 36, 32, 30, 14, 39, 7, 37, 11, 35, 7, 32)
    }
  }
  function coat() {
    const trim = [rose, white, gold, '#adff2d', gold, white, '#8dec48', '#ff325c'][skin - 8]
    if (skin === 9) {
      patch(21, 29, 14, 11, white)
      put(24, 30, 8, 7, '#ffd9cd')
      star(28, 33, rose)
    } else if (skin === 11 || skin === 14) {
      patch(15, 26, 23, 6, trim)
      for (const x of [24, 31]) put(x, 30, 1, 6, white)
      put(25, 34, 6, 1, mid)
    } else {
      poly(trim, 18, 26, 23, 27, 28, 33, 34, 27, 37, 27, 29, 36, 26, 36)
      put(18, 37, 18, 2, trim)
      patch(26, 31, 5, 4, skin === 13 ? gold : light)
      put(27, 31, 2, 2, white)
    }
  }
  function head() {
    if (skin === 8) {
      sides((k, x) => {
        poly(hair, x + k * 4, 1, x + k * 3, 14, x - k * 8, 9)
        poly('#ffe1ce', x + k * 2, 4, x + k, 12, x - k * 5, 9)
        put(x - 2, 21, 4, 1, rose)
        put(x - 1, 23, 3, 1, rose)
      })
      star(13, 14, gold)
    } else if (skin === 9) {
      for (const [x, y] of [
        [11, 5],
        [16, 2],
        [23, 1],
        [31, 2],
        [36, 5],
      ])
        patch(x, y, 10, 7, white)
      put(15, 9, 25, 3, rose)
      patch(29, 3, 7, 6, '#ec2341')
      put(30, 4, 2, 2, white)
      put(34, 2, 4, 2, '#35be68')
      patch(14, 11, 7, 3, light)
    } else if (skin === 10) {
      poly('#4a2981', 11, 11, 21, 2, 37, 1, 42, 6, 34, 5, 39, 11)
      put(14, 8, 25, 3, mid)
      patch(5, 11, 44, 4, '#352164')
      put(8, 13, 38, 1, '#9464ff')
      patch(12, 6, 8, 8, gold)
      patch(15, 5, 6, 7, '#442575')
      star(36, 10, gold)
    } else if (skin === 11) {
      sides((k, x) => {
        patch(x - 5, 1, 11, 10, shade)
        patch(x - 4, 2, 9, 7, hair)
        put(x - 2, 3, 5, 2, shine)
        patch(x - 3, 13, 7, 10, ink)
        patch(x - 2, 14, 5, 8, mid)
      })
      patch(16, 9, 24, 6, ink)
      for (const x of [17, 28]) {
        patch(x, 10, 10, 4, light)
        put(x + 2, 10, 2, 3, ice)
      }
      put(26, 11, 2, 2, ink)
    } else if (skin === 12) {
      poly('#252449', 8, 3, 19, 7, 24, 2, 32, 2, 37, 7, 46, 3, 41, 12, 14, 12)
      put(14, 11, 27, 2, gold)
      star(27, 7, white)
      poly(ink, 14, 14, 16, 13, 36, 20, 37, 22)
      patch(29, 17, 9, 7, ink)
      put(32, 19, 3, 2, gold)
      patch(13, 21, 4, 5, gold)
    } else if (skin === 13) {
      patch(15, 1, 24, 4, gold)
      put(17, 2, 20, 1, white)
      sides((k, x) => {
        poly(white, x + k * 6, 7, x + k * 5, 15, x, 18, x - k * 3, 12)
        star(x, 14, gold)
      })
      star(27, 11, light)
    } else if (skin === 14) {
      const green = '#82dc41'
      patch(10, 5, 34, 9, green)
      sides((k, x) => {
        const u = x - k * 3
        patch(u - 5, 1, 11, 11, green)
        patch(u - 3, 2, 7, 7, white)
        patch(u - 2, 3, 5, 5, ink)
        put(u - 1, 4, 2, 2, white)
        patch(x - 4, 12, 7, 14, green)
        patch(x - 3, 14, 5, 3, '#ff838a')
      })
      put(24, 11, 7, 1, ink)
      put(23, 10, 1, 1, ink)
      put(31, 10, 1, 1, ink)
    } else {
      sides((k, x) => {
        poly('#ef284c', x - k * 5, 11, x + k * 3, 8, x + k * 5, 1, x + k * 6, 10, x, 15)
        put(x - 1, 10, 4, 2, gold)
        poly(hair, x, 12, x - k * 2, 26, x + k * 4, 30, x + k, 24)
      })
      poly(rose, 23, 6, 32, 6, 26, 17, 27, 11)
      star(18, 13, gold)
    }
  }
  return { back, coat, head }
}
