"use client"

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioCtx) {
      audioCtx = new AudioCtx()
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume()
  }
  return audioCtx
}

/**
 * Synthesizes Japanese shrine sounds (chime, hyoshigi wood clapper, water drip, temple bell)
 * using Web Audio API without external audio files.
 */
export function playZenSound(
  type:
    | "chime"
    | "wood"
    | "water"
    | "gong"
    | "paper"
    | "slash"
    | "shoji"
    | "bamboo"
    | "flame"
    | "matsuri"
    | "jumpscare"
    | "oniWarn" = "chime",
  isDark = false,
) {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    if (type === "slash") {
      // Katana swift blade slash + air swoosh
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(isDark ? 1600 : 2400, now)
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.18)

      gain.gain.setValueAtTime(0.18, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)

      // Add high metallic blade sheen
      const metalOsc = ctx.createOscillator()
      const metalGain = ctx.createGain()
      metalOsc.type = "triangle"
      metalOsc.frequency.setValueAtTime(isDark ? 3200 : 4800, now)
      metalOsc.frequency.exponentialRampToValueAtTime(400, now + 0.1)

      metalGain.gain.setValueAtTime(0.12, now)
      metalGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1)

      metalOsc.connect(metalGain)
      metalGain.connect(ctx.destination)
      metalOsc.start(now)
      metalOsc.stop(now + 0.1)

      // Sub-bass heavy punch impact (Park Jonggun UI strike impact)
      const bassOsc = ctx.createOscillator()
      const bassGain = ctx.createGain()
      bassOsc.type = "sine"
      bassOsc.frequency.setValueAtTime(120, now)
      bassOsc.frequency.exponentialRampToValueAtTime(32, now + 0.3)

      bassGain.gain.setValueAtTime(0.32, now)
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)

      bassOsc.connect(bassGain)
      bassGain.connect(ctx.destination)
      bassOsc.start(now)
      bassOsc.stop(now + 0.3)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.18)
      return
    }

    if (type === "shoji") {
      // Wooden sliding door sliding friction
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sawtooth"
      osc.frequency.setValueAtTime(isDark ? 90 : 120, now)
      osc.frequency.linearRampToValueAtTime(isDark ? 70 : 95, now + 0.4)

      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.4)
      return
    }

    if (type === "wood") {
      // Hyōshigi wooden clappers
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(isDark ? 320 : 640, now)
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.08)

      gain.gain.setValueAtTime(0.14, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.08)
      return
    }

    if (type === "water") {
      // Chōzubachi water drip / droplet
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(isDark ? 440 : 880, now)
      osc.frequency.exponentialRampToValueAtTime(isDark ? 660 : 1320, now + 0.06)

      gain.gain.setValueAtTime(0.12, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.25)
      return
    }

    if (type === "bamboo") {
      // Omikuji canister bamboo sticks shaking / hollow wood clack
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(isDark ? 520 : 780, now)
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.09)

      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.09)
      return
    }

    if (type === "jumpscare") {
      // Yūrei Guardian Oni awakening stinger: sub-bass slam + bowed tritone scrape + filtered shriek
      const sub = ctx.createOscillator()
      const subGain = ctx.createGain()
      sub.type = "sine"
      sub.frequency.setValueAtTime(105, now)
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.95)
      subGain.gain.setValueAtTime(0.36, now)
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15)
      sub.connect(subGain)
      subGain.connect(ctx.destination)
      sub.start(now)
      sub.stop(now + 1.2)

      // Dissonant metallic tritone scrape
      ;[146.83, 207.65, 622.25].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const filter = ctx.createBiquadFilter()
        const g = ctx.createGain()
        osc.type = i === 2 ? "sawtooth" : "triangle"
        osc.frequency.setValueAtTime(freq * 1.18, now)
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.85)
        filter.type = "bandpass"
        filter.frequency.setValueAtTime(900 + i * 450, now)
        filter.frequency.exponentialRampToValueAtTime(280, now + 0.9)
        filter.Q.value = 3.2
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(i === 2 ? 0.08 : 0.14, now + 0.025)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05)
        osc.connect(filter)
        filter.connect(g)
        g.connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 1.1)
      })

      // Short crimson static burst
      const bufSize = Math.floor(ctx.sampleRate * 0.35)
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize)
      }
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuf
      const nFilter = ctx.createBiquadFilter()
      nFilter.type = "bandpass"
      nFilter.frequency.setValueAtTime(1400, now)
      nFilter.Q.value = 1.4
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.14, now)
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
      noise.connect(nFilter)
      nFilter.connect(nGain)
      nGain.connect(ctx.destination)
      noise.start(now)
      return
    }

    if (type === "oniWarn") {
      // Low guttural warning growl + hollow iron bell thud when Guardian Oni blocks the bell
      const growl = ctx.createOscillator()
      const growlFilter = ctx.createBiquadFilter()
      const growlGain = ctx.createGain()
      growl.type = "sawtooth"
      growl.frequency.setValueAtTime(78, now)
      growl.frequency.linearRampToValueAtTime(52, now + 0.38)
      growlFilter.type = "lowpass"
      growlFilter.frequency.setValueAtTime(360, now)
      growlGain.gain.setValueAtTime(0.18, now)
      growlGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
      growl.connect(growlFilter)
      growlFilter.connect(growlGain)
      growlGain.connect(ctx.destination)
      growl.start(now)
      growl.stop(now + 0.45)

      const thud = ctx.createOscillator()
      const thudGain = ctx.createGain()
      thud.type = "sine"
      thud.frequency.setValueAtTime(160, now)
      thud.frequency.exponentialRampToValueAtTime(45, now + 0.22)
      thudGain.gain.setValueAtTime(0.22, now)
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
      thud.connect(thudGain)
      thudGain.connect(ctx.destination)
      thud.start(now)
      thud.stop(now + 0.26)
      return
    }

    if (type === "matsuri") {
      // Celebratory ascending Japanese pentatonic chime arpeggio for Hanami Sakura Matsuri blessing
      const notes = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66] // D5 E5 G5 A5 B5 D6
      notes.forEach((freq, i) => {
        const start = now + i * 0.085
        const osc = ctx.createOscillator()
        const overtone = ctx.createOscillator()
        const gain = ctx.createGain()
        const overGain = ctx.createGain()

        osc.type = "sine"
        osc.frequency.setValueAtTime(freq, start)
        overtone.type = "triangle"
        overtone.frequency.setValueAtTime(freq * 2, start)

        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.linearRampToValueAtTime(0.095, start + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.55)

        overGain.gain.setValueAtTime(0.0001, start)
        overGain.gain.linearRampToValueAtTime(0.025, start + 0.015)
        overGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7)

        osc.connect(gain)
        gain.connect(ctx.destination)
        overtone.connect(overGain)
        overGain.connect(ctx.destination)

        osc.start(start)
        overtone.start(start)
        osc.stop(start + 1.6)
        overtone.stop(start + 0.75)
      })
      return
    }

    if (type === "flame") {
      // Toro stone lantern warm ember resonance & soft sacred hum
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(isDark ? 164.81 : 220, now) // E3 or A3
      osc.frequency.linearRampToValueAtTime(isDark ? 160 : 216, now + 0.5)

      gain.gain.setValueAtTime(0.07, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.5)
      return
    }

    // Default: Rin bell / wind chime
    const baseFreq = isDark ? 293.66 : 587.33
    const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2.02]

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(f, now)

      const initialVolume = (0.05 / (i + 1)) * (isDark ? 0.8 : 1)
      gain.gain.setValueAtTime(initialVolume, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isDark ? 1.6 : 1.2) + i * 0.2)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 2.0)
    })
  } catch {
    // Audio context may be restricted by user agent until interaction
  }
}
