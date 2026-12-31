// 先天八卦，南上北下。卦码从最低位起，自内向外画三爻。
(() => {
  const sectors = [['乾',7],['巽',6],['坎',2],['艮',4],['坤',0],['震',1],['离',5],['兑',3]];
  const gold = '#eccb8d', ivory = '#fff3d6', amber = '#ffb96c';
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');

  function bar(y, yang, width, height) {
    const rect = (x,w) => `<rect x="${x}" y="${y - height/2}" width="${w}" height="${height}" rx="${height/10}"/>`;
    return yang ? rect(-width/2,width) : rect(-width/2,width*.42) + rect(width*.08,width*.42);
  }

  const rings = [
    [173, .85, .56], [168, 1.2, .96], [151, .9, .83],
    [88, .9, .75], [83, 1.25, .94]
  ].map(([r,weight,alpha]) => `<circle r="${r}" fill="none" stroke="${gold}" stroke-width="${weight}" opacity="${alpha}"/>`).join('');

  const ticks = repeat(144, i => {
    const major = i % 6 === 0;
    const length = major ? 13 : i % 3 === 0 ? 9 : 5.5;
    return `<path transform="rotate(${i*2.5})" d="M0-168v${length}" stroke-width="${major?1.65:1}" opacity="${major?1:.7}"/>`;
  });

  const compass = sectors.map(([name, mask],i) => {
    const a = i*45;
    const symbol = repeat(3, j => bar(-123-j*8.4, mask & (1<<j), 36, 5));
    const needle = i%2===0 ?
      '<path d="M0-179l4.6 10L0-155l-4.6-14Z"/><circle cy="-168" r="1.8" fill="#17463d"/>' :
      '<circle cy="-168" r="3.2"/>';
    return `<g transform="rotate(${a})">
      ${needle}
      <g fill="${ivory}">${symbol}</g>
      <g transform="translate(0 -104) rotate(${-a})">
        <text text-anchor="middle" dy=".36em" style="font:600 20px var(--serif,serif)">${name}</text>
      </g>
      <g transform="rotate(22.5)">
        <path d="M0-88v-27m0-18v-18" stroke="${gold}" opacity=".57" stroke-width=".85"/>
        <path d="M0-132Q1-125 5-124Q1-123 0-116Q-1-123-5-124Q-1-125 0-132Z"/>
        <circle cy="-88" r="2.2"/>
      </g>
    </g>`;
  }).join('');

  const plate = `<circle r="168" fill="#0e3933" opacity=".44"/>
    <circle r="83" fill="#25554b" opacity=".44"/>
    ${rings}<g stroke="${gold}">${ticks}</g><g fill="${gold}">${compass}</g>`;

  window.drawDial = function(lines = []) {
    const states = {6:'老阴动',7:'少阳',8:'少阴',9:'老阳动'};
    const description = Array.from({length:6}, (_,i) => states[lines[i]] || '未录').join('、');
    const center = repeat(6, i => {
      const n = Number(lines[i]);
      const y = (2.5 - i)*16;
      if (!states[n]) return `<path d="M-46 ${y}h92" stroke="${gold}" stroke-width="2.3" stroke-dasharray="5 4" opacity=".5"/>`;
      const mark = n===9 ? '<circle cx="58" r="4.4"/>' : n===6 ? '<path d="M54-4l8 8m0-8-8 8"/>' : '';
      return `<g transform="translate(0 ${y})" fill="${mark?amber:ivory}">
        ${bar(0, n%2, 92, 10)}
        <g stroke="${amber}" stroke-width="2.5" stroke-linecap="round" fill="none">${mark}</g>
      </g>`;
    });
    return `<svg class="gua-disc" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="先天八卦，乾南坤北。自初爻至上爻：${description}" viewBox="-180 -180 360 360">${plate}${center}</svg>`;
  };
})();
