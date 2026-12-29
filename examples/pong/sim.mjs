// Headless check: runs the pong wasm with a simple bot and writes PNG frames.
import fs from "node:fs";
import zlib from "node:zlib";
const file = process.argv[2] || "pong.wasm";
const { instance } = await WebAssembly.instantiate(fs.readFileSync(file), {});
const e = instance.exports; if (e.__wasm_call_ctors) e.__wasm_call_ctors();
const sb = e.game_state_bytes(), fbn = e.game_fb_bytes(), W = e.game_width(), H = e.game_height();
const sp = e.blood_alloc(sb, 4) >>> 0, fp = e.blood_alloc(fbn, 4) >>> 0;
e.game_init(sp, sb);
const get = (n) => e.game_get(sp, sb, n) >>> 0;
const geti = (n) => get(n) | 0;
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function png(path, scale = 3) {
  e.game_draw(sp, sb, fp, fbn);
  const src = new Uint8Array(e.memory.buffer, fp, fbn);
  const w = W * scale, h = H * scale;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; for (let x = 0; x < w; x++) { const si = ((Math.floor(y / scale) * W) + Math.floor(x / scale)) * 4; const di = y * (w * 4 + 1) + 1 + x * 4; raw[di] = src[si]; raw[di+1] = src[si+1]; raw[di+2] = src[si+2]; raw[di+3] = 255; } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  fs.writeFileSync(new URL(path, import.meta.url), Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
const snap = () => ({ frame: get(1), scene: get(2), ly: geti(4), ry: geti(5), bx: geti(6), by: geti(7), vx: geti(8), vy: geti(9), sl: get(10), sr: get(11) });
console.log("size", { sb, fbn, W, H }, snap());
png("title.png");
const events = {};
let shots = 0;
for (let i = 0; i < 20000; i++) {
  const s = snap();
  let input = 0;
  if (s.scene === 0 || s.scene === 3) input = (i % 40 === 0) ? 16 : 0;
  else {
    // bot: follow the ball with the left paddle
    const center = s.ly + 9 + (process.argv[3] ? Number(process.argv[3]) : 0);
    if (s.by + 1 < center - 1) input |= 4; else if (s.by + 1 > center + 1) input |= 8;
  }
  const ev = e.game_tick(sp, sb, input) >>> 0;
  for (const b of [1, 2, 4, 8]) if (ev & b) events[b] = (events[b] || 0) + 1;
  if (i === 200) png("serve.png");
  if (snap().scene === 2 && shots < 1 && i > 300) { png("play.png"); shots++; }
  if (snap().scene === 3) { console.log("game over at", i, snap()); png("over.png"); break; }
}
console.log({ events }, snap());
