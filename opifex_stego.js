#!/usr/bin/env node
const fs = require("fs");
const zlib = require("zlib");
const crypto = require("crypto");

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function xorKeystream(buf, pass) {
  if (!pass) return buf;
  const out = Buffer.alloc(buf.length);
  let block = crypto.createHash("sha256").update(pass).digest();
  for (let i = 0; i < buf.length; i++) {
    if (i > 0 && i % 32 === 0) block = crypto.createHash("sha256").update(block).digest();
    out[i] = buf[i] ^ block[i % 32];
  }
  return out;
}

function parsePng(buf) {
  let off = 8;
  let ihdr = null;
  const idats = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") ihdr = data;
    else if (type === "IDAT") idats.push(data);
    off += 12 + len;
  }
  return { ihdr, raw: zlib.inflateSync(Buffer.concat(idats)) };
}

function hide(inPng, outPng, message, pass) {
  const { ihdr, raw } = parsePng(fs.readFileSync(inPng));
  const payload = xorKeystream(Buffer.from(message, "utf8"), pass);
  const header = Buffer.alloc(8);
  header.write("OPXS", 0, "ascii");
  header.writeUInt32BE(payload.length, 4);
  const full = Buffer.concat([header, payload]);

  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const stride = raw.length / height;
  const dataBytes = [];
  for (let y = 0; y < height; y++) {
    for (let x = 1; x < stride; x++) dataBytes.push(y * stride + x);
  }
  if (full.length * 8 > dataBytes.length) throw new Error("Görsel bu mesaj için çok küçük!");

  let bitIdx = 0;
  for (let i = 0; i < full.length; i++) {
    for (let b = 7; b >= 0; b--) {
      const bit = (full[i] >> b) & 1;
      const pos = dataBytes[bitIdx++];
      raw[pos] = (raw[pos] & 0xfe) | bit;
    }
  }
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", zlib.deflateSync(raw)),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
  fs.writeFileSync(outPng, png);
}

function reveal(inPng, pass) {
  const { ihdr, raw } = parsePng(fs.readFileSync(inPng));
  const height = ihdr.readUInt32BE(4);
  const stride = raw.length / height;
  const bits = [];
  for (let y = 0; y < height; y++) {
    for (let x = 1; x < stride; x++) bits.push(raw[y * stride + x] & 1);
  }
  const readBytes = (startBit, count) => {
    const out = Buffer.alloc(count);
    for (let i = 0; i < count; i++) {
      let v = 0;
      for (let b = 0; b < 8; b++) v = (v << 1) | bits[startBit + i * 8 + b];
      out[i] = v;
    }
    return out;
  };
  const hdr = readBytes(0, 8);
  if (hdr.subarray(0, 4).toString("ascii") !== "OPXS") throw new Error("Bu görselde OPİFEX gizli verisi bulunamadı.");
  const len = hdr.readUInt32BE(4);
  const enc = readBytes(64, len);
  return xorKeystream(enc, pass).toString("utf8");
}

function main() {
  const [cmd, a, b, c, d] = process.argv.slice(2);
  if (cmd === "hide" && a && b && c) {
    hide(a, b, c, d || "");
    console.log(`\x1b[92m  [✓] Gizli mesaj gömüldü: ${b}\x1b[0m`);
  } else if (cmd === "reveal" && a) {
    console.log(reveal(a, b || ""));
  } else {
    console.log("\x1b[95m  OPİFEX STEGO\x1b[0m — Kullanım:\n    hide <girdi.png> <cikti.png> <mesaj> [parola]\n    reveal <gizli.png> [parola]");
  }
}
main();
