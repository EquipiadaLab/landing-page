import type { Act } from './mascot3d'
import { clamp, mix, smooth } from './journeyPath.ts'

type Leg = Act | 'estudio'
const tau = Math.PI * 2
const bell = (x: number) => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 2

// The route is scroll-driven. A trick has its own clock so the mascot can
// finish a somersault even when the wheel stops in the middle of a section.
export function createLocomotion() {
  let previous: Leg | undefined
  let lastPhase = 0, lastTime = -1, lastHeading = 1
  let launch = -Infinity, touchdown = -Infinity, gait = 0
  let trick: Leg = 'estudio'
  let speed = 0, heading = 0, turn = 1

  return function step(time: number, leg: Leg, phase: number, lateral: number, jump: number) {
    const dt = clamp(time - lastTime, 0, .066)
    const fresh = lastTime < 0 || time - lastTime > .4 || !dt
    // Consecutive rows of projects share the same animation. Starting a
    // new row at zero must not count as a full-speed trip in reverse.
    const resetPhase = previous !== leg || Math.abs(phase - lastPhase) > .85
    const delta = fresh || resetPhase ? 0 : phase - lastPhase
    const sign = Math.sign(delta) || lastHeading
    if (fresh) {
      launch = touchdown = -Infinity
      speed = heading = 0
    } else {
      const lift = sign > 0 ? .15 : .85
      const land = sign > 0 ? .91 : .09
      const crossed = (p: number) => (lastPhase - p) * sign < 0 && (phase - p) * sign >= 0
      if (delta && crossed(lift) && time - launch > .6) {
        launch = time
        turn = sign
        trick = leg
      }
      if (delta && crossed(land)) touchdown = time
      speed = mix(speed, clamp(delta / dt * .48, -1, 1), 1 - Math.exp(-dt * 12))
      heading = mix(heading, clamp(lateral, -1, 1), 1 - Math.exp(-dt * 13))
    }
    previous = leg
    lastHeading = sign
    lastTime = time
    lastPhase = phase
    const lift = clamp((time - launch) / .60)
    const spin = smooth((lift - .08) / .84)
    const airborne = bell(lift)
    // Let the running cycle coast to a stop, even when the visitor pauses
    // between two stops. The trick keeps its own momentum until it lands.
    const pace = Math.min(1, Math.abs(speed) + Math.abs(heading) * .46)
    const power = Math.min(1, 1.35 * pace + .82 * airborne + .94 * jump)
    gait += dt * (3.5 + 9.5 * power + 5 * pace)
    const windup = bell((time - launch) / .14)
    const impact = bell((time - touchdown) / .19) - .38 * bell((time - touchdown - .15) / .23)
    const compression = windup * .73 + impact
    const bound = Math.cos(gait + .4) ** 2
    const stride = Math.sin(gait) * power
    const reach = Math.cos(gait + .4) * power
    let roll = 0, pitch = 0, yaw = 0, tuck = 0, glide = 0
    switch (trick) {
      case 'estudio': // kick out of the drawing
        yaw = -.86 * Math.sin(tau * lift)
        pitch = -.37 * airborne
        break
      case 'projetos': // cartwheel
        roll = turn * tau * spin
        yaw = -.57 * airborne
        tuck = .47 * airborne
        break
      case 'processo': // sprint in mid-air
        glide = airborne
        yaw = .48 * turn * airborne
        break
      case 'bastidores': // spin to show the back of the head
        yaw = -turn * tau * spin
        roll = -.31 * airborne
        break
      case 'historia': // tuck and flip
        pitch = turn * tau * spin
        roll = .42 * airborne
        tuck = airborne
        break
      case 'equipe': // double skip
        roll = .48 * Math.sin(tau * lift)
        tuck = bell(lift * 2) + bell(lift * 2 - 1)
        break
      case 'guia': // reach for the envelope
        glide = airborne
        roll = -.68 * turn * airborne
        pitch = .21 * airborne
        break
      case 'contato': // bank and brake
        roll = .44 * Math.sin(tau * lift)
        yaw = .95 * turn * airborne
        tuck = .49 * airborne
        break
    }
    return {
      stride, reach, power, heading, speed, compression, tuck, glide, airborne,
      hop: 31 * bound * power + 26 * airborne - 37 * compression,
      roll: roll - .27 * heading - .12 * stride,
      pitch: pitch - .18 * speed + .18 * compression,
      yaw: yaw + .33 * heading + .19 * stride,
    }
  }
}
