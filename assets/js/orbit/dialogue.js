// Each pair is a transmission and its answer. The last pair is an optional encore.
// ~ stands for the pilot's call sign, repeated back when Weidong tries their language.
const scripts = [
  [ // Painting
    ['~🎨?', 'POSE FOR ME!', '~★!', 'HOLD STILL!', '~♥', 'ALL YOURS!'],
    ['~🎨?', 'PAINT WITH ME', '~★?', 'TRY GOLD!', '~♥', 'OUR SKY!'],
    ['~★?', 'YOUR WORLD?', '~🎨!', 'ONE MORE STAR', '~♥!', 'TAKE IT!']
  ],
  [ // Hiking
    ['~⛰?', 'HIKE WITH ME', '~?', 'THIS WAY!', '~⛰!', 'WE MADE IT!'],
    ['~★?', 'LOST?', '~⛰!', 'FOLLOW ME!', '~♥', 'SAFE TRIP!'],
    ['~⛰!', 'NICE VIEW!', '~★?', 'NEXT STOP?', '~★!', 'TO THE MOON!']
  ],
  [ // Cooking
    ['~🍜?', 'COME EAT!', '~🌶?', 'JUST A BIT!', '~♥!', 'SECONDS?'],
    ['~🍜!', 'JOIN ME!', '~🍜?', 'NOODLES!', '~♥', 'MORE SOUP?'],
    ['~🍜?', 'EAT WITH ME!', '~🌶!', 'EXTRA HOT!', '~🌶🌶', 'MILK?']
  ],
  [ // Guitar
    ['~♪?', '♪ ♫ ♪', '♫♪♫?', 'DUET?', '♪ ♫ ♪', '♫♪♫♥'],
    ['~♫!', '♫ ♪ ♫', '♪♪♫!', 'YOUR TURN!', '♫♪♫♪', 'BRAVO!'],
    ['♪~?', '♪♪ ♫', '~♪?', 'ENCORE!', '♫ ♫ ♪', '♪♫ ♪♫']
  ],
  [ // Reading
    ['~📖?', 'READ WITH ME', '~★?', 'A STAR TALE', '~📖!', 'NEXT PAGE?'],
    ['~📖?', 'SWAP BOOKS?', '~📖♥', 'DEAL!', '~?', 'KEEP IT!'],
    ['~?', 'TEACH ME!', '~📖!', 'LIKE THIS?', '~♥!', 'THANKS!']
  ],
  [ // Stargazing
    ['~★?', 'MAKE A WISH', '~♥', 'ME TOO!', '~★!', 'LOOK UP!'],
    ['~☾?', 'MOON WATCH?', '~★!', 'SO MANY STARS', '~♥', 'STAY A BIT'],
    ['~☾!', 'SLEEPY?', '~☾♥', 'SWEET DREAMS', '~★', 'NIGHT!']
  ]
];

// Five columns and seven bits per column, independent of local fonts.
const runes = [
  [7,8,126,8,7], [28,34,73,34,28], [98,20,9,20,98], [12,18,125,18,12],
  [63,68,17,68,63], [15,80,55,16,15], [50,73,4,73,50], [68,40,31,40,68],
  [24,37,74,37,24], [23,36,68,36,23], [62,9,85,9,62], [65,34,28,34,65],
  [3,68,63,68,3], [31,32,77,32,31]
];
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
// Small multicolor pictograms that give the alien script context.
const colors = { b:'#305477', w:'#80d8fc', o:'#ff9c35', r:'#ea4c57', g:'#25956d', y:'#ffce52' };
const stickers = {
  '🍜':['..o.o.o..','.o.o.o...','..o.o.o..','..yyyyy..','bbbbbbbbb','.bwwwwwb.','.bbbbbbb.','..bbbbb..','...bbb...'],
  '🌶':['.....ggg.','.....g.g.','....rrr..','...rorr..','...rorr..','..rorr...','.rrrr....','rrr......'],
  '🎨':['..ooooo..','.orrrooo.','oorrooogo','ooooooggo','owwoooooo','owwoo...o','.ooooyy..','..oooo...'],
  '⛰':['.....b...','....bwb..','..b.bwb..','.bwbwwwb.','.bgbbbgb.','bggbbgggb','bggbggggb','bbbbbbbbb'],
  '📖':['.bbb.bbb.','bwwwbwwwb','bwwwbwwwb','bwwwbwwwb','bwwwbwwwb','bwwwbwwwb','bbbbbbbbb','....b....']
};

function line(text, speaker, at) {
  let columns = 7;
  const symbols = Array.from(text, ch => {
    const pixels = stickers[ch];
    const bits = alphabet[ch] || runes[ch.charCodeAt(0) - 97];
    const width = pixels ? pixels[0].length : bits.length;
    columns += width + 1;
    return { ch, pixels, bits, width };
  });
  return { text, speaker, at, columns, symbols };
}

export function setDialogue(visit, activity) {
  const script = scripts[activity][visit.variant];
  const lines = script.slice(0, visit.length);
  const phrase = () => String.fromCharCode(...Array.from({ length: 3 }, () => 97 + Math.floor(Math.random() * runes.length)));
  const sign = phrase();
  if (visit.echo) {
    // Keep the invitation / melody intact, then answer in the pilot's dialect.
    lines[lines.length - 1] = sign + (activity === 3 ? '♫♪' : '♥');
  }
  visit.activity = activity;
  visit.turns = lines.map((text, i) =>
    line(text.replace('~', i === 0 ? sign : phrase), i % 2 ? 'me' : 'guest', i * visit.interval));
}

function glyph(ctx, symbol, x, y, ink, beat) {
  const { ch, pixels, bits } = symbol;
  if (pixels) {
    for (let v = 0; v < pixels.length; v++) {
      for (let u = 0; u < pixels[v].length; u++) {
        const color = colors[pixels[v][u]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x + u, y + v - 1, 1.04, 1.04);
      }
    }
    return;
  }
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

// Keep both sides visible until that speaker takes their next turn.
export function drawSpeech(ctx, time, visit, speaker, box, ink) {
  const elapsed = time - visit.dock;
  let i = speaker === 'me' ? 1 : 0;
  while (visit.turns[i + 2]?.at <= elapsed) i += 2;
  const turn = visit.turns[i];
  const age = elapsed - turn.at;
  const remaining = Math.min(visit.leave - time, (visit.turns[i + 2]?.at ?? Infinity) - elapsed);
  if (age <= 0 || remaining <= 0) return;
  const enter = Math.min(1, age / .18, remaining / .23);
  const w = turn.columns;
  const unit = Math.min(box.unit, box.w / w);
  const tail = Math.max(5, Math.min(w - 5, w / 2 + (box.tail - box.x) / unit));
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
  const count = Math.ceil(turn.symbols.length * Math.min(1, age / .78));
  let cursor = 4;
  for (let j = 0; j < count; j++) {
    const symbol = turn.symbols[j];
    glyph(ctx, symbol, cursor, 4, ink, 7 * age - j * 1.35);
    cursor += symbol.width + 1;
  }
  ctx.restore();
}
