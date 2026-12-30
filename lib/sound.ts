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
    | "gateSelect"
    | "blackout"
    | "jumpscare"
    | "oniWarn" = "chime",
  isDark = false,
  pitchScale = 1,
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

    if (type === "gateSelect") {
      if (!isDark) {
        // Hanami: Joyful Naruto-style character-select confirm — bright punch + sparkling ascending chime chord!
        const thump = ctx.createOscillator()
        const thumpG = ctx.createGain()
        thump.type = "sine"
        thump.frequency.setValueAtTime(195, now)
        thump.frequency.exponentialRampToValueAtTime(62, now + 0.14)
        thumpG.gain.setValueAtTime(0.2, now)
        thumpG.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
        thump.connect(thumpG)
        thumpG.connect(ctx.destination)
        thump.start(now)
        thump.stop(now + 0.18)

        ;[587.33, 880, 1174.66, 1479.98].forEach((freq, i) => {
          const t0 = now + i * 0.032
          const osc = ctx.createOscillator()
          const g = ctx.createGain()
          osc.type = i % 2 === 0 ? "triangle" : "sine"
          osc.frequency.setValueAtTime(freq, t0)
          g.gain.setValueAtTime(0.0001, t0)
          g.gain.linearRampToValueAtTime(0.085 / (i * 0.25 + 1), t0 + 0.012)
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9)
          osc.connect(g)
          g.connect(ctx.destination)
          osc.start(t0)
          osc.stop(t0 + 0.95)
        })
      } else {
        // Yūrei: Tense ominous confirm — deep bass impact + sharp cursed blade scrape + low tritone resonance
        const slam = ctx.createOscillator()
        const slamG = ctx.createGain()
        slam.type = "sine"
        slam.frequency.setValueAtTime(118, now)
        slam.frequency.exponentialRampToValueAtTime(28, now + 0.42)
        slamG.gain.setValueAtTime(0.32, now)
        slamG.gain.exponentialRampToValueAtTime(0.0001, now + 0.48)
        slam.connect(slamG)
        slamG.connect(ctx.destination)
        slam.start(now)
        slam.stop(now + 0.5)

        ;[146.83, 207.65].forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const filt = ctx.createBiquadFilter()
          const g = ctx.createGain()
          osc.type = "sawtooth"
          osc.frequency.setValueAtTime(freq * 1.05, now)
          osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.65)
          filt.type = "bandpass"
          filt.frequency.setValueAtTime(i === 0 ? 520 : 1280, now)
          filt.frequency.exponentialRampToValueAtTime(240, now + 0.65)
          filt.Q.value = 3.0
          g.gain.setValueAtTime(0.0001, now)
          g.gain.linearRampToValueAtTime(i === 0 ? 0.08 : 0.055, now + 0.018)
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72)
          osc.connect(filt)
          filt.connect(g)
          g.connect(ctx.destination)
          osc.start(now)
          osc.stop(now + 0.76)
        })
      }
      return
    }

    if (type === "blackout") {
      // Sudden shrine power-down drop + eerie heartbeat lub-dub + dread riser right before impact
      const drop = ctx.createOscillator()
      const dropGain = ctx.createGain()
      drop.type = "sine"
      drop.frequency.setValueAtTime(175, now)
      drop.frequency.exponentialRampToValueAtTime(28, now + 0.34)
      dropGain.gain.setValueAtTime(0.24, now)
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)
      drop.connect(dropGain)
      dropGain.connect(ctx.destination)
      drop.start(now)
      drop.stop(now + 0.4)

      // Heartbeat lub-dub pulses
      const beat = (offset: number, freq: number, vol: number) => {
        const hb = ctx.createOscillator()
        const hbg = ctx.createGain()
        hb.type = "sine"
        hb.frequency.setValueAtTime(freq, now + offset)
        hb.frequency.exponentialRampToValueAtTime(32, now + offset + 0.14)
        hbg.gain.setValueAtTime(0.0001, now + offset)
        hbg.gain.linearRampToValueAtTime(vol, now + offset + 0.015)
        hbg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18)
        hb.connect(hbg)
        hbg.connect(ctx.destination)
        hb.start(now + offset)
        hb.stop(now + offset + 0.2)
      }
      beat(0.18, 72, 0.28)
      beat(0.32, 58, 0.19)
      beat(0.62, 78, 0.32)
      beat(0.76, 62, 0.22)

      // Rising dissonant breath/drone leading straight into the jumpscare frame
      const riser = ctx.createOscillator()
      const rFilter = ctx.createBiquadFilter()
      const rGain = ctx.createGain()
      riser.type = "sawtooth"
      riser.frequency.setValueAtTime(64, now + 0.12)
      riser.frequency.exponentialRampToValueAtTime(240, now + 0.94)
      rFilter.type = "bandpass"
      rFilter.frequency.setValueAtTime(220, now + 0.12)
      rFilter.frequency.exponentialRampToValueAtTime(1650, now + 0.94)
      rFilter.Q.value = 3.5
      rGain.gain.setValueAtTime(0.0001, now + 0.12)
      rGain.gain.linearRampToValueAtTime(0.075, now + 0.9)
      rGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.96)
      riser.connect(rFilter)
      rFilter.connect(rGain)
      rGain.connect(ctx.destination)
      riser.start(now + 0.12)
      riser.stop(now + 0.98)
      return
    }

    if (type === "jumpscare") {
      // Visceral multi-layered horror stinger: waveshaper distortion + sub slam + shriek + static tear + hanging gong tail
      const shaper = ctx.createWaveShaper()
      const curve = new Float32Array(256)
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1
        curve[i] = Math.tanh(x * 6.5)
      }
      shaper.curve = curve
      const master = ctx.createGain()
      master.gain.setValueAtTime(0.85, now)
      master.connect(ctx.destination)
      shaper.connect(master)

      // 1. Massive sub-bass impact slam
      const sub = ctx.createOscillator()
      const subGain = ctx.createGain()
      sub.type = "sine"
      sub.frequency.setValueAtTime(132, now)
      sub.frequency.exponentialRampToValueAtTime(22, now + 1.05)
      subGain.gain.setValueAtTime(0.42, now)
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25)
      sub.connect(subGain)
      subGain.connect(master)
      sub.start(now)
      sub.stop(now + 1.3)

      // 2. Layered screeching Oni/Yūrei metallic shriek through resonant bandpass
      ;[155.56, 220.0, 587.33, 932.33, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const filter = ctx.createBiquadFilter()
        const g = ctx.createGain()
        osc.type = i >= 2 ? "sawtooth" : "square"
        osc.frequency.setValueAtTime(freq * (i >= 2 ? 1.38 : 1.12), now)
        osc.frequency.exponentialRampToValueAtTime(freq * (i === 3 ? 1.75 : 0.62), now + 0.38)
        osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 1.15)
        filter.type = "bandpass"
        filter.frequency.setValueAtTime(i >= 2 ? 2200 : 680, now)
        filter.frequency.exponentialRampToValueAtTime(i >= 2 ? 980 : 210, now + 1.05)
        filter.Q.value = i >= 2 ? 4.2 : 2.1
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(i >= 2 ? 0.085 : 0.11, now + 0.015)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.18)
        osc.connect(filter)
        filter.connect(g)
        g.connect(shaper)
        osc.start(now)
        osc.stop(now + 1.22)
      })

      // 3. Harsh VHS static tear burst
      const bufSize = Math.floor(ctx.sampleRate * 0.58)
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 0.7)
      }
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuf
      const nFilter = ctx.createBiquadFilter()
      nFilter.type = "bandpass"
      nFilter.frequency.setValueAtTime(1850, now)
      nFilter.frequency.exponentialRampToValueAtTime(620, now + 0.55)
      nFilter.Q.value = 1.1
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.22, now)
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56)
      noise.connect(nFilter)
      nFilter.connect(nGain)
      nGain.connect(shaper)
      noise.start(now)

      // 4. Hanging ominous cursed temple gong tail
      ;[73.42, 103.83, 196.0].forEach((gf, idx) => {
        const gOsc = ctx.createOscillator()
        const gGain = ctx.createGain()
        gOsc.type = idx === 0 ? "sine" : "triangle"
        gOsc.frequency.setValueAtTime(gf, now + 0.18)
        gOsc.frequency.exponentialRampToValueAtTime(gf * 0.94, now + 2.2)
        gGain.gain.setValueAtTime(0.0001, now + 0.18)
        gGain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + 0.28)
        gGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3)
        gOsc.connect(gGain)
        gGain.connect(master)
        gOsc.start(now + 0.18)
        gOsc.stop(now + 2.35)
      })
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

    // Default: Rin bell / wind chime (supports eerie pitchScale detune for tension build-up)
    const baseFreq = (isDark ? 293.66 : 587.33) * pitchScale
    const detuneSpread = pitchScale < 0.97 ? 2.13 : 2.02
    const freqs = [baseFreq, baseFreq * (pitchScale < 0.97 ? 1.414 : 1.5), baseFreq * detuneSpread]

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = pitchScale < 0.9 && i === 1 ? "triangle" : "sine"
      osc.frequency.setValueAtTime(f, now)
      if (pitchScale < 0.97) {
        osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 1.4)
      }

      const initialVolume = (0.05 / (i + 1)) * (isDark ? (pitchScale < 0.95 ? 1.15 : 0.8) : 1)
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
