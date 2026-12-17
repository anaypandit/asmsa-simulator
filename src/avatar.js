import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { newStride, stridePose } from './stride.js'
import { TAU, random } from './campus.js'

export const choices = {
  Jacket: ['#14467d', '#bf493b', '#26725d', '#783a85', '#e5a134', '#272f3b'],
  Backpack: ['#e89b2f', '#2c4058', '#249c9d', '#bd5952', '#9b73be', '#f2e1be'],
  Skin: ['#bc794f', '#f3bf8c', '#df9d66', '#8b4c2d', '#5a352b', '#f8d8b9'],
  Hair: ['#332423', '#17171c', '#9b5034', '#deab53', '#6b452f', '#aea6a4'],
}
export function avatar() {
  const root = new T.Group(),
    body = new T.Group(),
    head = new T.Group(),
    cap = new T.Group()
  root.add(body)
  body.add(head)
  head.add(cap)
  head.position.y = 1.51
  const r = random(),
    mats = {}
  // A shared screen-space dissolve keeps overlapping clothes, limbs
  // and the cap opaque to one another as the camera enters a tight space.
  const coverage = { value: 1 }
  function material(c) {
    if (mats[c]) return mats[c]
    const mat = new T.MeshLambertMaterial({ color: choices[c]?.[0] || c })
    mat.onBeforeCompile = (s) => {
      s.uniforms.avatarCoverage = coverage
      s.fragmentShader =
        'uniform float avatarCoverage;\n' +
        s.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
        #include <clipping_planes_fragment>
        if(avatarCoverage < 1.){
          float threshold = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
          if(threshold >= avatarCoverage) discard;
        }`,
        )
    }
    mats[c] = mat
    return mat
  }
  function part(parent, x, y, z, w, h, d, c, rad = 0.02, round = false) {
    const mesh = new T.Mesh(
      round ? new T.SphereGeometry(0.5, 14, 10) : new RoundedBoxGeometry(w, h, d, 2, rad),
      material(c),
    )
    if (round) mesh.scale.set(w, h, d)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  const ink = '#20314a',
    white = '#fff5db'
  const limbs = []
  for (let s of [-1, 1]) {
    const arm = new T.Group(),
      leg = new T.Group(),
      knee = new T.Group(),
      foot = new T.Group(),
      elbow = new T.Group()
    arm.position.set(0.254 * s, 1.235, 0)
    leg.position.set(0.12 * s, 0.785, 0)
    knee.position.y = -0.34
    elbow.position.y = -0.28
    body.add(arm)
    root.add(leg)
    arm.add(elbow)
    leg.add(knee)
    knee.add(foot)
    foot.position.y = -0.34
    arm.rotation.z = s * 0.098
    part(arm, 0, -0.093, 0, 0.184, 0.355, 0.232, 'Jacket', 0.078)
    part(elbow, 0, -0.102, 0, 0.161, 0.286, 0.19, 'Jacket', 0.054)
    part(elbow, 0, -0.22, 0, 0.16, 0.075, 0.188, white)
    part(elbow, 0, -0.32, 0, 0.14, 0.173, 0.162, 'Skin', 0.062)
    part(leg, 0, -0.144, 0, 0.215, 0.455, 0.251, ink, 0.062)
    part(knee, 0, -0.115, 0, 0.18, 0.344, 0.21, '#293d56', 0.048)
    part(knee, 0, -0.285, 0, 0.164, 0.117, 0.174, white)
    part(foot, 0, -0.017, 0.041, 0.213, 0.145, 0.33, 'Jacket', 0.048)
    part(foot, 0, -0.067, 0.047, 0.22, 0.085, 0.351, white, 0.028)
    part(foot, 0, -0.02, 0.149, 0.214, 0.094, 0.15, white, 0.035)
    limbs.push({ s, arm, leg, knee, foot, elbow })
    part(head, 0.239 * s, 0.04, 0, 0.092, 0.135, 0.108, 'Skin', 0, true)
    part(head, 0.098 * s, 0.077, 0.215, 0.043, 0.064, 0.024, '#272333', 0, true)
    part(head, 0.1 * s, 0.142, 0.218, 0.078, 0.019, 0.02, 'Hair')
    part(body, 0.146 * s, 1.13, 0.01, 0.064, 0.441, 0.39, 'Backpack', 0.03)
  }
  part(body, 0, 0.805, 0, 0.44, 0.187, 0.29, ink, 0.08)
  part(body, 0, 1.04, 0, 0.453, 0.55, 0.34, 'Jacket', 0.106)
  part(body, 0, 0.82, 0, 0.444, 0.047, 0.329, white, 0.02)
  part(body, 0, 1.042, 0.168, 0.021, 0.438, 0.016, white)
  part(body, 0, 1.34, 0, 0.204, 0.25, 0.199, 'Skin')
  part(body, 0, 1.276, -0.094, 0.482, 0.21, 0.409, 'Jacket', 0.098)
  part(body, 0, 1.06, -0.244, 0.451, 0.529, 0.235, 'Backpack', 0.093)
  part(body, 0, 0.982, -0.36, 0.369, 0.199, 0.094, 'Backpack', 0.039)
  part(body, 0, 1.045, -0.407, 0.321, 0.018, 0.012, ink)
  part(body, 0.117, 1.023, -0.419, 0.022, 0.055, 0.015, white)
  part(body, 0, 1.204, -0.368, 0.094, 0.094, 0.024, white).rotation.z = 0.785
  part(body, 0, 1.204, -0.382, 0.046, 0.046, 0.01, ink).rotation.z = 0.785
  part(head, 0, 0.074, 0, 0.469, 0.484, 0.446, 'Skin', 0.15)
  part(head, 0, -0.022, 0.223, 0.075, 0.015, 0.012, '#633425')
  part(head, 0, 0.2, -0.073, 0.536, 0.453, 0.413, 'Hair', 0.152)
  part(head, 0, 0.313, 0.04, 0.57, 0.264, 0.483, 'Hair', 0.129)
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20
    part(
      head,
      0.219 * Math.sin(a),
      0.237 + r() * 0.073 + 0.045 * Math.cos(a),
      0.207 * Math.cos(a),
      0.113 + r() * 0.107,
      0.184,
      0.147,
      'Hair',
      0,
      true,
    )
  }
  part(cap, 0, 0.391, 0, 0.645, 0.241, 0.608, 'Jacket', 0.118)
  part(cap, 0, 0.302, 0.287, 0.567, 0.058, 0.341, 'Jacket', 0.029)
  part(cap, 0, 0.404, 0.302, 0.079, 0.079, 0.023, white).rotation.z = 0.785
  const idle = newStride()
  function customize(opts) {
    cap.visible = !!opts.cap
    for (const key of Object.keys(choices)) material(key).color.set(choices[key][opts[key] || 0])
  }
  function animate(time, gait, jump, reduced, level) {
    const pose = stridePose(gait || idle, level, jump, reduced)
    const { hip, lean, amount, run, sprint, air, stride, legs } = pose
    // Lean the torso around the pelvis without displacing the feet.
    const breathe = reduced ? 0 : Math.sin(time * 2) * 0.005 * (1 - amount)
    body.position.y = hip - 0.785 * Math.cos(lean) + breathe
    body.position.z = -0.785 * Math.sin(lean)
    body.rotation.x = lean
    body.rotation.y = reduced ? 0 : stride * (0.029 + 0.055 * run)
    head.rotation.x = -lean * 0.68
    head.rotation.y = reduced ? 0 : Math.sin(time * 0.81) * 0.084 * (1 - amount) - body.rotation.y * 0.76
    for (let i = 0; i < limbs.length; i++) {
      const { s, arm, leg, knee, foot, elbow } = limbs[i]
      const target = legs[i]
      const swing = -stride * s * (0.443 + 0.319 * run + 0.309 * sprint)
      arm.rotation.x = (0.159 * amount + 0.312 * run + swing) * (1 - air) - air * s * 0.83
      arm.rotation.z = s * (0.098 + air * 0.342)
      elbow.rotation.x = -(0.152 + 0.345 * amount + 0.732 * run + 0.167 * sprint + air * 0.195)
      leg.position.y = hip
      leg.rotation.x = target.upper
      knee.rotation.x = target.knee
      foot.rotation.set(target.ankle, 0, target.roll)
    }
    return pose
  }
  return { root, animate, customize, coverage }
}
