// The lettering and drawings are our own. A10.01 establishes where
// vertical cut-out type, linear accents and warm, quiet graphics occur.
export function uprightLetters(g, word, w, h) {
  g.panel(0, 0, 0, w, h, 'cut-letter-' + word, (ctx, W, H) => {
    ctx.translate(W / 2, H / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.lineWidth = Math.max(1, W * 0.021)
    ctx.font = '500 ' + Math.round(W * 1.12) + 'px Arial'
    ctx.strokeStyle = '#35302e'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.strokeText(word, 0, 0, H * 0.982)
  })
}

function symbol(ctx, kind) {
  ctx.beginPath()
  if (kind === 0) {
    for (let j = 0; j < 3; j++) {
      ctx.moveTo(Math.cos((j * Math.PI) / 3) * 20, Math.sin((j * Math.PI) / 3) * 20)
      ctx.ellipse(0, 0, 20, 7, (j * Math.PI) / 3, 0, Math.PI * 2)
    }
  } else if (kind === 1) {
    for (let x = -20; x < 21; x++) ctx.lineTo(x, Math.sin(0.147 * x) * 12)
    ctx.moveTo(-22, 0)
    ctx.lineTo(22, 0)
    ctx.moveTo(0, -20)
    ctx.lineTo(0, 20)
  } else if (kind === 2) {
    for (let n = 0; n <= 6; n++)
      ctx.lineTo(Math.cos((n * Math.PI) / 3) * 17, Math.sin((n * Math.PI) / 3) * 17)
    ctx.moveTo(-9, -14)
    ctx.lineTo(-16, -22)
    ctx.moveTo(17, 0)
    ctx.lineTo(24, 0)
  } else if (kind === 3) {
    ctx.moveTo(-6, -19)
    ctx.lineTo(-6, -4)
    ctx.lineTo(-17, 15)
    ctx.lineTo(17, 15)
    ctx.lineTo(6, -4)
    ctx.lineTo(6, -19)
    ctx.moveTo(-10, -19)
    ctx.lineTo(10, -19)
    ctx.moveTo(-10, 4)
    ctx.lineTo(10, 4)
  } else {
    ctx.arc(0, 0, 16, 0, Math.PI * 2)
    ctx.moveTo(-16, 0)
    ctx.lineTo(0, -16)
    ctx.lineTo(16, 0)
    ctx.closePath()
  }
  ctx.stroke()
}

export function wallArt(g, W, H) {
  g.scale(W / 940, H / 480)
  g.fillStyle = '#aaa7a5'
  g.fillRect(0, 0, 940, 480)
  g.strokeStyle = '#8c8888'
  g.lineWidth = 1.8
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 11; i++) {
      g.save()
      g.translate(45 + i * 85, 35 + j * 70)
      g.rotate((((i + 2 * j) % 5) - 2) * 0.157)
      symbol(g, (3 * i + j) % 5)
      g.restore()
    }
  g.fillStyle = '#59725a'
  g.fillRect(206, 389, 734, 26)
  g.fillRect(760, 0, 26, 389)
  g.fillStyle = '#be995d'
  g.fillRect(31, 88, 237, 4)
  g.fillRect(133, 90, 4, 125)
  g.fillRect(547, 154, 393, 4)
  g.strokeStyle = '#be995d'
  g.lineWidth = 4
  g.beginPath()
  for (let i = 0; i <= 6; i++)
    g.lineTo(135 + 21 * Math.sin((i * Math.PI) / 3), 235 - 21 * Math.cos((i * Math.PI) / 3))
  g.stroke()
  g.fillStyle = '#f4efe8'
  g.textAlign = 'right'
  g.font = 'bold 51px Arial'
  g.fillText('A R K A N S A S   S C H O O L', 912, 380, 785)
  g.font = 'bold 17px Arial'
  g.fillText('F O R  M A T H ,  S C I E N C E S   &   T H E   A R T S', 914, 448, 574)
}

