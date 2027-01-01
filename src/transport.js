import mqtt from 'mqtt'

// A random room secret travels only in the invitation. Topics use public keys.
// One MQTT subscription per browser. Never retain or queue game packets offline.
const brokers = import.meta.env.VITE_GHOSTSHOT_MQTT
  ? [import.meta.env.VITE_GHOSTSHOT_MQTT]
  : [
      'wss://broker.emqx.io:8084/mqtt',
      'wss://broker.hivemq.com:8884/mqtt',
      'wss://test.mosquitto.org:8081/mqtt',
    ]
const encode = (data) =>
  btoa(String.fromCharCode(...data))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
const decode = (text) =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const curve = { name: 'ECDH', namedCurve: 'P-256' }
const random = (size) => crypto.getRandomValues(new Uint8Array(size))
export function invitation(hash) {
  const match = /^#join=([0-2])\.([\w-]{87})\.([\w-]{22})$/.exec(hash)
  if (match && brokers[+match[1]]) return { broker: +match[1], host: match[2], password: match[3] }
  return null
}
function inviteLink(broker, host, password) {
  const url = new URL(
    location.protocol === 'file:' || location.hostname.endsWith('.chatgpt.site')
      ? 'https://bestora.github.io/ghostshot/'
      : location.origin + location.pathname,
  )
  url.hash = ['join=' + broker, host, password].join('.')
  return url.href
}
async function pairKey(privateKey, other, password) {
  const publicKey = await crypto.subtle.importKey('raw', decode(other), curve, false, [])
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256)
  const material = await crypto.subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: decode(password), info: encoder.encode('ghostshot-v1') },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

// MQTT works across restrictive networks. Upgrade each pair independently once
// the encrypted exchange of ICE candidates establishes a direct data channel.
async function direct(peer, offer) {
  if (!window.RTCPeerConnection || peer.pc) return
  const pc = (peer.pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }],
  }))
  function bind(channel) {
    channel.binaryType = 'arraybuffer'
    channel.onmessage = (e) => peer.receive(new Uint8Array(e.data))
    channel.onopen = () => {
      peer.channel = channel
    }
    channel.onclose = () => {
      peer.channel = null
    }
  }
  if (offer) {
    pc.ondatachannel = (e) => bind(e.channel)
    await pc.setRemoteDescription(offer)
  } else bind(pc.createDataChannel('game', { ordered: true }))
  await pc.setLocalDescription(offer ? await pc.createAnswer() : await pc.createOffer())
  if (pc.iceGatheringState !== 'complete')
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 3000)
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          clearTimeout(timeout)
          resolve()
        }
      }
    })
  if (pc.connectionState !== 'closed' && pc.localDescription?.sdp.includes('a=candidate:'))
    await peer.send({ rtc: pc.localDescription.toJSON() })
}
function dial(url, onMessage, onReady) {
  const client = mqtt.connect(url, {
    clean: true,
    keepalive: 20,
    reconnectPeriod: 2400,
    connectTimeout: 7000,
    resubscribe: false,
    queueQoSZero: false,
    clientId: 'gs-' + encode(random(12)),
  })
  client.on('error', () => {}) // The reconnect and room timers handle broker failures.
  client.on('message', onMessage)
  client.on('connect', () => onReady(client))
  return client
}

