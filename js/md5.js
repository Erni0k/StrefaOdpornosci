/* MD5 – własna, mała implementacja (RFC 1321) do pokazów łamania hashy.
   MD5 jest PRZESTARZAŁY i nie nadaje się do przechowywania haseł – właśnie to pokazujemy. */
(function (root) {
  'use strict';
  const K = new Int32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const G = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    G[i] = i < 16 ? i : i < 32 ? (5 * i + 1) & 15 : i < 48 ? (3 * i + 5) & 15 : (7 * i) & 15;
  }
  const SH = new Uint8Array(64);
  for (let i = 0; i < 64; i++) SH[i] = S[(i >> 4) * 4 + (i & 3)];

  function compress(words, off, st) {
    let A = st[0], B = st[1], C = st[2], D = st[3];
    for (let i = 0; i < 64; i++) {
      let F;
      if (i < 16) F = (B & C) | (~B & D);
      else if (i < 32) F = (D & B) | (~D & C);
      else if (i < 48) F = B ^ C ^ D;
      else F = C ^ (B | ~D);
      F = (F + A + K[i] + words[off + G[i]]) | 0;
      A = D; D = C; C = B;
      const s = SH[i];
      B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
    }
    st[0] = (st[0] + A) | 0; st[1] = (st[1] + B) | 0;
    st[2] = (st[2] + C) | 0; st[3] = (st[3] + D) | 0;
  }

  function md5Bytes(bytes, len) {
    if (len === undefined) len = bytes.length;
    const nBlocks = ((len + 8) >>> 6) + 1;
    const words = new Int32Array(nBlocks * 16);
    for (let i = 0; i < len; i++) words[i >> 2] |= bytes[i] << ((i & 3) * 8);
    words[len >> 2] |= 0x80 << ((len & 3) * 8);
    words[nBlocks * 16 - 2] = len * 8;
    const st = new Int32Array([0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476]);
    for (let b = 0; b < nBlocks; b++) compress(words, b * 16, st);
    return st;
  }

  // Szybka wersja dla krótkich ciągów (< 56 bajtów) – używana przy brute-force.
  const SW = new Int32Array(16);
  const SST = new Int32Array(4);
  function md5Short(bytes, len) {
    SW.fill(0);
    for (let i = 0; i < len; i++) SW[i >> 2] |= bytes[i] << ((i & 3) * 8);
    SW[len >> 2] |= 0x80 << ((len & 3) * 8);
    SW[14] = len * 8;
    SST[0] = 0x67452301; SST[1] = 0xefcdab89 | 0; SST[2] = 0x98badcfe | 0; SST[3] = 0x10325476;
    compress(SW, 0, SST);
    return SST;
  }

  function toHex(st) {
    let s = '';
    for (let w = 0; w < 4; w++) {
      for (let i = 0; i < 4; i++) {
        const b = (st[w] >>> (i * 8)) & 255;
        s += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return s;
  }

  function fromHex(hex) {
    const st = new Int32Array(4);
    for (let w = 0; w < 4; w++) {
      let v = 0;
      for (let i = 3; i >= 0; i--) v = (v << 8) | parseInt(hex.substr(w * 8 + i * 2, 2), 16);
      st[w] = v;
    }
    return st;
  }

  const enc = new TextEncoder();
  root.MD5 = {
    hex: (str) => toHex(md5Bytes(enc.encode(str))),
    short: md5Short,
    bytes: md5Bytes,
    toHex,
    fromHex,
  };
})(typeof window !== 'undefined' ? window : globalThis);