// Original sample artwork for the design preview. No actual
// announcements, teams, event details or student work are reproduced.
function activity(g, W, H, i) {
  g.scale(W / 360, H / 504)
  const [ground, ink, accent, title, sub] = [
    ['#102a43', '#fff0cd', '#e9b24b', 'Play', 'TABLE TENNIS'],
    ['#dedfcb', '#123032', '#da774d', 'Move', 'STUDIO'],
    ['#c0593e', '#fff5e0', '#4f2a40', 'Team', 'VOLLEYBALL'],
    ['#183d32', '#e4edc8', '#a9cc81', 'Slow', 'STRETCH'],
    ['#f4c953', '#182a36', '#e37959', 'Game', 'ESPORTS'],
  ][i]
  const fill = (color, x, y, w, h) => {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }
  const dot = (color, x, y, r) => {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
  }
  const stroke = (color, x, y, x2, y2, width) => {
    g.strokeStyle = color
    g.lineWidth = width
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x2, y2)
    g.stroke()
  }
  fill(ground, 0, 0, 360, 504)
  g.fillStyle = ink
  g.font = 'bold 19px Arial'
  g.fillText('W E L L N E S S', 23, 38)
  g.textAlign = 'right'
  g.fillText('0' + (i + 1), 337, 38)
  fill(ink, 23, 54, 314, 2)
  g.textAlign = 'left'
  g.font = 'bold 106px Arial'
  g.fillText(title, 17, 152, 323)
  g.save()
  g.beginPath()
  g.rect(22, 178, 316, 257)
  g.clip()
  if (i === 0) {
    g.translate(172, 323)
    g.rotate(0.63)
    fill(accent, -23, 63, 46, 161)
    dot(ink, 0, -29, 113)
    fill(ground, -124, 42, 248, 9)
    dot(accent, 96, -157, 25)
  } else if (i === 1 || i === 3) {
    for (let j = 0; j < 17; j++) {
      g.strokeStyle = j % 5 === 4 ? accent : ink
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(-43, 224 + j * 13)
      g.bezierCurveTo(98, 113 + j * 10, 140, 520 - j * 8, 409, 162 + j * 14)
      g.stroke()
    }
    dot(accent, i === 1 ? 260 : 108, i === 1 ? 223 : 370, 47)
  } else if (i === 2) {
    dot(ink, 180, 305, 121)
    g.translate(180, 305)
    for (let j = 0; j < 3; j++) {
      g.rotate((Math.PI * 2) / 3)
      g.lineWidth = 7
      g.strokeStyle = accent
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(49, 42, 18, 119)
      g.stroke()
      g.beginPath()
      g.moveTo(-42, 30)
      g.quadraticCurveTo(-4, 66, -31, 116)
      g.stroke()
    }
  } else {
    for (let j = 0; j < 8; j++) stroke(accent, 0, 250 + j * 21, 360, 360 - j * 21, 5)
    // Two grips, a D-pad and four buttons.
    g.translate(180, 310)
    g.rotate(-0.21)
    g.lineCap = 'round'
    stroke(ink, -78, -25, 78, -25, 126)
    for (const s of [-1, 1]) stroke(ink, s * 85, -26, s * 112, 55, 83)
    fill(ground, -109, -34, 58, 16)
    fill(ground, -88, -55, 16, 58)
    for (const s of [-1, 1]) {
      dot(ground, 80 + s * 22, -26, 8)
      dot(ground, 80, -26 + s * 22, 8)
    }
  }
  g.restore()
  fill(ink, 23, 450, 314, 2)
  g.fillStyle = ink
  g.font = 'bold 24px Arial'
  g.fillText(sub, 22, 484)
}

export function notices(f) {
  f.box(0, 1.514, 0, 2.961, 1.424, 0.068, 'oak #a6814e')
  f.box(0, 1.514, 0.035, 2.905, 1.368, 0.016, 'fabric #b39770')
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.544
    const frame = f.at(x, 0.052, 0, 1.505 + Math.cos(i * 2.73) * 0.049)
    // The slim edge catches the side light around each printed sheet.
    frame.box(0, 0, -0.005, 0.452, 0.634, 0.009, '#e7dcca')
    frame.panel(0, 0, 0.001, 0.451, 0.632, 'fitness-notice-' + i, (g, W, H) => activity(g, W, H, i))
    frame.cylinder(0, 0.289, 0.007, 0.019, 0.016, 0.019, 'metal #f6eacc', 0, Math.PI / 2)
  }
}
