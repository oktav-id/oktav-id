// ponytail: skrip sekali-pakai untuk validasi kontras Task 1.2, tanpa dependency baru.
function lin(c) {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function lum(hex) {
  hex = hex.replace("#", "");
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a, b) {
  const L1 = lum(a), L2 = lum(b);
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}

const light = {
  "bg-page": "#FEFEFE", "bg-card": "#FBF9F5", "bg-sky": "#BFE0FB",
  "bg-cream": "#FEF3DE", "bg-tech": "#E4F0FB", "bg-banner": "#41417C",
  text: "#1B1B1F", muted: "#565F6C",
  "red-text": "#C53030", "green-text": "#2F7A34", "yellow-banner": "#FFD84D",
};
const dark = {
  "bg-page": "#0B0D17", "bg-card": "#141828", "bg-sky": "#1E2A47",
  "bg-cream": "#241F30", "bg-tech": "#161C2E", "bg-banner": "#2E2456",
  text: "#F2F3F7", muted: "#9AA1B2",
  "red-text": "#FF6B6B", "green-text": "#5DBE3F", "yellow-banner": "#FFD84D",
};

let failed = 0;
function report(label, ratio) {
  const ok = ratio >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label.padEnd(30)} ${ratio.toFixed(2)}:1`);
}

for (const [theme, t] of [["light", light], ["dark", dark]]) {
  console.log(`\n--- ${theme} ---`);
  // text & muted: dipakai di semua kartu, termasuk yang bertinta
  for (const bg of ["bg-page", "bg-card", "bg-sky", "bg-cream", "bg-tech"]) {
    report(`text on ${bg}`, contrast(t.text, t[bg]));
    report(`muted on ${bg}`, contrast(t.muted, t[bg]));
  }
  // red-text/green-text: aturan baru, hanya dipakai di atas bg-page/bg-card
  report("red-text on bg-page", contrast(t["red-text"], t["bg-page"]));
  report("red-text on bg-card", contrast(t["red-text"], t["bg-card"]));
  report("green-text on bg-page", contrast(t["green-text"], t["bg-page"]));
  report("green-text on bg-card", contrast(t["green-text"], t["bg-card"]));
  // yellow-banner: satu-satunya teks yang sah di atas banner
  report("yellow-banner on bg-banner", contrast(t["yellow-banner"], t["bg-banner"]));
}

console.log(`\n${failed === 0 ? "Semua pasangan lolos AA (>=4.5:1)" : `${failed} pasangan GAGAL`}`);
process.exit(failed === 0 ? 0 : 1);