export async function openTransport(n, invite, events) {
  const identity = await crypto.subtle.generateKey(curve, false, ['deriveBits'])
  const self = encode(new Uint8Array(await crypto.subtle.exportKey('raw', identity.publicKey)))
  const host = invite?.host ?? self
  const password = invite?.password ?? encode(random(16))
  const room = 'ghostshot/v1/' + host + '/'
  const clients = [],
    links = new Map()
  if (n.closed) return
  const directReady = (p) => p?.channel?.readyState === 'open' && p.pc.connectionState === 'connected'
  function drop(id) {
    const peer = links.get(id)
    if (!peer) return
    links.delete(id)
    peer.pc?.close()
    if (peer.ready && !n.closed) events.leave(id)
  }
  function link(id) {
    const topic = room + (n.host ? 'down/' : 'up/') + id
    const key = pairKey(identity.privateKey, n.host ? id : host, password)
    key.catch(() => {
      if (!n.host) n.error = 'invalid'
      else drop(id)
    })
    const peer = { last: performance.now(), seq: 0, received: 0, challenge: encode(random(16)) }
    links.set(id, peer)
    peer.send = async (data) => {
      if (links.get(id) !== peer) return
      const binary = data instanceof Uint8Array
      const payload = binary ? data : encoder.encode(JSON.stringify(data))
      const packet = new Uint8Array(17 + payload.length + 16)
      packet.set(random(12))
      new DataView(packet.buffer).setUint32(12, ++peer.seq)
      packet[16] = Number(binary)
      const additionalData = encoder.encode(topic)
      // The sequence and kind are authenticated along with the sender's topic.
      const bytes = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: packet.subarray(0, 12),
          additionalData: new Uint8Array([...additionalData, ...packet.subarray(12, 17)]),
        },
        await key,
        payload,
      )
      packet.set(new Uint8Array(bytes), 17)
      if (directReady(peer) && peer.channel.bufferedAmount < 128 * 1024) peer.channel.send(packet)
      else if (n.client?.connected) n.client.publish(topic, packet, { qos: 0, retain: false })
    }
    peer.receive = async (packet) => {
      try {
        if (packet.length < 33 || packet.length > 65536) return
        const seq = new DataView(packet.buffer, packet.byteOffset).getUint32(12)
        const from = room + (n.host ? 'up/' : 'down/') + id
        const data = new Uint8Array(
          await crypto.subtle.decrypt(
            {
              name: 'AES-GCM',
              iv: packet.subarray(0, 12),
              additionalData: new Uint8Array([...encoder.encode(from), ...packet.subarray(12, 17)]),
            },
            await key,
            packet.subarray(17),
          ),
        )
        if (links.get(id) !== peer || seq <= peer.received || n.closed) return
        peer.received = seq
        peer.last = performance.now()
        if (packet[16]) {
          if (!n.host && peer.ready) events.world(data)
          return
        }
        const msg = JSON.parse(decoder.decode(data))
        if (n.host && msg.hello) return await peer.send({ challenge: peer.challenge })
        if (!n.host && msg.challenge) {
          peer.ready = true
          return await peer.send({ proof: msg.challenge })
        }
        if (n.host && msg.proof === peer.challenge) {
          events.join(id)
          if (!peer.ready && n.peers.has(id)) direct(peer).catch(() => {})
          peer.ready = true
          return
        }
        if (!peer.ready) return
        if (msg.bye) return drop(id)
        if (msg.rtc?.type === (n.host ? 'answer' : 'offer')) {
          if (n.host) await peer.pc?.setRemoteDescription(msg.rtc)
          else await direct(peer, msg.rtc)
        } else if (msg.input !== undefined) events.control(id, msg.input)
      } catch {
        // Ignore invalid packets and keep using the broker if RTC negotiation fails.
      }
    }
    return peer
  }

  function receive(topic, bytes) {
    const id = topic.slice(topic.lastIndexOf('/') + 1)
    if (
      n.closed ||
      bytes.length < 33 ||
      bytes.length > 65536 ||
      !/^[\w-]{87}$/.test(id) ||
      (!n.host && id !== self)
    )
      return
    if (!links.has(id) && links.size >= 8) return
    const peer = links.get(id) || link(id)
    peer.receive(bytes)
  }
  const hello = () => n.send(self, { hello: true })
  if (!n.host) {
    n.server = self
    link(self)
  }
  n.direct = (id) => directReady(links.get(id))
  n.send = (id, message) =>
    links
      .get(id)
      ?.send(message)
      .catch(() => {})
  const timers = []
  const start = (broker) => {
    if (n.closed || n.client) return
    const client = dial(brokers[broker], receive, (c) => {
      c.subscribe(room + (n.host ? 'up/+' : 'down/' + self), { qos: 0 }, (err, granted) => {
        if (n.closed || err || granted?.[0]?.qos !== 0) return
        if (n.client && n.client !== c) return
        n.client = c
        for (const other of clients) if (other !== c) other.end(true)
        if (n.host) n.link = inviteLink(broker, host, password)
        else hello()
      })
    })
    clients.push(client)
  }
  const heartbeat = setInterval(() => {
    if (!n.host && !n.active && n.client?.connected) hello()
    if (n.host)
      for (const [id, p] of links) {
        if (n.loading?.has(id) && performance.now() < n.readyBy) continue
        if (performance.now() - p.last > (p.ready ? 12000 : 5000)) drop(id)
      }
  }, 1200)
  n.close = () => {
    clearInterval(heartbeat)
    timers.forEach(clearTimeout)
    const jobs = Array.from(links.values(), (p) => p.send({ bye: true }))
    Promise.allSettled(jobs).then(() => {
      for (const id of links.keys()) drop(id)
      for (const client of clients) client.end()
    })
  }
  if (invite) start(invite.broker)
  else brokers.forEach((_, i) => timers.push(setTimeout(() => start(i), i * 2200)))
}
