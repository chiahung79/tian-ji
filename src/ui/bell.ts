import { shallowRef } from 'vue'
import type { Sky } from './river.ts'

/** The bell and the river, made in the browser while playing. No recording is involved. */

/**
 * One stroke as a set of pure tones. Everything stays below 1.2 kHz and swells in rather than clicks, so it is round
 * and never sharp. The bell of the first generation is the youngest and brightest; it deepens as it ages.
 */
function stroke(sky: Sky) {
  const hum = { night: 174, dusk: 174, rain: 164, dawn: 155 }[sky]
  return ([[1, 0.5, 7], [1.006, 0.3, 6.4], [2, 0.26, 4.2], [2.41, 0.11, 2.8], [3.01, 0.08, 2], [4.2, 0.035, 1.1], [5.43, 0.014, 0.7]] as const)
    .map(([ratio, gain, last]) => ({ hz: hum * ratio, gain, last }))
}

/** Plays one stroke. Also used to render a sample, hence any kind of context. */
export function toll(ctx: BaseAudioContext, out: AudioNode, at: number, sky: Sky) {
  const soft = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1400, Q: 0.3 })
  soft.connect(out)
  for (const { hz, gain, last } of stroke(sky)) {
    const tone = new OscillatorNode(ctx, { frequency: hz })
    const level = new GainNode(ctx, { gain: 0 })
    level.gain.setValueAtTime(0.0001, at)
    level.gain.linearRampToValueAtTime(gain * 0.42, at + 0.018)
    level.gain.exponentialRampToValueAtTime(0.0001, at + last)
    tone.connect(level).connect(soft)
    tone.start(at)
    tone.stop(at + last)
  }
}

/** Slow water, and rain on it in the second generation: filtered noise that never repeats audibly. */
export function water(ctx: BaseAudioContext, out: AudioNode, sky: Sky) {
  const length = ctx.sampleRate * 7
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let low = 0
  for (let i = 0; i < length; i += 1) data[i] = low = low * 0.96 + (Math.random() * 2 - 1) * 0.12
  // The end runs into the beginning, so the loop has no seam
  const seam = Math.floor(ctx.sampleRate / 2)
  for (let i = 0; i < seam; i += 1) {
    const share = i / seam
    data[i] = (data[i] ?? 0) * Math.sqrt(share) + (data[length - seam + i] ?? 0) * Math.sqrt(1 - share)
  }
  const bed = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopEnd: (length - seam) / ctx.sampleRate })
  const swell = new GainNode(ctx, { gain: 0.16 })
  const tide = new OscillatorNode(ctx, { frequency: 0.11 })
  tide.connect(new GainNode(ctx, { gain: 0.05 })).connect(swell.gain)
  bed.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 520, Q: 0.4 })).connect(swell).connect(out)
  if (sky === 'rain') {
    bed.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2100, Q: 0.4 })).connect(new GainNode(ctx, { gain: 0.14 })).connect(out)
  }
  bed.start()
  tide.start()
  return (when: number) => {
    bed.stop(when)
    tide.stop(when)
  }
}

const KEY = 'tianji-duchuan-quiet'
function remembered() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}
/** The player's own wish. Kept apart from the chronicles and not part of any backup. */
export const quiet = shallowRef(remembered())

let ctx: AudioContext | undefined
let out: GainNode | undefined
let ringing: GainNode | undefined
let river: { sky: Sky; level: GainNode; stop: (when: number) => void } | undefined

/** Browsers allow sound only after a touch or a key, so every press comes by here first. */
export function wake() {
  if (quiet.value) return
  try {
    if (!ctx) {
      ctx = new AudioContext()
      out = new GainNode(ctx, { gain: 0.8 })
      out.connect(ctx.destination)
      document.addEventListener('visibilitychange', () => void (document.hidden ? ctx?.suspend() : quiet.value || ctx?.resume()))
    }
    if (ctx.state !== 'running') void ctx.resume()
  } catch {
    // Without sound the game is whole.
  }
}
export function strike(sky: Sky) {
  wake()
  if (quiet.value || !ctx || !out) return
  // Struck again, a bell does not grow louder and louder: the new stroke takes over from the last one
  ringing?.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
  ringing = new GainNode(ctx)
  ringing.connect(out)
  toll(ctx, ringing, ctx.currentTime + 0.01, sky)
}
/** Lets the river of one generation be heard, or none. */
export function flow(sky: Sky | null) {
  if (river?.sky === sky || !ctx || !out) return
  // One river fades into the next
  const now = ctx.currentTime
  river?.level.gain.setTargetAtTime(0, now, 0.4)
  river?.stop(now + 2.5)
  river = undefined
  if (!sky || quiet.value) return
  const level = new GainNode(ctx, { gain: 0 })
  level.gain.setTargetAtTime(1, now, 0.6)
  level.connect(out)
  river = { sky, level, stop: water(ctx, level, sky) }
}
export function hush(wish: boolean) {
  quiet.value = wish
  try {
    if (wish) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // It still holds for this visit.
  }
  if (wish) {
    flow(null)
    void ctx?.suspend()
  } else wake()
}
