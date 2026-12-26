/* Striplume studio: camera, templates, layouts, vibes, filters, captions and download. */
(() => {
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (id, cls = 'ico') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
  const video = $('video');

  /* ---------- State ---------- */
  // [photos, columns], or [photos, r => cells] for a custom arrangement, where r is the photo's height divided by its width.
  // A cell is { x, y, w, h } plus, if wanted, shape ('circle', 'arch', 'heart', 'print'), turn (tilt) and photo (which photo to show).
  const GAP = 24, times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const LAYOUTS = {
    Strip: [4, 1], Grid: [4, 2], Trio: [3, 1], Duo: [2, 1], Six: [6, 2], Single: [1, 1],
    Twin: [4, r => times(8, i => ({ x: i % 2 * (520 + GAP * 2), y: (i >> 1) * (520 * r + GAP), w: 520, h: 520 * r, photo: i >> 1 }))],
    Cinema: [4, r => times(4, i => ({ x: i * (420 + GAP), y: 0, w: 420, h: 420 * r }))],
    Feature: [4, r => { const s = (1000 - GAP * 2) / 3; return [{ x: 0, y: 0, w: 1000, h: 1000 * r }, ...times(3, i => ({ x: i * (s + GAP), y: 1000 * r + GAP, w: s, h: s * r }))]; }],
    Side: [3, r => { const h = 440 * r * 2 + GAP, w = 740; return [{ x: 0, y: 0, w, h }, ...times(2, i => ({ x: w + GAP, y: i * (440 * r + GAP), w: 440, h: 440 * r }))]; }],
    Stagger: [4, r => times(4, i => ({ x: i % 2 * (560 + GAP), y: (i >> 1) * (560 * r + GAP) + i % 2 * 200 * r, w: 560, h: 560 * r }))],
    Prints: [3, r => times(3, i => ({ x: 50 + i % 2 * 230, y: 60 + i * (560 * r + 80), w: 560, h: 560 * r, shape: 'print', turn: [-.08, .07, -.05][i] }))],
    Circles: [4, () => times(4, i => ({ x: i % 2 * (560 + GAP), y: (i >> 1) * (560 + GAP), w: 560, h: 560, shape: 'circle' }))],
    Arches: [3, () => times(3, i => ({ x: i * (440 + GAP), y: 0, w: 440, h: 700, shape: 'arch' }))],
    Heart: [1, () => [{ x: 0, y: 0, w: 900, h: 820, shape: 'heart' }]],
    Nine: [9, r => times(9, i => ({ x: i % 3 * (400 + GAP), y: Math.floor(i / 3) * (400 * r + GAP), w: 400, h: 400 * r }))]
  };
  const gridCells = (n, cols) => r => { const w = cols === 2 ? 620 : 760, h = Math.round(w * r); return times(n, i => ({ x: i % cols * (w + GAP), y: Math.floor(i / cols) * (h + GAP), w, h })); };
  const FRAMES = { Black: ['#111213', '#f2f2f2'], White: ['#fafafa', '#151515'], Cream: ['#f4ecdc', '#3b3024'], Pink: ['#f9c9d8', '#4a1a2c'], Red: ['#a81f34', '#fff1ee'], Purple: ['#b67ade', '#1b0f24'], Blue: ['#4a48f6', '#ffffff'], Green: ['#24513c', '#f1f6ea'] }; // [paper, text]
  const VIBES = ['None', 'Vines', 'Flowers', 'Hearts', 'Stars', 'Confetti', 'Snow', 'Film', 'Neon', 'Sparkle'];
  // A template type is a ready-made mix of the other categories. Add a line here to add a type.
  const TYPES = {
    Classic: { layout: 'Strip', vibe: 'None', frame: 'Black', filter: 'Natural', caption: 'Strike a pose. Keep the strip.' },
    Party: { layout: 'Grid', vibe: 'Confetti', frame: 'Purple', filter: 'Fun', caption: 'Best night ever' },
    Birthday: { layout: 'Strip', vibe: 'Stars', frame: 'Pink', filter: 'Fun', caption: 'Happy birthday!' },
    Wedding: { layout: 'Trio', vibe: 'Flowers', frame: 'Cream', filter: 'Warm', caption: 'Happily ever after' },
    Love: { layout: 'Duo', vibe: 'Hearts', frame: 'Red', filter: 'Warm', caption: 'You and me' },
    Garden: { layout: 'Strip', vibe: 'Vines', frame: 'Cream', filter: 'Natural', caption: 'Wild and growing' },
    Retro: { layout: 'Strip', vibe: 'Film', frame: 'Black', filter: 'Vintage', caption: 'Straight from the archive' },
    Night: { layout: 'Grid', vibe: 'Neon', frame: 'Black', filter: 'Cool', caption: 'Out past midnight' },
    Winter: { layout: 'Trio', vibe: 'Snow', frame: 'Blue', filter: 'Cool', caption: 'Let it snow' },
    Travel: { layout: 'Six', vibe: 'None', frame: 'White', filter: 'Natural', caption: 'Wish you were here' },
    Forest: { layout: 'Duo', vibe: 'Vines', frame: 'Green', filter: 'Warm', caption: 'Take the long way home' },
    Glam: { layout: 'Single', vibe: 'Sparkle', frame: 'Black', filter: 'Noir', caption: 'Red carpet ready' }
  };
  const GREY = [.3,.59,.11,0, .3,.59,.11,0, .3,.59,.11,0];
  // rows of a 3x4 colour matrix: r, g, b, offset (0-1)
  const FILTERS = {
    Natural: [1,0,0,0, 0,1,0,0, 0,0,1,0],
    Fun: [1.35,-.25,-.05,0, -.12,1.22,-.05,0, -.12,-.25,1.42,0],
    Mono: [.3,.59,.11,0, .3,.59,.11,0, .3,.59,.11,0],
    Warm: [1.1,.04,0,.02, 0,1.02,0,.01, 0,0,.86,0],
    Cool: [.9,0,0,0, 0,1,.02,.01, 0,.04,1.1,.02],
    Vintage: [.55,.4,.12,.05, .3,.6,.1,.04, .22,.4,.32,.03],
    Noir: [.42,.83,.15,-.16, .42,.83,.15,-.16, .42,.83,.15,-.16],
    Rose: [1.06,.06,0,.03, 0,.93,.03,.01, .04,.02,.97,.03],
    Fade: [.78,.05,.02,.12, .03,.78,.03,.12, .03,.05,.76,.14],
    Dusk: GREY, Gold: GREY, Blueprint: GREY, Candy: GREY, Thermal: GREY, Pop: GREY,
    Negative: [-1,0,0,1, 0,-1,0,1, 0,0,-1,1],
    Disposable: [1.18,.02,-.04,.02, .02,1.1,-.04,0, .02,.04,.92,0],
    Dream: [1.02,.05,.02,.02, .02,.96,.04,.02, .05,.04,1,.04],
    Glitch: [1.12,-.05,0,0, -.03,1.08,0,0, 0,-.05,1.18,0],
    '3D': [1,0,0,0, 0,1,0,0, 0,0,1,0],
    Comic: [1.3,-.12,-.05,.02, -.08,1.26,-.05,.02, -.08,-.15,1.35,.02],
    Pixel: [1.2,-.1,-.02,0, -.05,1.15,-.02,0, -.05,-.1,1.25,0],
    Sketch: GREY
  };
  // Colour maps: dark to light. The matrix makes the photo grey first, then each shade gets a colour. Pop uses flat steps instead of a blend.
  const MAPS = {
    Dusk: ['#1c0f3f', '#7a2a7c', '#f0705f', '#ffe3b8'], Gold: ['#0b0704', '#5a3410', '#d59a35', '#fff3cf'], Blueprint: ['#04183f', '#14508f', '#7fb4d6', '#f7f6ea'],
    Candy: ['#2a0f5c', '#3d74e6', '#ff86c8', '#fff5d2'], Thermal: ['#07002b', '#4b0a9c', '#d61c6b', '#ff8a12', '#ffe95a', '#ffffff'], Pop: ['#1d1160', '#e8207c', '#ff9d1c', '#fff2b8']
  };
  const maps = Object.fromEntries(Object.entries(MAPS).map(([k, v]) => [k, [1, 3, 5].map(i => v.map(c => parseInt(c.slice(i, i + 2), 16) / 255))]));
  // Effects that need more than colour. u is 1% of the picture's shorter side, so they look the same at every size.
  const blurred = (c, by) => { // shrink and enlarge: a soft blur that also works in Safari
    const s = document.createElement('canvas'), x = s.getContext('2d'); let w = c.width, h = c.height, from = c;
    const end = Math.max(8, w / by); s.width = w; s.height = h;
    while (w > end) { const W = Math.max(end, w / 2) | 0, H = Math.max(1, h * W / w) | 0; x.globalCompositeOperation = 'copy'; x.drawImage(from, 0, 0, w, h, 0, 0, W, H); from = s; if (W === w) break; w = W; h = H; }
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(s, 0, 0, w, h, 0, 0, o.width, o.height); return o;
  };
  const hash = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
  const pixels = (x, w, h, fn) => { const img = x.getImageData(0, 0, w, h); fn(img.data, new Uint8ClampedArray(img.data)); x.putImageData(img, 0, 0); };
  const FX = {
    Disposable(c, x, w, h, u) { // disposable camera: grain and dark corners
      const cell = Math.max(1, u * .22);
      pixels(x, w, h, d => { for (let i = 0, p = 0; i < d.length; i += 4, p++) { const g = (hash(((p % w) / cell | 0) + ((p / w | 0) / cell | 0) * 7919) - .5) * 28; d[i] += g; d[i + 1] += g; d[i + 2] += g; } });
      const r = Math.hypot(w, h) / 2, v = x.createRadialGradient(w / 2, h / 2, r * .45, w / 2, h / 2, r); v.addColorStop(0, 'rgba(20,5,0,0)'); v.addColorStop(1, 'rgba(20,5,0,.72)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
    },
    Dream(c, x, w, h, u) { const b = blurred(c, u * 3.5); x.globalCompositeOperation = 'screen'; x.globalAlpha = .55; x.drawImage(b, 0, 0); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .4; const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffb3dc'); g.addColorStop(1, '#a9c4ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); },
    Glitch(c, x, w, h, u) {
      const band = Math.max(1, u * 3), line = Math.max(2, u * .8), shift = [];
      for (let y = 0; y < h; y++) { const k = hash((y / band | 0) + 11); shift.push(k > .72 ? Math.round((k - .86) * u * 70) : 0); }
      pixels(x, w, h, (d, s) => { const o = Math.round(u * 1.5) || 1, at = (X, y) => (y * w + Math.max(0, Math.min(w - 1, X))) * 4; for (let y = 0; y < h; y++) { const dim = y % line < line / 2 ? 1 : .84; for (let X = 0; X < w; X++) { const i = (y * w + X) * 4, q = X + shift[y]; d[i] = s[at(q - o, y)] * dim; d[i + 1] = s[at(q, y) + 1] * dim; d[i + 2] = s[at(q + o, y) + 2] * dim; } } });
    },
    '3D'(c, x, w, h, u) { pixels(x, w, h, (d, s) => { const o = Math.round(u * 1.3) || 1, l = i => s[i] * .4 + s[i + 1] * .5 + s[i + 2] * .1; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = (y * w + X) * 4, a = (y * w + Math.max(0, X - o)) * 4, b = (y * w + Math.min(w - 1, X + o)) * 4; d[i] = l(a); d[i + 1] = s[b + 1]; d[i + 2] = s[b + 2]; } }); },
    Comic(c, x, w, h, u) { // flat colours with ink dots in the shadows
      const cell = Math.max(3, u * 1.7), k = Math.SQRT1_2 / cell;
      pixels(x, w, h, (d, s) => { for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = (y * w + X) * 4, l = (s[i] * .3 + s[i + 1] * .59 + s[i + 2] * .11) / 255, a = (X + y) * k, b = (X - y) * k, fx = a - Math.floor(a) - .5, fy = b - Math.floor(b) - .5, r = Math.max(0, .78 - l) * .95; const ink = l < .16 ? 1 : Math.max(0, Math.min(1, (r - Math.hypot(fx, fy)) * cell + .5)); for (let n = 0; n < 3; n++) d[i + n] = (Math.round(s[i + n] / 51) * 51 * .8 + 51) * (1 - ink) + [24, 18, 56][n] * ink; } });
    },
    Pixel(c, x, w, h, u) { const n = Math.max(1, Math.round(u * 2.4)), a = Math.ceil(w / n), b = Math.ceil(h / n), s = blurred(c, n), t = document.createElement('canvas'); t.width = a; t.height = b; const y = t.getContext('2d', { willReadFrequently: true }); y.drawImage(s, 0, 0, a * n, b * n, 0, 0, a, b); pixels(y, a, b, d => { for (let i = 0; i < d.length; i++) if (i % 4 < 3) d[i] = Math.round(d[i] / 36.4) * 36.4; else d[i] = 255; }); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, a * n, b * n); },
    Sketch(c, x, w, h, u) { // pencil: only where the picture is darker than its surroundings
      const b = blurred(c, Math.max(2, u * 1.6)).getContext('2d').getImageData(0, 0, w, h).data;
      pixels(x, w, h, d => { for (let i = 0; i < d.length; i += 4) { const v = Math.min(1, (d[i] + 6) / (b[i] + 6)), t = Math.pow(v, 2.6) * (.8 + .2 * Math.min(1, d[i] / 110)), g = (hash(i) - .5) * 12; d[i] = 38 + 212 * t + g; d[i + 1] = 38 + 208 * t + g; d[i + 2] = 44 + 194 * t + g; } });
    }
  };
  // Caption lettering: [canvas font, size, line height]
  const LETTERING = { Clean: ['600', '"Funnel Display"', 34, 46], Hand: ['400', '"Patrick Hand"', 42, 50], Typed: ['700', '"Courier Prime"', 33, 46], Chunky: ['400', '"Bagel Fat One"', 38, 48] };
  const SIZES = { Small: .8, Medium: 1, Large: 1.45 }, lettering = { style: 'Clean', size: 'Medium', date: true };
  const IDEAS = {
    Fun: ['Nailed it on the first try', 'We were told to act normal', 'Blink and you missed it', 'Serving looks', 'Zero serious faces', 'One more, I blinked', 'Certified goofballs', 'This one is going on the fridge'],
    Party: ['Best night ever', 'Out past midnight', 'Still dancing', 'Here for the cake', 'The after party', 'Last ones to leave', 'Red carpet ready', 'Turn it up'],
    Birthday: ['Happy birthday!', 'Make a wish', 'Another lap around the sun', 'Older, not wiser', 'Cake first, photos later', 'It’s my day', 'Level up', 'Party of the year'],
    Love: ['You and me', 'My favourite person', 'Still my best idea', 'Better together', 'Found my person', 'Lucky us', 'Date night', 'Stuck with you'],
    Wedding: ['Happily ever after', 'We said yes', 'Just married', 'The start of forever', 'Mr & Mrs', 'Mrs & Mrs', 'Mr & Mr', 'Love, laughter and cake'],
    Friends: ['Partners in crime', 'The usual suspects', 'Same time next year', 'Friends since forever', 'The group chat, live', 'No plans, best plans', 'My chosen family', 'We go way back'],
    Family: ['All in one frame', 'Home is right here', 'The whole gang', 'It runs in the family', 'Say cheese, everyone', 'Our little crew', 'Three generations', 'Sunday best'],
    Travel: ['Wish you were here', 'Take the long way home', 'Somewhere new', 'Greetings from us', 'Out of office', 'Window seat, please', 'Lost, but happy', 'Next stop, anywhere'],
    Seasons: ['Let it snow', 'Wild and growing', 'Summer, forever', 'Merry and bright', 'Happy New Year', 'First day of spring', 'Sweater weather', 'Golden hour'],
    Short: ['Us.', 'Oh, hello', 'Keeper', 'To be continued', 'Proof', 'Take four', 'Remember this', 'Straight from the archive']
  };
  const KIND = { Party: 'Party', Glam: 'Party', Night: 'Party', Birthday: 'Birthday', Wedding: 'Wedding', Love: 'Love', Garden: 'Seasons', Winter: 'Seasons', Forest: 'Travel', Travel: 'Travel', Retro: 'Short' }; // ideas shown first for each template
  const settings = [
    { key: 'type', label: 'Template', options: Object.keys(TYPES), color: '#f0566a', svg: '<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M7 9h10M7 15h10"/>' },
    { key: 'layout', label: 'Layout', options: Object.keys(LAYOUTS), value: 'Strip', color: '#efbf6b', svg: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>' },
    { key: 'vibe', label: 'Vibe', options: VIBES, value: 'None', color: '#6ee08d', svg: '<path d="M12 3c.8 5.200 3.800 8.200 9 9-5.200.8-8.200 3.800-9 9-.8-5.200-3.800-8.200-9-9 5.200-.8 8.200-3.800 9-9Z"/>' },
    { key: 'frame', label: 'Frame', options: Object.keys(FRAMES), value: 'Black', color: '#c79be6', svg: '<rect x="3.500" y="3.500" width="17" height="17" rx="2"/><rect x="8" y="8" width="8" height="8" rx=".5"/>' },
    { key: 'filter', label: 'Filter', options: Object.keys(FILTERS), value: 'Natural', color: '#a5e3ee', svg: '<circle cx="12" cy="12" r="8.500"/><path fill="currentColor" stroke="none" d="M12 3.500a8.500 8.500 0 0 1 0 17Z"/>' },
    { key: 'flash', label: 'Flash', options: ['Auto', 'On', 'Off'], value: 'Auto', color: '#efbf6b', svg: '<path stroke="none" fill="#efbf6b" d="M14 1 4 14h6l-2 9 12-14h-7Z"/>' },
    { key: 'sound', label: 'Sound', options: ['Beep', 'Click', 'Off'], value: 'Beep', color: '#a5e3ee', svg: '<g stroke="none" fill="#a5e3ee"><circle cx="8" cy="18" r="4"/><path d="M10 18V5l8-3v5l-5.5 2v9Z"/><circle cx="19" cy="15" r="2"/><circle cx="4" cy="8" r="1.5"/></g>' }
  ];
  const PARTS = ['layout', 'vibe', 'frame', 'filter'], VISUAL = ['type', ...PARTS];
  const get = k => k === 'type' ? Object.keys(TYPES).find(t => PARTS.every(p => TYPES[t][p] === get(p))) || 'Custom' : settings.find(s => s.key === k).value;
  const on = { mirror: true, grid: false, tap: false, fill: false, enhance: true };
  const sessions = [{ id: 1, name: 'Session 1', shots: [] }];
  // view: 'live' camera, 'sample' template preview before any photo, 'strip' result, or one photo
  let nextId = 2, current = sessions[0], view = 'live', stream = null, cameras = [], facing = 'user', run = null, stripUrl = '', stripJob = 0, starting = null, captionTouched = false;
  const need = () => LAYOUTS[get('layout')][0], missing = () => Math.max(0, need() - current.shots.length);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  let fade;
  const say = (t, stay = !!run) => { const s = $('status'); s.textContent = t; s.style.opacity = 1; clearTimeout(fade); if (!stay) fade = setTimeout(() => { s.style.opacity = 0; }, 4000); }; // stay: keep errors and instructions on screen

  /* ---------- Colour ---------- */
  function matrix(name = get('filter')) {
    const m = FILTERS[name].slice();
    if (on.enhance) for (let i = 0; i < 12; i++) m[i] = i % 4 === 3 ? m[i] * 1.08 - .025 : m[i] * 1.08;
    return m;
  }
  function applyLook() {
    const m = matrix();
    $('look-m').setAttribute('values', [m.slice(0, 3), m.slice(4, 7), m.slice(8, 11)].map((r, i) => `${r.join(' ')} 0 ${m[i * 4 + 3]}`).join(' ') + ' 0 0 0 1 0');
    const map = maps[get('filter')];
    [...$('look-t').children].forEach((f, i) => { f.setAttribute('type', !map ? 'identity' : get('filter') === 'Pop' ? 'discrete' : 'table'); f.setAttribute('tableValues', map ? map[i].join(' ') : ''); });
    video.style.filter = FX[get('filter')] ? '' : 'url(#look)'; video.style.transform = on.mirror ? 'scaleX(-1)' : '';
  }
  // Effects cannot run on the video itself, so a small canvas on top shows the same picture the shutter will save
  let fxLoop = 0, fxLast = 0;
  function liveFx() {
    cancelAnimationFrame(fxLoop);
    const show = !video.hidden && !!FX[get('filter')]; if (!show) { $('live-fx').hidden = true; return; }
    fxLoop = requestAnimationFrame(liveFx);
    if (performance.now() - fxLast < 45 || !video.videoWidth) return;
    fxLast = performance.now();
    const c = tint(frame(560), 0, 0), v = $('live-fx'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); v.hidden = false;
  }
  // What the stage shows: cropped to its shape and mirrored if that is on. max limits the longer side.
  function frame(max = Infinity) {
    const box = $('stage'), vw = video.videoWidth, vh = video.videoHeight, a = box.clientWidth / box.clientHeight;
    const w = Math.min(vw, vh * a), h = w / a, s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    const x = c.getContext('2d');
    if (on.mirror) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, c.width, c.height); return c;
  }

  /* ---------- Camera ---------- */
  function startCamera(deviceId) {
    return starting ||= openCamera(deviceId).finally(() => { starting = null; });
  }
  async function openCamera(deviceId) {
    if (!navigator.mediaDevices?.getUserMedia) { say('This browser cannot use the camera here. Open the page over https, or add photos instead.', true); return false; }
    say('Waiting for camera permission…', true);
    stopCamera();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 }, ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: facing }) } });
    } catch (e) {
      say({ NotAllowedError: 'Camera access is blocked. Allow it in your browser settings, or add photos instead.', NotFoundError: 'No camera found. Connect one, or add photos instead.', NotReadableError: 'Another app is using the camera. Close it and try again.' }[e.name] || 'The camera could not start. Please try again.', true);
      render(); return false;
    }
    const track = stream.getVideoTracks()[0];
    track.addEventListener('ended', () => { stopCamera(); cancel(); say('The camera was disconnected.', true); render(); });
    video.srcObject = stream;
    await video.play().catch(() => {});
    if (!video.videoWidth) await new Promise(r => video.addEventListener('loadedmetadata', r, { once: true }));
    cameras = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
    view = 'live'; say('Ready when you are'); render(); if (panel === 'options') drawOptions(); return true;
  }
  function stopCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; }

  /* ---------- Sound ---------- */
  let audio;
  function tone(freq, len, type = 'sine') {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
  }
  const beep = () => get('sound') === 'Beep' && tone(880, .12);
  const click = () => get('sound') !== 'Off' && (tone(1800, .04, 'square'), setTimeout(() => tone(1100, .05, 'square'), 70));

  /* ---------- Capture ---------- */
  function countdown(seconds, job) {
    return new Promise(done => {
      const start = performance.now(); let shown = -1;

      const tick = () => {
        if (job.stop) { $('big').textContent = ''; return done(false); }
        const t = (performance.now() - start) / 1000, left = Math.ceil(seconds - t);
        $('bar').style.width = `${seconds ? Math.min(t / seconds, 1) * 100 : 100}%`;
        if (t >= seconds) { $('big').textContent = ''; return done(true); }
        if (left !== shown) { shown = left; $('big').textContent = left; beep(); }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }
  function isDark() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.drawImage(video, 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data; let s = 0;
    for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    return s / 256 < 70;
  }
  async function snap(session, replace) {
    const bright = get('flash') === 'On' || (get('flash') === 'Auto' && isDark());
    if (bright) { $('flash').style.opacity = 1; await wait(140); }
    const c = frame();
    click();
    if (!bright) $('flash').style.opacity = .25;
    $('flash').animate([{ opacity: $('flash').style.opacity }, { opacity: 0 }], 260); $('flash').style.opacity = 0;
    await addShot(await new Promise(r => c.toBlob(r, 'image/jpeg', .95)), session, replace);
  }
  // The untouched photo is kept, so the filter can be changed after the picture is taken.
  function tint(source, w, h, name = get('filter')) {
    w = w || source.width; h = h || source.height;
    const m = matrix(name), map = maps[name], flat = name === 'Pop';
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(source, 0, 0, w, h);
    const img = x.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      d[i] = m[0] * r + m[1] * g + m[2] * b + m[3] * 255; d[i + 1] = m[4] * r + m[5] * g + m[6] * b + m[7] * 255; d[i + 2] = m[8] * r + m[9] * g + m[10] * b + m[11] * 255;
    }
    if (map) {
      const n = map[0].length, lut = map.map(t => Array.from({ length: 256 }, (_, v) => { const p = v / 255 * (flat ? n : n - 1), i = Math.min(n - 1, Math.floor(p)); return 255 * (flat ? t[i] : t[i] + ((t[i + 1] ?? t[i]) - t[i]) * (p - i)); }));
      for (let i = 0; i < d.length; i++) if (i % 4 < 3) d[i] = lut[i % 4][d[i]];
    }
    x.putImageData(img, 0, 0); FX[name]?.(c, x, w, h, Math.min(w, h) / 100); return c;
  }
  const look = () => get('filter') + on.enhance;
  async function develop(raw) {
    const key = look(), b = await createImageBitmap(raw), s = Math.min(1, 2400 / Math.max(b.width, b.height));
    const c = tint(b, Math.round(b.width * s), Math.round(b.height * s)); b.close();
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)), img = new Image();
    img.src = URL.createObjectURL(blob); await img.decode();
    return { img, blob, look: key };
  }
  async function addShot(raw, session = current, replace) {
    const shot = { raw, star: false, ...await develop(raw) }, i = session.shots.indexOf(replace);
    if (i < 0) session.shots.push(shot); else { URL.revokeObjectURL(replace.img.src); session.shots[i] = shot; }
  }
  async function redevelop() {
    const session = current;
    for (const s of [...session.shots]) {
      if (s.look === look()) continue;
      const next = await develop(s.raw);
      if (next.look !== look() || session !== current) { URL.revokeObjectURL(next.img.src); return; } // a newer choice has taken over
      URL.revokeObjectURL(s.img.src); Object.assign(s, next);
    }
    render();
  }
  function dropShot(s) { current.shots = current.shots.filter(o => o !== s); URL.revokeObjectURL(s.img.src); if (view === s || !current.shots.length) view = 'live'; }
  // count: how many photos to take. replace: a photo to swap for the new one.
  async function shoot(count = missing() || 1, replace) {
    if (run) return;
    if (!audio && window.AudioContext) audio = new AudioContext();
    audio?.resume();
    if (!stream && !await startCamera()) return;
    if (run) return;
    const job = run = { stop: false }, session = current, seconds = +$('timer').value;
    if (!wide.matches) closePanel();
    view = 'live'; render();
    for (let i = 0; i < count; i++) {
      say(replace ? 'Retaking photo' : `Photo ${i + 1} of ${count}`);
      if (!await countdown(i ? Math.min(seconds || 1, 3) : seconds, job) || !stream) break;
      await snap(session, replace); render();
      if (i < count - 1) await wait(500);
      if (job.stop) break;
    }
    run = null; $('bar').style.width = 0;
    if (!missing()) { view = 'strip'; if (!job.stop) say('Your strip is ready'); }
    else if (!job.stop) say(`${plural(missing(), 'photo')} to go`);
    render(); refreshTiles();
  }
  function cancel() { if (run) { run.stop = true; say('Stopped'); } }

  /* ---------- Strip ---------- */
  const captionText = () => $('caption').value.trim();
  const picks = () => Object.fromEntries(PARTS.map(p => [p, get(p)]));
  const fonts = Promise.all([document.fonts.load('600 34px "Funnel Display"'), document.fonts.load('500 24px "Hanken Grotesk"'), ...Object.values(LETTERING).map(([w, f]) => document.fonts.load(`${w} 34px ${f}`))]).catch(() => {}); // canvas text needs these before drawing
  async function drawStrip() {
    const photos = current.shots.slice(-need()).map(s => s.img);
    if (!photos.length) return null;
    await fonts;
    const c = compose(picks(), photos, captionText());
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  function compose(spec, photos, caption, scale = 1, aspect = 1) { // aspect is only used while there are no photos
    const [n, plan] = LAYOUTS[spec.layout], size = p => [p.naturalWidth || p.width, p.naturalHeight || p.height], [aw, ah] = photos.length ? size(photos[0]) : [aspect, 1];
    const pad = spec.vibe === 'None' ? 48 : 76, cells = (typeof plan === 'function' ? plan : gridCells(n, plan))(ah / aw).map(b => ({ ...b, x: b.x + pad, y: b.y + pad }));
    const edge = b => b.shape === 'print' ? 90 : 0, right = Math.max(...cells.map(b => b.x + b.w + (b.shape === 'print' ? 50 : 0))), bottom = Math.round(Math.max(...cells.map(b => b.y + b.h + edge(b))));
    const c = document.createElement('canvas'), x = c.getContext('2d'), [bg, fg] = FRAMES[spec.frame], W = right + pad;
    const [weight, face, px, lh] = LETTERING[lettering.style]; let k = SIZES[lettering.size]; const font = () => `${weight} ${px * k}px ${face}, "Funnel Display", sans-serif`;
    x.font = font(); const room = W - pad * 2 - (spec.vibe === 'None' ? 0 : 56), longest = Math.max(0, ...caption.split(/\s+/).map(t => x.measureText(t).width)); if (longest > room) { k *= room / longest; x.font = font(); } // one very long word shrinks to fit
    const lines = [], leading = lh * k;
    for (const para of caption.split('\n')) { let l = ''; for (const word of para.split(' ')) { if (l && x.measureText(l + ' ' + word).width > room) { lines.push(l); l = word; } else l = l ? l + ' ' + word : word; } if (l) lines.push(l); }
    const H = Math.round(bottom + (lines.length || lettering.date ? 44 : 0) + lines.length * leading + (lettering.date ? 34 : 0) + pad);
    c.width = Math.round(W * scale); c.height = Math.round(H * scale); x.scale(scale, scale);
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    cells.forEach((b, i) => {
      const g = photos[b.photo ?? i], { w, h } = b;
      x.save(); x.translate(b.x + w / 2, b.y + h / 2); x.rotate(b.turn || 0);
      if (b.shape === 'print') { x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 30 * scale; x.shadowOffsetY = 8 * scale; x.fillStyle = '#fff'; x.fillRect(-w / 2 - 26, -h / 2 - 26, w + 52, h + 108); x.restore(); }
      outline(x, b); x.clip();
      if (g) { const [pw, ph] = size(g), s = Math.max(w / pw, h / ph), gw = pw * s, gh = ph * s; x.drawImage(g, -gw / 2, -gh / 2, gw, gh); }
      else { x.globalAlpha = .12; x.fillStyle = b.shape === 'print' ? '#000' : fg; x.fillRect(-w / 2, -h / 2, w, h); }
      x.restore();
    });
    decorate(x, spec.vibe, W, H, pad, cells, fg);
    x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = fg; x.font = font();
    let y = bottom + 36;
    for (const l of lines) { x.fillText(l, W / 2, y); y += leading; }
    if (!lettering.date) return c;
    x.globalAlpha = .6; x.font = '500 24px "Hanken Grotesk"'; x.fillText(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, y + 6);
    return c;
  }
  // The edge of one photo, drawn around its own centre. grow makes it larger, for the neon tubes.
  function outline(x, { w, h, shape }, grow = 0) {
    const a = w / 2 + grow, b = h / 2 + grow; x.beginPath();
    if (shape === 'circle') x.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
    else if (shape === 'arch') x.roundRect(-a, -b, a * 2, b * 2, [a, a, 18 + grow, 18 + grow]);
    else if (shape === 'heart') { x.moveTo(0, b); for (const s of [-1, 1]) { x.moveTo(0, b); x.bezierCurveTo(s * a * .35, b * .68, s * a, b * .3, s * a, -b * .32); x.bezierCurveTo(s * a, -b * .75, s * a * .75, -b, s * a * .48, -b); x.bezierCurveTo(s * a * .25, -b, s * a * .08, -b * .88, 0, -b * .66); } }
    else x.roundRect(-a, -b, a * 2, b * 2, shape === 'print' ? 4 + grow : 18 + grow);
  }
  // Decorations stay in the paper margins and photo edges, so faces and the caption remain clear.
  function decorate(x, vibe, W, H, pad, cells, fg) {
    let seed = 7; const rnd = (a = 0, b = 1) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a), pick = list => list[Math.floor(rnd(0, list.length))];
    const light = parseInt(fg.slice(1, 3), 16) < 128; // light paper has dark text
    const at = (px, py, turn, size, draw) => { x.save(); x.translate(px, py); x.rotate(turn); x.scale(size, size); x.beginPath(); draw(); x.restore(); };
    const margins = (step, fn) => { for (let y = step / 2; y < H; y += step) for (const side of [0, 1]) { const m = rnd(14, pad - 4); fn(side ? W - m : m, y + rnd(-step / 3, step / 3)); } };
    const heart = () => { x.moveTo(0, 8); x.bezierCurveTo(-14, -2, -8, -13, 0, -5); x.bezierCurveTo(8, -13, 14, -2, 0, 8); x.fill(); };
    const star = () => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.2 : 10, t = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.closePath(); x.fill(); };
    const sparkle = () => { x.moveTo(0, -12); for (const [cx, cy] of [[12, 0], [0, 12], [-12, 0], [0, -12]]) x.quadraticCurveTo(0, 0, cx, cy); x.fill(); };
    const leaf = () => { x.moveTo(0, 0); x.quadraticCurveTo(9, -9, 24, 0); x.quadraticCurveTo(9, 9, 0, 0); x.fill(); };
    const flower = (petal, core) => { x.fillStyle = petal; for (let i = 0; i < 5; i++) { const t = i * 1.2566; x.beginPath(); x.ellipse(Math.cos(t) * 8, Math.sin(t) * 8, 7.5, 5.5, t, 0, 7); x.fill(); } x.fillStyle = core; x.beginPath(); x.arc(0, 0, 4.5, 0, 7); x.fill(); };
    x.save();
    if (vibe === 'Vines') {
      const greens = light ? ['#4d8048', '#6a9c55', '#3c6b41'] : ['#8fc27a', '#b5d98e', '#6fae6a'], bend = (y, s) => pad * .48 + Math.sin(y / 78 + s * 2) * 17;
      x.lineWidth = 5; x.lineCap = 'round';
      for (const side of [0, 1]) {
        const px = y => side ? W - bend(y, side) : bend(y, side);
        x.strokeStyle = greens[2]; x.beginPath(); for (let y = -10; y <= H + 10; y += 8) x.lineTo(px(y), y); x.stroke();
        for (let y = 14, i = 0; y < H; y += 34, i++) { x.fillStyle = pick(greens); at(px(y), y, (i % 2 ? -.6 : Math.PI + .6) + rnd(-.35, .35), rnd(1.3, 1.9), leaf); }
        for (let y = 150 + side * 110; y < H - 40; y += 290) at(px(y), y, rnd(0, 6), rnd(1.4, 1.9), () => flower(pick(['#f3a6b8', '#fff4e8', '#f6c667']), '#d98a2b'));
      }
      x.strokeStyle = greens[2]; x.beginPath(); for (let u = 0; u <= W; u += 8) x.lineTo(u, 30 + Math.sin(u / 62) * 11); x.stroke();
      for (let u = 20, i = 0; u < W; u += 38, i++) { x.fillStyle = pick(greens); at(u, 30 + Math.sin(u / 62) * 11, (i % 2 ? .9 : -.9) + rnd(-.3, .3), rnd(1.1, 1.6), leaf); }
    } else if (vibe === 'Flowers') {
      const petals = ['#f2a7b9', '#fbe3e6', '#e8879d', '#f7cf9c'], sage = ['#8ba888', '#a9bf9d'];
      for (const [cx, cy, sx, sy] of [[34, 34, 1, 1], [W - 34, 34, -1, 1], [34, H - 34, 1, -1], [W - 34, H - 34, -1, -1]]) {
        for (let i = 0; i < 12; i++) { const d = rnd(10, 150), along = i % 2; x.fillStyle = pick(sage); at(cx + sx * (along ? d : rnd(0, 26)), cy + sy * (along ? rnd(0, 26) : d), rnd(0, 6.3), rnd(1.3, 2), leaf); }
        for (let i = 0; i < 9; i++) { const d = i * 19, along = i % 2; at(cx + sx * (along ? d : rnd(-6, 20)), cy + sy * (along ? rnd(-6, 20) : d), rnd(0, 6), Math.max(1.1, 2.9 - i * .2), () => flower(petals[i % 4], '#e0a63f')); }
      }
      margins(230, (px, py) => at(px, py, rnd(0, 6), rnd(.9, 1.4), () => flower(pick(petals), '#e0a63f')));
    } else if (vibe === 'Hearts') margins(74, (px, py) => { x.fillStyle = pick(light ? ['#e2476a', '#f28aa4', '#c22b4e'] : ['#ffb3c4', '#ff7d9b', '#fff1ee']); at(px, py, rnd(-.5, .5), rnd(1.2, 2.9), heart); });
    else if (vibe === 'Stars') margins(78, (px, py) => { x.fillStyle = pick(light ? ['#f0a92e', '#e5647f', '#fff'] : ['#ffd76a', '#fff3c4', '#fff']); at(px, py, rnd(0, 1.2), rnd(1.1, 2.7), star); });
    else if (vibe === 'Confetti') margins(30, (px, py) => { x.fillStyle = pick(['#ffd54a', '#ff6b8b', '#58d3e6', '#7ee08a', '#ffffff', '#5a5cff']); at(px, py, rnd(0, 6), rnd(.8, 1.5), () => { rnd() < .3 ? x.arc(0, 0, 5, 0, 7) : x.rect(-4, -9, 8, 18); x.fill(); }); });
    else if (vibe === 'Snow') { x.fillStyle = x.strokeStyle = light ? '#8dbbe4' : '#ffffff'; margins(40, (px, py) => { if (rnd() < .4) at(px, py, rnd(0, 1), rnd(1.1, 1.9), () => { x.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, a = Math.cos(t), b = Math.sin(t); x.moveTo(0, 0); x.lineTo(a * 11, b * 11); x.moveTo(a * 6, b * 6); x.lineTo(Math.cos(t + .5) * 10, Math.sin(t + .5) * 10); } x.stroke(); }); else at(px, py, 0, rnd(.5, 1.6), () => { x.arc(0, 0, 4, 0, 7); x.fill(); }); }); }
    else if (vibe === 'Film') { x.fillStyle = light ? '#1b1b1b' : '#e9e4d6'; const step = H / Math.round(H / 62); for (let y = step / 2; y < H; y += step) for (const cx of [pad / 2, W - pad / 2]) { x.beginPath(); x.roundRect(cx - 14, y - 19, 28, 38, 7); x.fill(); } }
    else if (vibe === 'Neon') { const tubes = ['#ff4fd8', '#45e6ff', '#a3ff5c', '#ffb23e']; x.lineWidth = 7; const blur = 40 * x.getTransform().a; cells.forEach((b, i) => { x.save(); x.translate(b.x + b.w / 2, b.y + b.h / 2); x.rotate(b.turn || 0); x.strokeStyle = x.shadowColor = tubes[i % 4]; x.shadowBlur = blur; for (let k = 0; k < 2; k++) { outline(x, b, 6); x.stroke(); } x.restore(); }); }
    else if (vibe === 'Sparkle') margins(66, (px, py) => { x.fillStyle = pick(light ? ['#c9973a', '#e2b95f'] : ['#ffe9b0', '#ffffff', '#f2c868']); at(px, py, 0, rnd(.8, 2.8), sparkle); });
    x.restore();
  }
  async function showStrip() {
    const job = ++stripJob, mode = view; await fonts;
    const blob = mode === 'strip' ? await drawStrip() : await new Promise(r => compose(picks(), sampleSet(need(), undefined, 630), captionText()).toBlob(r, 'image/png'));
    if (job !== stripJob || view !== mode || !blob) return;
    URL.revokeObjectURL(stripUrl); stripUrl = URL.createObjectURL(blob);
    $('photo').src = stripUrl; $('photo').alt = `${get('layout')} preview`; $('photo').hidden = false;
  }
  function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
  const slug = () => current.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'session';
  const empty = () => current.shots.length ? false : (say('Take or add a photo first'), true);

  /* ---------- Menu and panels ---------- */
  const wide = matchMedia('(min-width:1100px)'), guide = $('face');
  const PANELS = {
    type: ['Template', 'Choose a template', 'Layout, colours and decoration in one tap.'],
    layout: ['Layout', 'Choose a layout', 'How many photos, and where they go.'],
    vibe: ['Vibe', 'Choose a vibe', 'Decoration around your photos.'],
    frame: ['Frame', 'Choose a frame colour', 'The paper behind your photos.'],
    filter: ['Filter', 'Choose a filter', 'Colours and effects for every photo.'],
    caption: ['Caption', 'Write a caption', 'Printed at the bottom of your strip.'],
    options: ['Settings', 'Settings', 'Camera, flash and sound.']
  };
  const ICONS = {
    caption: '<path d="M5 8V5h14v3M12 5v14M9 19h6"/>',
    options: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'
  };
  let panel = null, tileJob = 0;
  $('menu').innerHTML = Object.entries(PANELS).map(([k, [label]]) => `<button data-panel="${k}" class="flex h-[5.4rem] min-w-0 flex-col items-center justify-center gap-[0.4rem] rounded-[0.9rem] text-[1.1rem] font-medium text-[#9a9a9a] transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-black dt:h-[6.4rem] dt:w-full dt:gap-[0.6rem] dt:text-[max(1.2rem,11px)] ${k === 'options' ? 'max-dt:hidden dt:mt-auto' : ''}"><svg class="h-[2.2rem] w-[2.2rem]" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || settings.find(s => s.key === k).svg}</svg>${label}</button>`).join('');
  const sample = (filter, size = 160) => { const g = current.source || guide, w = g.naturalWidth || g.width, h = g.naturalHeight || g.height; return tint(g, size, Math.round(size * h / w), filter); };
  const sampleSet = (n, filter, size) => Array(n).fill(sample(filter, size));
  function openPanel(key) {
    panel = key;
    const [, title, hint] = PANELS[key];
    $('panel-title').textContent = title; $('panel-hint').textContent = hint; $('panel').hidden = false;
    $('pane-tiles').hidden = !VISUAL.includes(key); $('pane-caption').hidden = key !== 'caption'; $('pane-options').hidden = key !== 'options';
    if (key === 'options') drawOptions();
    if (key === 'caption') drawCaption();
    markPanel(); refreshTiles();
  }
  function closePanel() { if (wide.matches) return; const k = panel; panel = null; $('panel').hidden = true; markPanel(); if (k) document.querySelector(`[data-panel="${k}"]`).focus({ preventScroll: true }); }
  function markPanel() {
    for (const b of $('menu').children) b.setAttribute('aria-pressed', b.dataset.panel === panel);
    if (VISUAL.includes(panel)) for (const b of $('pane-tiles').children) b.setAttribute('aria-pressed', b.dataset.pick === get(panel));
    // on phones the stage shrinks so the preview stays visible above the open panel
    $('right').classList.toggle('max-dt:mb-[calc(46dvh+0.8rem)]', !!panel); $('tray').classList.toggle('max-dt:hidden', !!panel); $('app').classList.toggle('picking', !!panel);
  }
  async function refreshTiles() {
    const key = panel, job = ++tileJob; if (!VISUAL.includes(key)) return;
    const last = current.shots[current.shots.length - 1]; // show the person's own photo once there is one
    const source = last ? await createImageBitmap(last.raw) : null; await guide.decode(); await fonts;
    if (job !== tileJob || key !== panel) return;
    current.source = source;
    $('pane-tiles').replaceChildren(...settings.find(s => s.key === key).options.map(name => {
      const whole = key === 'type' || key === 'layout', spec = key === 'type' ? TYPES[name] : { ...picks(), ...(whole ? {} : { layout: 'Single' }), [key]: name }, n = LAYOUTS[spec.layout][0], b = document.createElement('button');
      const c = key === 'filter' ? sample(name) : compose(spec, sampleSet(n, spec.filter), key === 'type' ? spec.caption : whole ? captionText() : '', whole ? .25 : .3);
      b.dataset.pick = name; b.className = 'flex flex-col items-center gap-[0.8rem] rounded-[1rem] border-2 border-transparent bg-card p-[0.8rem] text-[1.4rem] font-medium text-[#b5b5b5] transition-colors hover:bg-[#262728] hover:text-white aria-pressed:border-[#8f8dff] aria-pressed:text-white dt:text-[max(1.35rem,12px)]';
      c.className = key === 'filter' ? 'aspect-square w-full rounded-[0.6rem] object-cover' : 'h-[10.5rem] w-full object-contain dt:h-[11.6rem]'; c.setAttribute('aria-hidden', 'true');
      b.append(c, name + (key === 'layout' ? ` · ${n}` : '')); if (key === 'layout') b.setAttribute('aria-label', `${name}, ${plural(n, 'photo')}`); return b;
    }));
    markPanel();
  }
  function choose(key, name) {
    if (run) return say('Stop the countdown first');
    const set = (k, v) => { settings.find(s => s.key === k).value = v; };
    if (key === 'type') { kind = KIND[name] || 'Fun'; PARTS.forEach(p => set(p, TYPES[name][p])); if (!captionTouched) { $('caption').value = TYPES[name].caption; drawCount(); } } // never replace a caption the person changed
    else set(key, name);
    showResult(); say(`${PANELS[key][0]}: ${name}`); render(); markPanel(); redevelop();
  }
  const showResult = () => { view = current.shots.length ? 'strip' : stream ? 'live' : 'sample'; };
  const drawCount = () => { const v = $('caption').value; $('count').textContent = `${90 - v.length} left`; $('clear').hidden = !v; document.querySelectorAll('[data-idea]').forEach(b => b.setAttribute('aria-pressed', b.textContent === v)); };
  const chip = (attr, name, on, cls, more = '') => `<button ${attr}="${name}" aria-pressed="${on}" class="chip ${cls}" ${more}>${name}</button>`;
  let kind = 'Fun';
  function drawCaption() {
    $('styles').innerHTML = Object.entries(LETTERING).map(([n, [w, f, px]]) => chip('data-style', n, n === lettering.style, 'h-[6rem] rounded-[1rem] bg-card dt:h-[5.4rem]', `style="font:${w} ${px / 21}rem ${f.replaceAll('"', "'")}"`)).join('');
    $('sizes').innerHTML = Object.keys(SIZES).map(n => chip('data-size', n, n === lettering.size, 'h-[4.4rem] flex-1 rounded-[0.8rem] dt:h-[3.8rem]')).join('');
    $('date').setAttribute('aria-pressed', lettering.date);
    $('kinds').innerHTML = Object.keys(IDEAS).map(n => chip('data-kind', n, n === kind, 'h-[4.4rem] rounded-full px-[1.2rem] dt:h-[3.4rem]')).join('');
    $('ideas').innerHTML = IDEAS[kind].map(t => `<button data-idea class="chip h-[4.4rem] rounded-full bg-card px-[1.6rem] dt:h-[3.8rem]">${esc(t)}</button>`).join('');
    drawCount();
  }
  const setCaption = t => { $('caption').value = t; $('caption').dispatchEvent(new Event('input')); };
  $('ideas').innerHTML = Object.values(TYPES).slice(1, 9).map(t => `<button data-idea class="h-[4.4rem] rounded-full bg-card px-[1.6rem] text-[1.4rem] text-[#c9c9c9] transition-colors hover:bg-[#2a2b2c] hover:text-white dt:h-[3.8rem]">${esc(t.caption)}</button>`).join('');

  function drawOptions() {
    const row = (label, hint, control, id) => `<div class="flex min-h-[6.4rem] items-center justify-between gap-[1.6rem] rounded-[1rem] bg-card px-[1.6rem] py-[1rem]"><label ${id ? `for="${id}"` : ''} class="min-w-0"><span class="block text-[1.5rem] font-medium dt:text-[max(1.4rem,12px)]">${label}</span><span class="block text-[1.3rem] leading-[1.8rem] text-[#9a9a9a] dt:text-[max(1.25rem,11px)]">${hint}</span></label>${control}</div>`;
    const select = (id, list, value) => `<span class="relative shrink-0"><select id="${id}" class="h-[4.4rem] max-w-[17rem] truncate rounded-[0.9rem] bg-[#2a2b2c] pl-[1.4rem] pr-[3.4rem] text-[1.6rem] font-medium dt:h-[3.8rem] dt:text-[max(1.35rem,12px)]">${list.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><svg class="pointer-events-none absolute right-[1.1rem] top-1/2 h-[1.4rem] w-[1.4rem] -translate-y-1/2 text-[#9a9a9a]"><use href="#i-down"/></svg></span>`;
    const toggle = (k, label) => `<button role="switch" data-switch="${k}" aria-label="${label}" aria-checked="${on[k]}" class="group relative h-[2.8rem] w-[4.8rem] shrink-0 rounded-full bg-[#3a3b3c] transition-colors after:absolute after:-inset-[0.8rem] aria-checked:bg-brand"><i class="absolute left-[0.3rem] top-[0.3rem] h-[2.2rem] w-[2.2rem] rounded-full bg-white transition-transform group-aria-checked:translate-x-[2rem]"></i></button>`;
    const button = (id, t) => `<button id="${id}" class="h-[4.4rem] shrink-0 rounded-[0.9rem] bg-[#2a2b2c] px-[1.6rem] font-medium transition-colors hover:bg-[#363738] dt:h-[3.8rem]">${t}</button>`;
    const same = k => settings.find(s => s.key === k).options.map(o => [o, o]);
    $('pane-options').innerHTML = row('Camera', cameras.length ? 'Which camera to use.' : 'Start the camera to see your options.', cameras.length ? select('camera', cameras.map((c, i) => [c.deviceId, c.label || `Camera ${i + 1}`]), stream?.getVideoTracks()[0].getSettings().deviceId) : '', cameras.length && 'camera')
      + row('Flash', 'Lights up the screen. Auto only flashes in the dark.', select('s-flash', same('flash'), get('flash')), 's-flash')
      + row('Sound', 'Beep counts down. Click only plays the shutter.', select('s-sound', same('sound'), get('sound')), 's-sound')
      + row('Auto enhance', 'Adds a little brightness and contrast.', toggle('enhance', 'Auto enhance')) + row('Tap picture to shoot', 'Tap anywhere on the camera picture.', toggle('tap', 'Tap picture to shoot'))
      + row('Add photos', 'Use pictures already on this device.', button('add-files', 'Choose')) + row('New session', 'Start a fresh strip and keep this one.', button('new-session', 'Start'));
  }

  /* ---------- Drawing the interface ---------- */
  function actions() {
    if (run) return { main: ['Stop', 'stop', cancel] };
    if (view === 'strip') return missing() ? { main: [`Take ${missing()} more`, 'cam', () => shoot()], second: ['Download', download] } : { main: ['Download', 'save', download], second: ['Start over', startOver] };
    if (typeof view === 'object') { const s = view; return { main: ['Retake', 'cam', () => shoot(1, s)], second: ['Delete', () => { dropShot(s); say('Photo deleted'); render(); refreshTiles(); }] }; }
    if (!stream) return { main: ['Start camera', 'cam', async () => { if (!wide.matches) closePanel(); view = 'live'; await startCamera(); }], second: ['Add photos', () => $('file').click()] };
    return { main: [missing() ? `Take ${plural(missing(), 'photo')}` : 'Take another', 'cam', () => shoot()], timer: true };
  }
  function render() {
    const shots = current.shots, live = view === 'live', single = typeof view === 'object', a = actions();
    $('tabs').innerHTML = sessions.map(s => `<div class="flex h-[4.4rem] shrink-0 items-center rounded-[0.9rem] bg-btn transition-colors dt:h-[3.93rem] ${s === current ? 'text-[#e9e9e9]' : 'text-mute hover:text-[#c5c5c5]'}"><button data-tab="${s.id}" ${s === current ? 'aria-current="true"' : ''} class="flex h-full items-center gap-[1rem] rounded-[0.9rem] pl-[1rem] font-medium ${s === current && sessions.length > 1 ? 'pr-[0.3rem]' : 'pr-[1.5rem]'}"><svg class="h-[1.8rem] w-[1.8rem] text-[#8d8d8d]"><use href="#i-gem"/></svg>${esc(s.name)}</button>${s === current && sessions.length > 1 ? `<button data-close="${s.id}" class="grid h-full w-[3.2rem] place-items-center text-[#8d8d8d] hover:text-white" aria-label="Close ${esc(s.name)}">${icon('x', 'h-[1.5rem] w-[1.5rem]')}</button>` : ''}</div>`).join('');
    $('tabbar').classList.toggle('max-dt:hidden', sessions.length < 2);

    const step = !missing() ? 3 : stream || shots.length ? 2 : 1;
    $('steps').innerHTML = ['Look', 'Photos', 'Download'].map((t, i) => `<li ${i + 1 === step ? 'aria-current="step"' : ''} class="flex items-center gap-[0.6rem] ${i + 1 === step ? 'text-white' : 'text-[#858585]'} ${i + 1 === step ? '' : 'max-dt:[&>b]:hidden'}"><span class="grid h-[2.2rem] w-[2.2rem] place-items-center rounded-full text-[1.2rem] font-semibold ${i + 1 === step ? 'bg-white text-black' : i + 1 < step ? 'bg-[#23442f] text-[#7fe39b]' : 'bg-[#242526]'}">${i + 1 < step ? '✓' : i + 1}</span><b class="font-medium max-[519px]:sr-only">${t}</b></li>`).join('');

    video.hidden = !(live && stream); $('guide').hidden = !(live && !stream); $('grid').hidden = !(on.grid && live && stream); $('fill').hidden = !(on.fill && live && stream);
    liveFx();
    if (live) $('photo').hidden = true;
    else if (single) { $('photo').src = view.img.src; $('photo').alt = `Photo ${shots.indexOf(view) + 1}`; $('photo').hidden = false; }
    else showStrip();
    drawPip(live && !!stream);

    $('main-t').textContent = a.main[0]; $('main-i').setAttribute('href', `#i-${a.main[1]}`); $('main').onclick = e => { e.stopPropagation(); a.main[2](); };
    $('second').hidden = !a.second; if (a.second) { $('second').textContent = a.second[0]; $('second').onclick = a.second[1]; }
    $('timer-box').hidden = !a.timer;
    const tools = run ? [] : live && stream ? [['mirror', 'orbit', 'Mirror'], ['grid', 'grid', 'Grid'], ['fill', 'bulb', 'Light'], ...(cameras.length > 1 ? [['flip', 'flip', 'Flip']] : [])] : view === 'strip' || single ? [['camera', 'cam', 'Camera'], single ? ['star', 'star', 'Favourite'] : ['each', 'bag', 'Save each']] : [];
    $('rail').innerHTML = tools.map(([k, i, t]) => `<button data-tool="${k}" ${k in on || k === 'star' ? `aria-pressed="${k === 'star' ? view.star : on[k]}"` : ''} class="flex h-[5.4rem] w-[6.2rem] flex-col items-center justify-center gap-[0.4rem] rounded-[0.9rem] bg-black/60 text-[1.1rem] font-medium text-[#dcdcdc] transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-black dt:text-[max(1.1rem,10.5px)]">${icon(i)}${t}</button>`).join('');

    const used = new Set(shots.slice(-need())), slot = 'grid aspect-square h-full shrink-0 place-items-center overflow-hidden rounded-[0.7rem] border-2';
    $('progress').textContent = `${Math.min(shots.length, need())} of ${need()}`;
    $('track').innerHTML = shots.map((s, i) => `<button data-shot="${i}" class="relative ${slot} ${s === view ? 'border-white' : 'border-transparent'} ${used.has(s) ? '' : 'opacity-40'}" aria-label="Photo ${i + 1}${s.star ? ', favourite' : ''}${used.has(s) ? '' : ', not in this layout'}"><img src="${s.img.src}" alt="" class="absolute inset-0 h-full w-full object-cover">${s.star ? '<svg class="absolute right-[0.3rem] top-[0.3rem] h-[1.6rem] w-[1.6rem] fill-[#f2bf66] text-[#f2bf66]"><use href="#i-star"/></svg>' : ''}</button>`).join('')
      + Array.from({ length: missing() }, (_, i) => `<span class="${slot} border-dashed border-[#37383a] text-[1.6rem] font-medium text-[#77787a]" aria-hidden="true">${shots.length + i + 1}</span>`).join('')
      + (shots.length ? `<button data-strip class="sticky right-0 ml-auto h-full shrink-0 rounded-[0.7rem] border-2 px-[1.4rem] font-medium max-dt:w-[6rem] max-dt:px-0 max-dt:text-[1.3rem] max-dt:leading-[1.6rem] ${view === 'strip' ? 'border-white bg-[#2a2b2c]' : 'border-transparent bg-[#222324] text-[#c9c9c9] hover:text-white'}">View strip</button>` : '');
    $('export').className = `h-[4.4rem] shrink-0 rounded-[0.9rem] px-[1.6rem] font-display font-medium transition-colors dt:h-[3.93rem] ${missing() ? 'bg-btn text-[#a5a5a5] hover:text-white' : 'bg-brand text-white hover:bg-[#5e5cff]'}`; // stands out once the strip is complete
    applyLook();
  }
  let pipJob = 0;
  function drawPip(show) {
    const job = ++pipJob; if (!show) { $('pip').hidden = true; return; }
    const box = $('stage'), c = compose(picks(), current.shots.slice(-need()).map(s => s.img), captionText(), .3, box.clientWidth / box.clientHeight);
    if (job !== pipJob) return;
    const flat = c.width > c.height * 1.2; // wide layouts are sized by width so they do not cover the camera
    $('pip').style.cssText = flat ? 'height:auto;width:34%' : ''; $('pip-img').style.cssText = flat ? 'width:100%;height:auto' : '';
    $('pip-img').src = c.toDataURL('image/jpeg', .85); $('pip').hidden = false;
  }

  /* ---------- Events ---------- */
  const tap = (id, fn) => $(id).addEventListener('click', fn);
  const toggle = k => { on[k] = !on[k]; render(); if (k === 'enhance') redevelop(); };
  async function download() { if (run || empty()) return; save(await drawStrip(), `${slug()}.png`); say('Strip saved to your downloads'); }
  function startOver() { if (!confirm(`Delete ${plural(current.shots.length, 'photo')} and start over?`)) return; current.shots.forEach(s => URL.revokeObjectURL(s.img.src)); current.shots = []; view = 'live'; say(stream ? 'Ready when you are' : 'Start the camera to take new photos'); render(); refreshTiles(); }
  tap('export', download);
  tap('share', async () => {
    if (run || empty()) return;
    const blob = await drawStrip(), file = new File([blob], `${slug()}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: current.name }); say('Shared'); }
      else { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); say('Copied. Paste it anywhere.'); }
    } catch (e) { if (e.name !== 'AbortError') say('Sharing is not available here. Use Download instead.'); }
  });
  async function saveEach() { const stars = current.shots.filter(s => s.star), list = stars.length ? stars : current.shots; for (const s of list) { save(s.blob, `${slug()}-${current.shots.indexOf(s) + 1}.jpg`); await wait(250); } say(`${plural(list.length, stars.length ? 'favourite' : 'photo')} saved`); }

  $('menu').addEventListener('click', e => { const k = e.target.closest('[data-panel]')?.dataset.panel; if (!k) return; if (run) return say('Stop the countdown first'); if (k === panel && !wide.matches) return closePanel(); openPanel(k); if (k === 'caption' && wide.matches) $('caption').focus(); }); // on phones the keyboard would cover the ideas
  tap('panel-x', closePanel);
  $('pane-tiles').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) choose(panel, b.dataset.pick); });
  $('caption').addEventListener('input', () => { captionTouched = true; drawCount(); if (!run) { showResult(); render(); } });
  $('ideas').addEventListener('click', e => { const b = e.target.closest('[data-idea]'); if (b) setCaption(b.textContent); });
  $('kinds').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; drawCaption(); $('kinds').querySelector('[aria-pressed=true]').focus(); } });
  const letter = (key, value) => { if (run) return say('Stop the countdown first'); lettering[key] = value; drawCaption(); showResult(); render(); };
  $('styles').addEventListener('click', e => { const b = e.target.closest('[data-style]'); if (b) { letter('style', b.dataset.style); $('styles').querySelector('[aria-pressed=true]').focus(); } });
  $('sizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b) { letter('size', b.dataset.size); $('sizes').querySelector('[aria-pressed=true]').focus(); } });
  tap('date', () => letter('date', !lettering.date));
  tap('clear', () => { setCaption(''); $('caption').focus(); });
  tap('surprise', () => { const all = Object.values(IDEAS).flat().filter(t => t !== $('caption').value), t = all[Math.floor(Math.random() * all.length)]; kind = Object.keys(IDEAS).find(k => IDEAS[k].includes(t)); $('caption').value = t; drawCaption(); setCaption(t); });
  $('pane-options').addEventListener('change', e => { const id = e.target.id; if (id === 'camera') { cancel(); startCamera(e.target.value); } else if (id.startsWith('s-')) settings.find(s => s.key === id.slice(2)).value = e.target.value; });
  $('pane-options').addEventListener('click', e => { const s = e.target.closest('[data-switch]'); if (s) { toggle(s.dataset.switch); s.setAttribute('aria-checked', on[s.dataset.switch]); } if (e.target.id === 'add-files') $('file').click(); if (e.target.id === 'new-session') create(); });

  $('rail').addEventListener('click', e => {
    const k = e.target.closest('[data-tool]')?.dataset.tool; if (!k) return; e.stopPropagation();
    if (k in on) toggle(k);
    else if (k === 'flip') { facing = facing === 'user' ? 'environment' : 'user'; startCamera(); }
    else if (k === 'camera') { view = 'live'; say(stream ? 'Ready when you are' : 'Start the camera to take photos'); render(); }
    else if (k === 'star') { view.star = !view.star; say(view.star ? 'Added to favourites' : 'Removed from favourites'); render(); }
    else if (k === 'each') saveEach();
  });
  $('stage').addEventListener('click', e => { if (on.tap && view === 'live' && stream && !e.target.closest('button,label')) shoot(); });
  const viewStrip = () => { if (run || empty()) return; view = 'strip'; render(); };
  tap('pip', e => { e.stopPropagation(); viewStrip(); });
  $('track').addEventListener('click', e => { if (run) return; const b = e.target.closest('[data-shot]'); if (b) { view = current.shots[b.dataset.shot]; render(); } else if (e.target.closest('[data-strip]')) viewStrip(); });

  function open(s) { if (run) return say('Stop the countdown first'); current = s; view = s.shots.length ? 'strip' : 'live'; say(`${s.name}: ${plural(s.shots.length, 'photo')}`); render(); redevelop(); refreshTiles(); }
  const create = () => { if (run) return say('Stop the countdown first'); const s = { id: nextId, name: `Session ${nextId++}`, shots: [] }; sessions.push(s); closePanel(); open(s); };
  tap('add-tab', create);
  $('tabs').addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'), x = e.target.closest('[data-close]');
    if (t) open(sessions.find(s => s.id === +t.dataset.tab));
    if (x && !run) { if (current.shots.length && !confirm(`Close ${current.name} and delete its photos?`)) return; const i = sessions.indexOf(current); current.shots.forEach(s => URL.revokeObjectURL(s.img.src)); sessions.splice(i, 1); open(sessions[Math.min(i, sessions.length - 1)]); }
  });
  $('file').addEventListener('change', async e => {
    let bad = 0; const target = current, files = [...e.target.files]; e.target.value = '';
    for (const f of files) try { await addShot(f, target); } catch { bad++; }
    if (target === current && target.shots.length) { closePanel(); view = 'strip'; }
    say(bad ? `${plural(bad, 'file')} could not be opened as a photo` : `${plural(files.length, 'photo')} added`); render(); refreshTiles();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') return run ? cancel() : closePanel();
    if (e.target.closest('button,select,textarea,input') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) $('main').click(); }
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && !run && current.shots.length) { const seq = [...current.shots, 'strip'], i = seq.indexOf(view); view = seq[Math.max(0, Math.min(seq.length - 1, i < 0 ? 0 : i + d))]; render(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  addEventListener('beforeunload', e => { if (sessions.some(s => s.shots.length)) e.preventDefault(); });
  wide.addEventListener('change', () => { if (wide.matches && !panel) openPanel('type'); });
  let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => drawPip(view === 'live' && !!stream), 150); }).observe($('stage'));

  $('panel').hidden = true; drawCount(); say('Pick a look, then start the camera', true); render(); if (wide.matches) openPanel('type');
  const asked = location.hash.slice(1); // studio.html#Wedding opens with that template chosen
  if (Object.hasOwn(TYPES, asked)) { choose('type', asked); say(`${asked} is ready. Start the camera`, true); }
})();
