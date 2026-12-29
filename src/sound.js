const music = new Audio();
music.loop = true;
music.preload = 'auto';
music.volume = 0.29;
let ctx,
  buffer,
  cfg,
  started = false;
// Keep the short loop in one local media URL. This also supports browsers that
// make a separate range request when looping or seeking without a connection.
const track = 'audio/lumaria.mp3';
fetch(track)
  .then((res) => {
    if (!res.ok) throw new Error('Audio pendiente');
    return res.arrayBuffer();
  })
  .then((bytes) => URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' })))
  .catch(() => track)
  .then((src) => {
    music.src = src;
    if (started && cfg.music && !document.hidden) music.play().catch(() => {});
  });
const raw = fetch('audio/fx.mp3')
  .then((r) => r.arrayBuffer())
  .catch(() => null);
export function audioStart(options) {
  cfg = options;
  if (!started) {
    started = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      raw
        .then((bytes) => bytes && ctx.decodeAudioData(bytes))
        .then((buf) => (buffer = buf))
        .catch(() => {});
    } catch {}
  }
  ctx?.resume?.().catch(() => {});
  if (cfg.music && music.src && !document.hidden) music.play().catch(() => {});
  else music.pause();
}
export function effect(id, rate = 1) {
  if (!ctx || !buffer || !cfg.fx) return;
  const [at, len, volume, tone] = [
    [0, 0.19, 0.24, 1.42],
    [1.95, 1.36, 0.38, 1.13],
    [0, 0.29, 0.15, 0.51],
    [5.97, 1.05, 0.3, 1],
    [0.858, 0.27, 0.3, 0.65],
    [9.89, 1.83, 0.4, 1.1],
    [11.946, 4.034, 0.51, 1],
  ][id];
  let src = ctx.createBufferSource(),
    amp = ctx.createGain();
  src.buffer = buffer;
  src.connect(amp);
  amp.connect(ctx.destination);
  src.playbackRate.value = rate * tone;
  amp.gain.value = volume;
  src.start(0, at, len);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else if (started) audioStart(cfg);
});
