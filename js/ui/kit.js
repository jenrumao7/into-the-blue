// Torch, sound, weather and current.
// ---------- kit
let torch = false;
const light = v => {
  torch = v;
  $('torch').setAttribute('aria-pressed', v);
};
$('torch').onclick = () => light(!torch);
// the switches: change the water, the sky and the hour
const tray = v => {
  $('tray').classList.toggle('open', v);
  $('swaps').inert = !v;
  $('mix').setAttribute('aria-expanded', v);
};
tray(false);
$('mix').onclick = () => tray($('mix').getAttribute('aria-expanded') != 'true');
for (const b of document.querySelectorAll('[data-on]'))
  b.onclick = () => {
    const k = b.dataset.on;
    on[k] = on[k] ? 0 : 1;
    b.setAttribute('aria-pressed', !!on[k]);
    if (on[k]) {
      say(k, { now: 1 });
      if (k == 'night' || k == 'glow') light(true);
    } else if (k == 'night' && !sub) light(false);
  };

$('flow').onclick = () => {
  fi = (fi + 1) % FLOWS.length;
  const [n, t] = FLOWS[fi];
  tide = Math.max(t, 0);
  pull = 1;
  nature = turn * 170;
  $('flowName').textContent = n;
  $('flow').setAttribute('aria-label', 'Current: ' + n);
  $('flow').classList.toggle('lit', fi > 0);
  const k = ['tides', 'still', 'drift', 'strong', 'surge', 'down'][fi];
  told[k] = 1;
  if (WARN[k]) {
    away();
    if (!stop) warn(k, ...WARN[k]);
  } else slip(TALES[k], 1);
};
