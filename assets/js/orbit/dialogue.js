// Seven-bit columns keep the characters aligned with the pilot's pixel art.
const alphabet = {
  A:[126,9,9,9,126], B:[127,73,73,73,54], C:[62,65,65,65,34], D:[127,65,65,34,28],
  E:[127,73,73,73,65], F:[127,9,9,9,1], G:[62,65,73,73,122], H:[127,8,8,8,127],
  I:[65,127,65], J:[32,64,65,63,1], K:[127,8,20,34,65], L:[127,64,64,64,64],
  M:[127,2,12,2,127], N:[127,4,8,16,127], O:[62,65,65,65,62], P:[127,9,9,9,6],
  Q:[62,65,81,33,94], R:[127,9,25,41,70], S:[38,73,73,73,50], T:[1,1,127,1,1],
  U:[63,64,64,64,63], V:[31,32,64,32,31], W:[63,64,56,64,63], X:[99,20,8,20,99],
  Y:[3,4,120,4,3], Z:[97,81,73,69,67], '!':[95], '?':[2,1,81,9,6], ' ':[0,0],
  '♥':[6,15,30,15,6], '♪':[96,96,63,2,4], '♫':[96,96,63,3,51,51,31],
  '★':[4,108,60,31,60,108,4], '☾':[28,62,127,99,65,66,32]
};

// One short transmission per pilot, in the same order as visitors.js.
export const messages = [
  ['AHOY!', 'BLUE SEAS!', 'I ♥ EARTH'],
  ['SCANNING', 'LIFE FOUND', 'HI EARTH!'],
  ['OH WOW!', 'SO GREEN!', 'I ♥ TREES'],
  ['BRRR!', 'TOO COLD!', 'SUNWARD!'],
  ['A COMET!', 'SO FAST!', 'BYE ★'],
  ['BEEP!', 'ON AIR!', '♪ LA LA ♫'],
  ['SO DARK!', 'LIGHTS ON!', 'TA DA! ★'],
  ['MEOW!', 'NICE MOON', 'NAP TIME ☾']
].map(lines => lines.map(text => ({
  text,
  columns: 7 + Array.from(text).reduce((n, ch) => n + alphabet[ch].length + 1, 0)
})));

function glyph(ctx, ch, x, y, ink, beat) {
  const bits = alphabet[ch];
  const note = ch === '♪' || ch === '♫';
  if (note) y += Math.sin(beat) * 1.08;
  ctx.fillStyle = ch === '♥' ? '#ed5279' : ch === '★' || ch === '☾' ? '#e49318'
    : note ? (ch === '♪' ? '#177e92' : '#8356bd') : ink;
  bits.forEach((column, u) => {
    for (let v = 0; v < 7; v++) {
      if (column & (1 << v)) ctx.fillRect(x + u, y + v, 1.05, 1.05);
    }
  });
}

export function drawSpeech(ctx, message, age, interval, box, ink) {
  const enter = Math.min(1, age / .18, (interval - age) / .23);
  if (enter <= 0) return;
  const w = message.columns;
  const unit = Math.min(box.unit, box.w / w);
  const tail = Math.round(w / 2);
  const edge = [[2,0],[w-2,0],[w-2,2],[w,2],[w,13],[w-2,13],[w-2,15],
    [tail+2,15],[tail+2,17],[tail,17],[tail,19],[tail-3,19],[tail-3,15],
    [2,15],[2,13],[0,13],[0,2],[2,2]];
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(box.x, box.y);
  const scale = unit * (.85 + .15 * enter);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -19);
  ctx.beginPath();
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = '#fcfefffa';
  ctx.strokeStyle = ink;
  ctx.lineWidth = .85;
  ctx.fill();
  ctx.stroke();
  const count = Math.ceil(message.text.length * Math.min(1, age / .6));
  let cursor = 4;
  for (let j = 0; j < count; j++) {
    const ch = message.text[j];
    glyph(ctx, ch, cursor, 4, ink, 7 * age - j * 1.35);
    cursor += alphabet[ch].length + 1;
  }
  ctx.restore();
}
