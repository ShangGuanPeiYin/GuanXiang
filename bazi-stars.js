/* 八字柱神煞。起例始终取本命四柱，列只提供待核的地支。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BaziStars = factory();
})(globalThis, function () {
  'use strict';
  const stems = '甲乙丙丁戊己庚辛壬癸';
  const branches = '子丑寅卯辰巳午未申酉戌亥';
  const noble = ['丑未','子申','酉亥','酉亥','丑未','子申','丑未','寅午','卯巳','卯巳'];
  const groups = [
    {members:'申子辰', horse:'寅', general:'子', canopy:'辰'},
    {members:'寅午戌', horse:'申', general:'午', canopy:'戌'},
    {members:'巳酉丑', horse:'亥', general:'酉', canopy:'丑'},
    {members:'亥卯未', horse:'巳', general:'卯', canopy:'未'}
  ];
  const rules = [
    {id:'horse',name:'驿马',source:'《渊海子平》卷一〈论驿马〉'},
    {id:'general',name:'将星',source:'《三命通会》〈论将星华盖〉'},
    {id:'canopy',name:'华盖',source:'《三命通会》〈论将星华盖〉及《渊海子平》卷一〈论华盖〉'}
  ];
  const nobleRule = {id:'noble',name:'天乙贵人',source:'《三命通会》卷三〈论天乙贵人〉，日干起例、阴阳贵合列'};
  function validPillar(pillar) {
    if (typeof pillar !== 'string' || pillar.length !== 2) return false;
    const gan = stems.indexOf(pillar[0]), zhi = branches.indexOf(pillar[1]);
    return gan >= 0 && zhi >= 0 && gan % 2 === zhi % 2;
  }
  function evaluate({pillars, columns}) {
    if (!Array.isArray(pillars) || pillars.length !== 4 || !Array.from(pillars).every(validPillar)) {
      throw Error('八字柱神煞需要有效的本命年、月、日、时四柱。');
    }
    if (!Array.isArray(columns) || !Array.from(columns).every(p => p === null || validPillar(p))) {
      throw Error('每一列须是有效干支，空运位使用 null。');
    }
    const dayStem = pillars[2][0];
    const roots = [['年支',pillars[0][1]],['日支',pillars[2][1]]].map(([label,input]) => ({
      label,input,group:groups.find(g => g.members.includes(input))
    }));
    return columns.map(pillar => {
      if (pillar === null) return [];
      const target = pillar[1], hits = [];
      if (noble[stems.indexOf(dayStem)].includes(target)) {
        hits.push({...nobleRule,sources:[{label:'日干',input:dayStem,target}]});
      }
      for (const rule of rules) {
        const sources = roots.filter(r => r.group[rule.id] === target).map(r => ({label:r.label,input:r.input,target}));
        if (sources.length) hits.push({...rule,sources});
      }
      return hits;
    });
  }
  return Object.freeze({evaluate});
});
