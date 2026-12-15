let ac
export function unlock() {
  if (!window.AudioContext) return
  ac ??= new AudioContext()
  if (ac.state === 'suspended') ac.resume().catch(() => {})
}
const tones = {
  tiny: [1046, 1568, 2093],
  giant: [262, 196, 98, 65],
  dragon: [196, 294, 392, 587, 784],
  kitty: [580],
  start: [392, 523, 659, 784],
  star: [1046, 1318],
  pet: [659, 880, 1046, 1318],
  land: [115],
  j: [320, 480, 640, 960],
  jump: [320, 520],
  f: [392, 523, 784, 1046, 1568],
  fall: [523, 392, 294, 196, 131],
  b: [165, 103],
  p: [494, 622, 740],
  o: [220, 440],
  tap: [784, 988],
  win: [523, 659, 784, 1046, 784, 1046, 1318],
}
export function play(type) {
  if (!ac || !tones[type]) return
  tones[type].forEach((freq, i) => {
    const osc = ac.createOscillator(),
      gain = ac.createGain()
    const start = ac.currentTime + i * (type === 'win' ? 0.14 : 0.067)
    osc.type = ['b', 'giant', 'kitty', 'dragon'].includes(type) ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(freq, start)
    if (['jump', 'j', 'o'].includes(type))
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, start + 0.115)
    if (type === 'kitty') {
      osc.frequency.exponentialRampToValueAtTime(995, start + 0.1)
      osc.frequency.exponentialRampToValueAtTime(470, start + 0.45)
    }
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.exponentialRampToValueAtTime(type === 'land' ? 0.025 : 0.093, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + (type === 'win' || type === 'kitty' ? 0.64 : 0.28))
    osc.connect(gain).connect(ac.destination)
    osc.start(start)
    osc.stop(start + 0.66)
  })
}
