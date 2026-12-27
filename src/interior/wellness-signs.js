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
