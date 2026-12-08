/**
 * Generative lo-fi Web Audio API tape engine.
 * Used as a fallback when an <audio> track fails to load or decode.
 */

export interface SynthTapeEngine {
  start: () => void
  stop: () => void
  dispose: () => void
  isRunning: () => boolean
}

const CHORDS = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
]

export function createSynthTape(
  ctx: AudioContext,
  destination: AudioNode,
): SynthTapeEngine {
  let running = false
  let schedulerId: number | undefined
  let nextStepTime = 0
  let stepIndex = 0
  let padOscs: OscillatorNode[] = []
  let noiseSource: AudioBufferSourceNode | null = null
  let masterGain: GainNode | null = null

  const createNoiseBuffer = () => {
    const length = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.015
    }
    return buffer
  }

  const triggerKick = (time: number) => {
    if (!masterGain) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(110, time)
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12)
    gain.gain.setValueAtTime(0.28, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18)
    osc.connect(gain)
    gain.connect(masterGain)
    osc.start(time)
    osc.stop(time + 0.2)
  }

  const triggerHat = (time: number) => {
    if (!masterGain) return
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.35))
    }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = "highpass"
    filter.frequency.value = 5500
    const gain = ctx.createGain()
    gain.gain.value = 0.06
    src.connect(filter)
    filter.connect(gain)
    gain.connect(masterGain)
    src.start(time)
  }

  const updatePadChord = (chordIdx: number, time: number) => {
    const chord = CHORDS[chordIdx % CHORDS.length]
    padOscs.forEach((osc, i) => {
      const freq = chord[i % chord.length]
      osc.frequency.setTargetAtTime(freq, time, 0.08)
    })
  }

  const scheduleStep = (step: number, time: number) => {
    const beat = step % 16
    if (beat === 0) {
      updatePadChord(Math.floor(step / 16), time)
    }
    if (beat === 0 || beat === 6 || beat === 10) {
      triggerKick(time)
    }
    if (beat % 2 === 1) {
      triggerHat(time)
    }
  }

  const scheduler = () => {
    if (!running) return
    const lookAhead = 0.1
    const stepDuration = 60 / 80 / 2 // 80 BPM eighth notes
    while (nextStepTime < ctx.currentTime + lookAhead) {
      scheduleStep(stepIndex, nextStepTime)
      nextStepTime += stepDuration
      stepIndex++
    }
  }

  const start = () => {
    if (running) return
    running = true
    masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime)
    masterGain.gain.linearRampToValueAtTime(0.65, ctx.currentTime + 0.25)

    const padFilter = ctx.createBiquadFilter()
    padFilter.type = "lowpass"
    padFilter.frequency.value = 820
    padFilter.Q.value = 0.7

    const padGain = ctx.createGain()
    padGain.gain.value = 0.12

    padFilter.connect(padGain)
    padGain.connect(masterGain)
    masterGain.connect(destination)

    const initialChord = CHORDS[0]
    padOscs = initialChord.map((freq, idx) => {
      const osc = ctx.createOscillator()
      osc.type = "triangle"
      osc.frequency.value = freq
      osc.detune.value = (idx % 2 === 0 ? 1 : -1) * 5
      osc.connect(padFilter)
      osc.start()
      return osc
    })

    noiseSource = ctx.createBufferSource()
    noiseSource.buffer = createNoiseBuffer()
    noiseSource.loop = true
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = "bandpass"
    noiseFilter.frequency.value = 1200
    noiseSource.connect(noiseFilter)
    noiseFilter.connect(masterGain)
    noiseSource.start()

    nextStepTime = ctx.currentTime + 0.05
    stepIndex = 0
    schedulerId = window.setInterval(scheduler, 25)
  }

  const stop = () => {
    if (!running) return
    running = false
    if (schedulerId !== undefined) {
      clearInterval(schedulerId)
      schedulerId = undefined
    }
    padOscs.forEach((osc) => {
      try {
        osc.stop()
        osc.disconnect()
      } catch {
        /* ignore */
      }
    })
    padOscs = []
    if (noiseSource) {
      try {
        noiseSource.stop()
        noiseSource.disconnect()
      } catch {
        /* ignore */
      }
      noiseSource = null
    }
    if (masterGain) {
      try {
        masterGain.disconnect()
      } catch {
        /* ignore */
      }
      masterGain = null
    }
  }

  const dispose = () => {
    stop()
  }

  return {
    start,
    stop,
    dispose,
    isRunning: () => running,
  }
}
