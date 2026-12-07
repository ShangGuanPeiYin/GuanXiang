/*! qilaidev/metaphysics-engine 0536f4e | MIT | see metaphysics-LICENSE */
var MetaphysicsCharts = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // entry.js
  var entry_exports = {};
  __export(entry_exports, {
    buildBazhaiChart: () => buildBazhaiChart,
    buildNameGrids: () => buildNameGrids,
    buildNineStarChart: () => buildNineStarChart,
    castLiurenChart: () => castLiurenChart,
    castQimenChart: () => castQimenChart,
    resolveLiChunYear: () => resolveLiChunYear,
    resolveYearNineStar: () => resolveYearNineStar
  });

  // calendar-shim.js
  var Solar = typeof module === "object" && module.exports ? __require("./lunar.js").Solar : globalThis.Solar;

  // backend/constants/ganzhi.js
  var STEMS = ["\u7532", "\u4E59", "\u4E19", "\u4E01", "\u620A", "\u5DF1", "\u5E9A", "\u8F9B", "\u58EC", "\u7678"];
  var BRANCHES = ["\u5B50", "\u4E11", "\u5BC5", "\u536F", "\u8FB0", "\u5DF3", "\u5348", "\u672A", "\u7533", "\u9149", "\u620C", "\u4EA5"];
  var NAYIN_GROUPS = [
    [["\u7532\u5B50", "\u4E59\u4E11"], "\u6D77\u4E2D\u91D1", "Metal"],
    [["\u4E19\u5BC5", "\u4E01\u536F"], "\u7089\u4E2D\u706B", "Fire"],
    [["\u620A\u8FB0", "\u5DF1\u5DF3"], "\u5927\u6797\u6728", "Wood"],
    [["\u5E9A\u5348", "\u8F9B\u672A"], "\u8DEF\u65C1\u571F", "Earth"],
    [["\u58EC\u7533", "\u7678\u9149"], "\u5251\u950B\u91D1", "Metal"],
    [["\u7532\u620C", "\u4E59\u4EA5"], "\u5C71\u5934\u706B", "Fire"],
    [["\u4E19\u5B50", "\u4E01\u4E11"], "\u6DA7\u4E0B\u6C34", "Water"],
    [["\u620A\u5BC5", "\u5DF1\u536F"], "\u57CE\u5934\u571F", "Earth"],
    [["\u5E9A\u8FB0", "\u8F9B\u5DF3"], "\u767D\u8721\u91D1", "Metal"],
    [["\u58EC\u5348", "\u7678\u672A"], "\u6768\u67F3\u6728", "Wood"],
    [["\u7532\u7533", "\u4E59\u9149"], "\u6CC9\u4E2D\u6C34", "Water"],
    [["\u4E19\u620C", "\u4E01\u4EA5"], "\u5C4B\u4E0A\u571F", "Earth"],
    [["\u620A\u5B50", "\u5DF1\u4E11"], "\u9739\u96F3\u706B", "Fire"],
    [["\u5E9A\u5BC5", "\u8F9B\u536F"], "\u677E\u67CF\u6728", "Wood"],
    [["\u58EC\u8FB0", "\u7678\u5DF3"], "\u957F\u6D41\u6C34", "Water"],
    [["\u7532\u5348", "\u4E59\u672A"], "\u6C99\u4E2D\u91D1", "Metal"],
    [["\u4E19\u7533", "\u4E01\u9149"], "\u5C71\u4E0B\u706B", "Fire"],
    [["\u620A\u620C", "\u5DF1\u4EA5"], "\u5E73\u5730\u6728", "Wood"],
    [["\u5E9A\u5B50", "\u8F9B\u4E11"], "\u58C1\u4E0A\u571F", "Earth"],
    [["\u58EC\u5BC5", "\u7678\u536F"], "\u91D1\u7B94\u91D1", "Metal"],
    [["\u7532\u8FB0", "\u4E59\u5DF3"], "\u8986\u706F\u706B", "Fire"],
    [["\u4E19\u5348", "\u4E01\u672A"], "\u5929\u6CB3\u6C34", "Water"],
    [["\u620A\u7533", "\u5DF1\u9149"], "\u5927\u9A7F\u571F", "Earth"],
    [["\u5E9A\u620C", "\u8F9B\u4EA5"], "\u9497\u948F\u91D1", "Metal"],
    [["\u58EC\u5B50", "\u7678\u4E11"], "\u6851\u67D8\u6728", "Wood"],
    [["\u7532\u5BC5", "\u4E59\u536F"], "\u5927\u6EAA\u6C34", "Water"],
    [["\u4E19\u8FB0", "\u4E01\u5DF3"], "\u6C99\u4E2D\u571F", "Earth"],
    [["\u620A\u5348", "\u5DF1\u672A"], "\u5929\u4E0A\u706B", "Fire"],
    [["\u5E9A\u7533", "\u8F9B\u9149"], "\u77F3\u69B4\u6728", "Wood"],
    [["\u58EC\u620C", "\u7678\u4EA5"], "\u5927\u6D77\u6C34", "Water"]
  ];
  var NAYIN = NAYIN_GROUPS.reduce((acc, [pair, name, element]) => {
    pair.forEach((ganzhi) => {
      acc[ganzhi] = { name, element };
    });
    return acc;
  }, {});
  var STEM_COMBINATIONS = [
    { pair: ["\u7532", "\u5DF1"], transform: "Earth", cn: "\u7532\u5DF1\u5408\u571F" },
    { pair: ["\u4E59", "\u5E9A"], transform: "Metal", cn: "\u4E59\u5E9A\u5408\u91D1" },
    { pair: ["\u4E19", "\u8F9B"], transform: "Water", cn: "\u4E19\u8F9B\u5408\u6C34" },
    { pair: ["\u4E01", "\u58EC"], transform: "Wood", cn: "\u4E01\u58EC\u5408\u6728" },
    { pair: ["\u620A", "\u7678"], transform: "Fire", cn: "\u620A\u7678\u5408\u706B" }
  ];
  var BRANCH_TRIPLE_COMBINATIONS = [
    { branches: ["\u7533", "\u5B50", "\u8FB0"], center: "\u5B50", transform: "Water", cn: "\u7533\u5B50\u8FB0\u5408\u6C34\u5C40" },
    { branches: ["\u4EA5", "\u536F", "\u672A"], center: "\u536F", transform: "Wood", cn: "\u4EA5\u536F\u672A\u5408\u6728\u5C40" },
    { branches: ["\u5BC5", "\u5348", "\u620C"], center: "\u5348", transform: "Fire", cn: "\u5BC5\u5348\u620C\u5408\u706B\u5C40" },
    { branches: ["\u5DF3", "\u9149", "\u4E11"], center: "\u9149", transform: "Metal", cn: "\u5DF3\u9149\u4E11\u5408\u91D1\u5C40" }
  ];
  var BRANCH_PUNISH_TARGET = {
    \u5B50: "\u536F",
    \u536F: "\u5B50",
    \u5BC5: "\u5DF3",
    \u5DF3: "\u7533",
    \u7533: "\u5BC5",
    \u4E11: "\u620C",
    \u620C: "\u672A",
    \u672A: "\u4E11",
    \u8FB0: "\u8FB0",
    \u5348: "\u5348",
    \u9149: "\u9149",
    \u4EA5: "\u4EA5"
  };
  var SELF_PUNISH_BRANCHES = ["\u8FB0", "\u5348", "\u9149", "\u4EA5"];
  var MENG_BRANCHES = ["\u5BC5", "\u7533", "\u5DF3", "\u4EA5"];
  var ZHONG_BRANCHES = ["\u5B50", "\u5348", "\u536F", "\u9149"];
  var YIMA_BY_GROUP = [
    { branches: ["\u7533", "\u5B50", "\u8FB0"], yima: "\u5BC5" },
    { branches: ["\u5BC5", "\u5348", "\u620C"], yima: "\u7533" },
    { branches: ["\u5DF3", "\u9149", "\u4E11"], yima: "\u4EA5" },
    { branches: ["\u4EA5", "\u536F", "\u672A"], yima: "\u5DF3" }
  ];
  var SEXAGENARY_CYCLE = Array.from({ length: 60 }, (_, index) => {
    return `${STEMS[index % 10]}${BRANCHES[index % 12]}`;
  });
  var XUNKONG_BY_DECADE = {
    \u7532\u5B50: ["\u620C", "\u4EA5"],
    \u7532\u620C: ["\u7533", "\u9149"],
    \u7532\u7533: ["\u5348", "\u672A"],
    \u7532\u5348: ["\u8FB0", "\u5DF3"],
    \u7532\u8FB0: ["\u5BC5", "\u536F"],
    \u7532\u5BC5: ["\u5B50", "\u4E11"]
  };

  // backend/constants/stems.js
  var STEMS_MAP = {
    \u7532: { name: "Jia", element: "Wood", polarity: "+" },
    \u4E59: { name: "Yi", element: "Wood", polarity: "-" },
    \u4E19: { name: "Bing", element: "Fire", polarity: "+" },
    \u4E01: { name: "Ding", element: "Fire", polarity: "-" },
    \u620A: { name: "Wu", element: "Earth", polarity: "+" },
    \u5DF1: { name: "Ji", element: "Earth", polarity: "-" },
    \u5E9A: { name: "Geng", element: "Metal", polarity: "+" },
    \u8F9B: { name: "Xin", element: "Metal", polarity: "-" },
    \u58EC: { name: "Ren", element: "Water", polarity: "+" },
    \u7678: { name: "Gui", element: "Water", polarity: "-" }
  };
  var BRANCHES_MAP = {
    \u5B50: { name: "Zi", element: "Water", polarity: "+" },
    \u4E11: { name: "Chou", element: "Earth", polarity: "-" },
    \u5BC5: { name: "Yin", element: "Wood", polarity: "+" },
    \u536F: { name: "Mao", element: "Wood", polarity: "-" },
    \u8FB0: { name: "Chen", element: "Earth", polarity: "+" },
    \u5DF3: { name: "Si", element: "Fire", polarity: "-" },
    \u5348: { name: "Wu", element: "Fire", polarity: "+" },
    \u672A: { name: "Wei", element: "Earth", polarity: "-" },
    \u7533: { name: "Shen", element: "Metal", polarity: "+" },
    \u9149: { name: "You", element: "Metal", polarity: "-" },
    \u620C: { name: "Xu", element: "Earth", polarity: "+" },
    \u4EA5: { name: "Hai", element: "Water", polarity: "-" }
  };
  var ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"];
  var STEM_ELEMENTS = Object.fromEntries(
    Object.entries(STEMS_MAP).map(([stem, meta]) => [stem, meta.element])
  );
  var BRANCH_ELEMENTS = Object.fromEntries(
    Object.entries(BRANCHES_MAP).map(([branch, meta]) => [branch, meta.element])
  );
  var STEM_POLARITY = Object.fromEntries(
    Object.entries(STEMS_MAP).map(([stem, meta]) => [stem, meta.polarity])
  );
  var BRANCH_POLARITY = Object.fromEntries(
    Object.entries(BRANCHES_MAP).map(([branch, meta]) => [branch, meta.polarity])
  );

  // backend/constants/qimen.js
  var PALACES = [
    { index: 1, cn: "\u574E\u4E00\u5BAB", direction: "\u5317", element: "Water" },
    { index: 2, cn: "\u5764\u4E8C\u5BAB", direction: "\u897F\u5357", element: "Earth" },
    { index: 3, cn: "\u9707\u4E09\u5BAB", direction: "\u4E1C", element: "Wood" },
    { index: 4, cn: "\u5DFD\u56DB\u5BAB", direction: "\u4E1C\u5357", element: "Wood" },
    { index: 5, cn: "\u4E2D\u4E94\u5BAB", direction: "\u4E2D", element: "Earth" },
    { index: 6, cn: "\u4E7E\u516D\u5BAB", direction: "\u897F\u5317", element: "Metal" },
    { index: 7, cn: "\u5151\u4E03\u5BAB", direction: "\u897F", element: "Metal" },
    { index: 8, cn: "\u826E\u516B\u5BAB", direction: "\u4E1C\u5317", element: "Earth" },
    { index: 9, cn: "\u79BB\u4E5D\u5BAB", direction: "\u5357", element: "Fire" }
  ];
  var YIQI_ORDER = ["\u620A", "\u5DF1", "\u5E9A", "\u8F9B", "\u58EC", "\u7678", "\u4E01", "\u4E19", "\u4E59"];
  var NINE_STARS = {
    1: { key: "tianpeng", cn: "\u5929\u84EC", element: "Water" },
    2: { key: "tianrui", cn: "\u5929\u82AE", element: "Earth" },
    3: { key: "tianchong", cn: "\u5929\u51B2", element: "Wood" },
    4: { key: "tianfu", cn: "\u5929\u8F85", element: "Wood" },
    5: { key: "tianqin", cn: "\u5929\u79BD", element: "Earth" },
    6: { key: "tianxin", cn: "\u5929\u5FC3", element: "Metal" },
    7: { key: "tianzhu", cn: "\u5929\u67F1", element: "Metal" },
    8: { key: "tianren", cn: "\u5929\u4EFB", element: "Earth" },
    9: { key: "tianying", cn: "\u5929\u82F1", element: "Fire" }
  };
  var EIGHT_GATES = {
    1: { key: "xiu", cn: "\u4F11\u95E8", element: "Water" },
    2: { key: "si", cn: "\u6B7B\u95E8", element: "Earth" },
    3: { key: "shang", cn: "\u4F24\u95E8", element: "Wood" },
    4: { key: "du", cn: "\u675C\u95E8", element: "Wood" },
    6: { key: "kai", cn: "\u5F00\u95E8", element: "Metal" },
    7: { key: "jing", cn: "\u60CA\u95E8", element: "Metal" },
    8: { key: "sheng", cn: "\u751F\u95E8", element: "Earth" },
    9: { key: "jingView", cn: "\u666F\u95E8", element: "Fire" }
  };
  var EIGHT_GODS = [
    { key: "zhifu", cn: "\u503C\u7B26" },
    { key: "tengshe", cn: "\u87A3\u86C7" },
    { key: "taiyin", cn: "\u592A\u9634" },
    { key: "liuhe", cn: "\u516D\u5408" },
    { key: "baihu", cn: "\u767D\u864E" },
    { key: "xuanwu", cn: "\u7384\u6B66" },
    { key: "jiudi", cn: "\u4E5D\u5730" },
    { key: "jiutian", cn: "\u4E5D\u5929" }
  ];
  var XUNSHOU_TO_YI = {
    \u7532\u5B50: "\u620A",
    \u7532\u620C: "\u5DF1",
    \u7532\u7533: "\u5E9A",
    \u7532\u5348: "\u8F9B",
    \u7532\u8FB0: "\u58EC",
    \u7532\u5BC5: "\u7678"
  };
  var JIEQI_JU = {
    \u51AC\u81F3: { yang: true, ju: [1, 7, 4] },
    \u5C0F\u5BD2: { yang: true, ju: [2, 8, 5] },
    \u5927\u5BD2: { yang: true, ju: [3, 9, 6] },
    \u7ACB\u6625: { yang: true, ju: [8, 5, 2] },
    \u96E8\u6C34: { yang: true, ju: [9, 6, 3] },
    \u60CA\u86F0: { yang: true, ju: [1, 7, 4] },
    \u6625\u5206: { yang: true, ju: [3, 9, 6] },
    \u6E05\u660E: { yang: true, ju: [4, 1, 7] },
    \u8C37\u96E8: { yang: true, ju: [5, 2, 8] },
    \u7ACB\u590F: { yang: true, ju: [4, 1, 7] },
    \u5C0F\u6EE1: { yang: true, ju: [5, 2, 8] },
    \u8292\u79CD: { yang: true, ju: [6, 3, 9] },
    \u590F\u81F3: { yang: false, ju: [9, 3, 6] },
    \u5C0F\u6691: { yang: false, ju: [8, 2, 5] },
    \u5927\u6691: { yang: false, ju: [7, 1, 4] },
    \u7ACB\u79CB: { yang: false, ju: [2, 5, 8] },
    \u5904\u6691: { yang: false, ju: [1, 4, 7] },
    \u767D\u9732: { yang: false, ju: [9, 3, 6] },
    \u79CB\u5206: { yang: false, ju: [7, 1, 4] },
    \u5BD2\u9732: { yang: false, ju: [6, 9, 3] },
    \u971C\u964D: { yang: false, ju: [5, 8, 2] },
    \u7ACB\u51AC: { yang: false, ju: [6, 9, 3] },
    \u5C0F\u96EA: { yang: false, ju: [5, 8, 2] },
    \u5927\u96EA: { yang: false, ju: [4, 7, 1] }
  };
  var YUAN_BY_FUTOU_BRANCH = {
    \u5B50: 0,
    \u5348: 0,
    \u536F: 0,
    \u9149: 0,
    \u5BC5: 1,
    \u7533: 1,
    \u5DF3: 1,
    \u4EA5: 1,
    \u8FB0: 2,
    \u620C: 2,
    \u4E11: 2,
    \u672A: 2
  };
  var YUAN_NAMES = ["\u4E0A\u5143", "\u4E2D\u5143", "\u4E0B\u5143"];
  var PALACE_BRANCHES = {
    1: ["\u5B50"],
    2: ["\u672A", "\u7533"],
    3: ["\u536F"],
    4: ["\u8FB0", "\u5DF3"],
    5: [],
    6: ["\u620C", "\u4EA5"],
    7: ["\u9149"],
    8: ["\u4E11", "\u5BC5"],
    9: ["\u5348"]
  };
  var STEM_TOMB_PALACE = {
    \u7532: 2,
    \u4E59: 2,
    \u4E19: 6,
    \u4E01: 6,
    \u620A: 6,
    \u5DF1: 6,
    \u5E9A: 8,
    \u8F9B: 8,
    \u58EC: 4,
    \u7678: 4
  };
  var LIUYI_JIXING_PALACE = {
    \u620A: 3,
    \u5DF1: 2,
    \u5E9A: 8,
    \u8F9B: 9,
    \u58EC: 4,
    \u7678: 4
  };
  var QIMEN_YIMA_BY_DAY_BRANCH = {
    \u7533: "\u5BC5",
    \u5B50: "\u5BC5",
    \u8FB0: "\u5BC5",
    \u5BC5: "\u7533",
    \u5348: "\u7533",
    \u620C: "\u7533",
    \u4EA5: "\u5DF3",
    \u536F: "\u5DF3",
    \u672A: "\u5DF3",
    \u5DF3: "\u4EA5",
    \u9149: "\u4EA5",
    \u4E11: "\u4EA5"
  };

  // backend/utils/civilDate.js
  var resolveDayForHour = (year, month, day, hour) => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    const h = Number(hour);
    if (![y, m, d].every(Number.isFinite)) {
      return { year: y, month: m, day: d, rolled: false };
    }
    if (!Number.isFinite(h) || h < 23) {
      return { year: y, month: m, day: d, rolled: false };
    }
    const next = Solar.fromYmd(y, m, d).next(1);
    return {
      year: next.getYear(),
      month: next.getMonth(),
      day: next.getDay(),
      rolled: true
    };
  };

  // backend/constants/rulings.js
  var ENGINE_BOUNDARY = {
    key: "structure-only",
    cn: "\u7ED3\u6784\u5F52\u5F15\u64CE\uFF0C\u65AD\u8BED\u5F52\u8C03\u7528\u65B9",
    note: "\u76D8\u600E\u4E48\u6392\uFF08\u4E09\u4F20\u3001\u5B89\u661F\u3001\u6392\u5C40\u3001\u6E38\u5E74\uFF09\u6709\u552F\u4E00\u6B63\u786E\u7B54\u6848\uFF1B\u76D8\u600E\u4E48\u89E3\u5404\u5BB6\u5206\u6B67\u5927\uFF0C\u5F15\u64CE\u53EA\u628A\u539F\u6599\u7ED9\u5168\uFF0C\u4E0D\u4E0B\u300C\u5409/\u51F6\u300D\u7C7B\u65AD\u8BED\u3002"
  };
  var SHARED_RULINGS = {
    /**
     * 与 lateZiDayRollover 并存、不矛盾：八字保留晚子不换日，时家六壬/奇门按子初换日。
     * 两者是不同术数的既定口径，不是同一条规则的两种实现——别为了「统一」把任一边改掉。
     */
    ziChuDayRollover: {
      key: "zi-chu-day-change",
      cn: "\u5B50\u521D\u6362\u65E5\uFF08\u65F6\u5BB6\uFF09",
      note: "23:00\u201324:00 \u4E0E\u6B21\u65E5 0 \u70B9\u540C\u5C5E\u4E00\u4E2A\u5B50\u65F6\uFF0C\u65E5\u5E72\u652F\u6309\u6B21\u65E5\u53D6\uFF1B\u591C\u5B50\u4ECD\u7B97\u5F53\u65E5\u6D3E\u4F1A\u7ED9\u51FA\u4E0D\u540C\u65E5\u8BFE/\u5C40\u3002",
      alternative: "\u591C\u5B50\u5F52\u5F53\u65E5",
      source: "utils/civilDate.js resolveDayForHour"
    },
    lateZiDayRollover: {
      key: "late-zi-no-day-change",
      cn: "\u665A\u5B50\u65F6\u4E0D\u6362\u65E5",
      note: "23:00\u201300:00 \u65E5\u67F1\u4ECD\u5C5E\u5F53\u65E5\uFF0C\u65F6\u67F1\u6309\u6B21\u65E5\u65E5\u5E72\u8D77\uFF1B\u5B50\u6B63\u6362\u65E5\u6D3E\u4F1A\u7ED9\u51FA\u4E0D\u540C\u65E5\u67F1\u3002",
      alternative: "\u5B50\u6B63\u6362\u65E5\uFF08\u672C\u5F15\u64CE\u65E0\u5F00\u5173\uFF09",
      source: "lunar-javascript EightChar"
    },
    solarTermPrecision: {
      key: "solar-term-to-minute",
      cn: "\u8282\u6C14\u4EA4\u8282\u7CBE\u786E\u5230\u5206",
      note: "\u5E74\u6708\u67F1\u3001\u6708\u5C06\u3001\u5947\u95E8\u5B9A\u5C40\u3001\u516B\u5B85\u5B9A\u5E74\u90FD\u4EE5\u4EA4\u8282\u65F6\u523B\u4E3A\u754C\uFF0C\u4E0D\u662F\u6309\u300C\u6574\u5929\u300D\u5207\u3002",
      alternative: "\u53EA\u6BD4\u5230\u65E5\uFF08\u4EA4\u8282\u5F53\u5929\u4F1A\u9519\u8FB9\uFF09"
    },
    trueSolarTimeDefault: {
      key: "true-solar-time-when-location",
      cn: "\u7ED9\u9F50\u51FA\u751F\u5730\u4E0E\u65F6\u533A\u65F6\u9ED8\u8BA4\u7528\u771F\u592A\u9633\u65F6\u6392\u76D8",
      note: "\u4F20 trueSolarTime: false \u53EF\u9000\u56DE\u949F\u8868\u65F6\u95F4\uFF1B\u65E0\u5730\u70B9\u6216\u65E0\u65F6\u533A\u5219\u4E0D\u6821\u6B63\u4E14\u4E0D\u62A5\u9519\u3002",
      alternative: "\u4E00\u5F8B\u949F\u8868\u65F6\u95F4"
    }
  };
  var BAZI_RULINGS = {
    module: "bazi",
    cn: "\u516B\u5B57",
    sharedKeys: ["lateZiDayRollover", "solarTermPrecision", "trueSolarTimeDefault"],
    hiddenStemWeights: {
      key: "normalized-0.6-0.3-0.1",
      cn: "\u85CF\u5E72\u6743\u91CD\u672C\u6C140.6/\u4E2D\u6C140.3/\u4F59\u6C140.1\uFF0C\u9010\u652F\u5F52\u4E00\u52301",
      primary: 0.6,
      middle: 0.3,
      residual: 0.1,
      dualPrimary: 0.7,
      dualMiddle: 0.3,
      singlePrimary: 1,
      note: "\u53E6\u6709 100:70:30 \u4E0D\u5F52\u4E00\u7B49\u6D3E\uFF1B\u5207\u6362\u53EA\u6539 constants/ganzhi.js \u7684 HIDDEN_STEMS\u3002",
      alternative: "100:70:30 \u4E0D\u5F52\u4E00"
    },
    monthBranchMultiplier: {
      key: "month-branch-x2",
      cn: "\u6708\u4EE4\u5F53\u6743\uFF1A\u4EC5\u6708\u652F\u85CF\u5E72 \xD72",
      value: 2,
      note: "\u6708\u5E72\u4E0D\u52A0\u500D\u3002\u52A0\u500D\u540E\u56DB\u67F1\u52A0\u6743\u603B\u5206\u6052\u4E3A 9\u3002",
      alternative: "\u6708\u652F\u4E0D\u52A0\u500D\uFF08\u65FA\u8870\u7EBF\u6574\u4F53\u632A\u52A8\uFF09"
    },
    strengthThresholds: {
      key: "ally-ratio-55-45",
      cn: "\u540C\u515A\u5360\u6BD4 >55% \u8EAB\u5F3A\u3001<45% \u8EAB\u5F31\u3001\u5176\u95F4\u4E2D\u548C",
      strongAbove: 0.55,
      weakBelow: 0.45,
      allyDefinition: "\u6BD4\u52AB+\u5370\uFF08\u540C\u6211\u3001\u751F\u6211\uFF09",
      alternative: "\u5F97\u4EE4\u901A\u6839\u4E3A\u4E3B\u3001\u4E0D\u770B\u5360\u6BD4\u9608\u503C"
    },
    usefulGod: {
      key: "fuyi-only",
      cn: "usefulGod \u5B57\u6BB5\u53D6\u6276\u6291\u6CD5",
      note: "\u8EAB\u5F3A\u7528\u514B\u6CC4\u8017\uFF0C\u8EAB\u5F31\u7528\u751F\u6276\uFF1B\u4E2D\u548C\u5C40 favorable \u7ED9\u7A7A\u6570\u7EC4\uFF0C\u4E3B\u7B54\u6848\u770B\u5E76\u5217\u7684 tiaohou \u5B57\u6BB5\u3002",
      alternative: "\u75C5\u836F / \u901A\u5173\uFF08\u672A\u5B9E\u73B0\uFF09",
      implemented: true,
      notImplemented: ["bingyao", "tongguan"]
    },
    tiaohou: {
      key: "qiongtong-quick-table",
      cn: "\u8C03\u5019\u7528\u795E\u53D6\u300A\u7A77\u901A\u5B9D\u9274\u300B\u901A\u884C\u901F\u67E5\u8868\uFF0C\u4E0E\u6276\u6291\u5E76\u5217\u7ED9\u51FA",
      note: "\u9996\u4F4D\u4E3B\u7528\u3001\u5176\u4F59\u8F85\u7528\uFF0C\u5E76\u6807\u8BE5\u5E72\u662F\u5426\u5DF2\u900F\u4E8E\u56DB\u67F1\u5929\u5E72\u6216\u85CF\u4E8E\u56DB\u652F\u3002\u5404\u520A\u672C\u4E92\u6709\u51FA\u5165\uFF0C\u6362\u6240\u5B97\u7248\u672C\u53EA\u6539 constants/geju.js \u7684 TIAOHOU \u8868\uFF0C\u53D6\u7528\u89C4\u5219\u4E0D\u52A8\u3002",
      alternative: "\u4EE5\u6276\u6291\u4E3A\u552F\u4E00\u4E3B\u7EBF\uFF0C\u6216\u6309\u522B\u672C\u8C03\u5019\u8868",
      implemented: true
    },
    monthlyStructure: {
      key: "ziping-yueling",
      cn: "\u53D6\u683C\u4ECE\u6708\u4EE4\uFF0C\u300A\u5B50\u5E73\u771F\u8BE0\u300B\u4E00\u6D3E",
      note: "\u672C\u6C14\u900F\u5E72\u5219\u4EE5\u900F\u5E72\u8BBA\uFF0C\u4E0D\u900F\u53D6\u4E2D\u6C14\u4F59\u6C14\u4E4B\u900F\u8005\uFF0C\u7686\u4E0D\u900F\u4EE5\u672C\u6C14\u8BBA\uFF1B\u300C\u900F\u300D\u53EA\u7B97\u5E74\u6708\u65F6\u4E09\u5E72\u3002\u5EFA\u7984\u7F8A\u5203\u5148\u4E8E\u900F\u5E72\u89C4\u5219\u5224\uFF08\u6708\u4EE4\u5373\u6211\uFF0C\u65E0\u53EF\u900F\u4E4B\u795E\uFF09\u3002facts \u4E00\u8282\u662F\u65E0\u5206\u6B67\u7684\u7ED3\u6784\u4E8B\u5B9E\u3002",
      alternative: "\u4EE5\u5F3A\u5F31\u5B9A\u683C\u3001\u4EE5\u683C\u5C40\u7528\u795E\u53CD\u63A8\u7B49\u6D3E \u2014\u2014 \u53EF\u7167 facts \u81EA\u884C\u91CD\u63A8",
      implemented: true
    },
    specialPattern: {
      key: "rootless-follow-and-commanded-dominant",
      cn: "\u4ECE\u683C\u770B\u300C\u56DB\u652F\u5168\u65E0\u540C\u515A\u901A\u6839\u4E14\u540C\u515A\u5360\u6BD4 <20%\u300D\uFF0C\u4E13\u65FA\u683C\u770B\u300C\u6708\u4EE4\u672C\u6C14\u5373\u65E5\u4E3B\u4E14\u540C\u515A\u5360\u6BD4 \u226580%\u300D",
      followWeakBelow: 0.2,
      dominantAtLeast: 0.8,
      note: "\u4E24\u6761\u90FD\u53D6\u786C\u5224\u636E\uFF0C\u4E0D\u53D6\u300C\u5DEE\u4E0D\u591A\u300D\uFF1A\u65E0\u6839\u662F\u4ECE\u683C\u7684\u786C\u6761\u4EF6 \u2014\u2014 \u6709\u4E00\u70B9\u6839\u5C31\u4E0D\u662F\u4ECE\u683C\uFF0C\u800C\u662F\u8EAB\u5F31\u7528\u5370\uFF0C\u4E24\u8005\u7528\u795E**\u6070\u597D\u76F8\u53CD**\u3002<20% \u8FD9\u6761\u9608\u503C\u7B49\u4EF7\u4E8E\u300C\u5929\u5E72\u4E5F\u4E0D\u89C1\u5370\u6BD4\u300D\uFF08\u65E5\u4E3B\u81EA\u8EAB\u5373\u5360 1/9\u224811.1%\uFF0C\u518D\u900F\u4E00\u4E2A\u5370\u6BD4\u5C31\u5230 22.2%\uFF09\uFF0C\u5373\u53EA\u8BA4\u771F\u4ECE\u3001\u4E0D\u8BA4\u5047\u4ECE\u3002\u4E13\u65FA\u540C\u7406\u8981\u6C42\u5F97\u4EE4\uFF0C\u53EA\u5F97\u5730\u4E0D\u7B97\u3002facts \u4E00\u8282\u662F\u65E0\u5206\u6B67\u7684\u7ED3\u6784\u4E8B\u5B9E\uFF0C\u6362\u6D3E\u7167\u5B83\u81EA\u884C\u91CD\u63A8\u3002",
      alternative: "\u771F\u4ECE/\u5047\u4ECE\u5206\u7ACB\u3001\u4ECE\u52BF\u683C\u3001\u89C1\u5370\u6BD4\u5373\u7834\u683C\u7B49\u66F4\u7EC6\u7684\u5206\u6D3E",
      implemented: true
    },
    mingGongMonth: {
      key: "jieqi-month",
      cn: "\u547D\u5BAB\u8EAB\u5BAB\u7684\u6708\u652F\u53D6\u8282\u6C14\u6708\uFF08\u6708\u67F1\u6708\u652F\uFF09\uFF0C\u4E0D\u6309\u4E2D\u6C14\u5206\u6708",
      note: "\u4E0E\u7D2B\u5FAE\u547D\u5BAB\u3001\u73B0\u4EE3\u4E3B\u6D41\u7F51\u76D8\u4E00\u81F4\uFF1B\u300A\u4E09\u547D\u901A\u4F1A\u300B\u4E00\u7CFB\u300C\u8FC7\u4E2D\u6C14\u4F5C\u4E0B\u6708\u300D\u662F\u53E6\u4E00\u6D3E\u3002",
      alternative: "\u8FC7\u4E2D\u6C14\u4F5C\u4E0B\u6708\uFF08\u4E09\u547D\u901A\u4F1A\uFF09"
    },
    shenshaYangren: {
      key: "yangren-yang-stems-only",
      cn: "\u7F8A\u5203\u53EA\u5BF9\u9633\u5E72\u5224\u5B9A\uFF08\u795E\u715E\u4E0E\u683C\u5C40\u540C\u6B64\u4E00\u6761\uFF09",
      note: "\u300A\u5B50\u5E73\u771F\u8BE0\u300B\u300C\u7984\u524D\u4E00\u4F4D\uFF0C\u60DF\u4E94\u9633\u6709\u4E4B\uFF0C\u6545\u4E3A\u9633\u5203\u300D\u3002\u9634\u5E72\u7F8A\u5203\u5404\u5BB6\u4E0D\u4E00\uFF0C\u672C\u6A21\u5757\u4E0D\u4E88\u5224\u5B9A\u3002\u683C\u5C40\u5C42\u540C\u5B88\u6B64\u6761\uFF1A\u9634\u5E72\u6708\u4EE4\u89C1\u52AB\u8D22\u5224**\u6708\u52AB\u683C**\uFF0C\u4E0D\u5224\u7F8A\u5203\u683C \u2014\u2014 \u6B64\u524D\u683C\u5C40\u5C42\u5BF9\u9634\u5E72\u4E5F\u5224\u7F8A\u5203\uFF0C\u4E0E\u672C\u6761\u53CA shensha.js \u7684 YANGREN\uFF08\u53EA\u5217\u4E94\u9633\u5E72\uFF09\u81EA\u76F8\u77DB\u76FE\u3002",
      alternative: "\u9634\u5E72\u4EA6\u7ACB\u5203\uFF08\u4E59\u5203\u5728\u5BC5\u6216\u5728\u8FB0\uFF0C\u5404\u5BB6\u4E0D\u4E00\uFF09"
    }
  };
  var ZIWEI_RULINGS = {
    module: "ziwei",
    cn: "\u7D2B\u5FAE\u6597\u6570",
    sharedKeys: ["lateZiDayRollover", "solarTermPrecision", "trueSolarTimeDefault"],
    leapMonth: {
      key: "leap-to-base-month",
      cn: "\u95F0\u6708\u5F52\u672C\u6708",
      note: "lunar-javascript \u8D1F\u6570\u6708\u53D6\u7EDD\u5BF9\u503C\uFF1B\u95F0\u4E8C\u6708\u4E0E\u4E8C\u6708\u540C\u6708\u652F\u3001\u540C\u547D\u8EAB\u5BAB\u3002",
      alternative: "\u95F0\u6708\u540E\u534A\u6708\u5F52\u4E0B\u6708"
    },
    fiveElementBureau: {
      key: "ming-nayin-bureau",
      cn: "\u547D\u5BAB\u5E72\u652F\u7EB3\u97F3\u5B9A\u4E94\u884C\u5C40",
      note: "\u6C34\u4E8C\u6728\u4E09\u91D1\u56DB\u571F\u4E94\u706B\u516D\uFF1B\u662F\u5B89\u661F\u94FE\u7684\u6839\u3002"
    },
    palaceOrder: {
      key: "counter-clockwise-from-ming",
      cn: "\u5341\u4E8C\u5BAB\u81EA\u547D\u5BAB\u8D77\u9006\u5E03\uFF1A\u5144\u5F1F\u5728\u547D\u5BAB\u524D\u4E00\u4F4D\u3001\u7236\u6BCD\u5728\u547D\u5BAB\u540E\u4E00\u4F4D",
      note: "\u5224\u636E\u4E0E majorPeriod \u540C\u4E00\u6761 \u2014\u2014 \u9633\u7537\u9634\u5973\u5927\u9650\u987A\u884C\uFF08\u5730\u652F\u4E0B\u6807\u9012\u589E\uFF09\uFF0C\u7B2C\u4E8C\u5927\u9650\u8D70\u7236\u6BCD\u5BAB\uFF1B\u9634\u7537\u9633\u5973\u9006\u884C\uFF0C\u7B2C\u4E8C\u5927\u9650\u8D70\u5144\u5F1F\u5BAB\u3002\u4E24\u6761\u5FC5\u987B\u540C\u65F6\u6210\u7ACB\uFF0C\u6545\u5BAB\u5E8F\u53EA\u80FD\u9006\u5E03\u3002\u987A\u5E03\u4F1A\u8BA9\u9664\u547D\u5BAB\u3001\u8FC1\u79FB\u5BAB\u5916\u7684\u5341\u5BAB\u4E24\u4E24\u4E92\u6362\uFF08\u5144\u5F1F\u2194\u7236\u6BCD\u3001\u592B\u59BB\u2194\u798F\u5FB7\u3001\u5B50\u5973\u2194\u7530\u5B85\u3001\u8D22\u5E1B\u2194\u5B98\u7984\u3001\u75BE\u5384\u2194\u4EC6\u5F79\uFF09\uFF0C\u661F\u66DC\u843D\u5BAB\u4ECD\u662F\u5BF9\u7684\uFF0C\u9519\u7684\u53EA\u6709\u5BAB\u540D\u90A3\u4E00\u5C42 \u2014\u2014 \u4E0D\u62A5\u9519\uFF0C\u53EA\u9519\u65AD\u3002",
      alternative: "\u65E0 \u2014\u2014 \u987A\u5E03\u4E0E\u5927\u9650\u53E3\u5F84\u76F4\u63A5\u51B2\u7A81",
      implemented: true
    },
    majorPeriod: {
      key: "yang-male-forward",
      cn: "\u5927\u9650\u9633\u7537\u9634\u5973\u987A\u884C\u3001\u9634\u7537\u9633\u5973\u9006\u884C",
      note: "\u9634\u9633\u770B\u5E74\u5E72\uFF1B\u8D77\u9650\u5C81\u6570=\u4E94\u884C\u5C40\u6570\uFF08\u865A\u5C81\uFF09\u3002\u7B2C\u4E8C\u5927\u9650\u9633\u7537\u9634\u5973\u8D70\u7236\u6BCD\u5BAB\u3001\u9634\u7537\u9633\u5973\u8D70\u5144\u5F1F\u5BAB\u3002"
    },
    sihua: {
      key: "year-stem-sihua",
      cn: "\u672C\u547D\u56DB\u5316\u53D6\u5E74\u5E72"
    },
    sihuaVariants: {
      key: "quanji-line-geng-yang-wu-yin-tong",
      cn: "\u53D6\u300A\u5168\u96C6\u300B\u4E00\u7CFB\uFF1A\u620A\u79D1\u53F3\u5F3C\u3001\u58EC\u79D1\u5DE6\u8F85\u3001\u5E9A\u53D6\u300C\u9633\u6B66\u9634\u540C\u300D",
      note: "\u5DE6\u8F85\u53F3\u5F3C\u5316\u79D1\u4E0E\u5426\u662F\u5206\u6D3E\u7684\u5206\u6C34\u5CAD\uFF1A\u672C\u6A21\u5757\u4ECE\u300A\u5168\u96C6\u300B\u4E00\u7CFB\uFF08\u5DE6\u8F85\u53F3\u5F3C\u5165\u56DB\u5316\uFF09\uFF0C\u6545\u620A\u79D1\u53F3\u5F3C\u4E0E\u58EC\u79D1\u5DE6\u8F85\u6210\u5BF9\uFF0C\u4E0D\u53EF\u4E00\u534A\u4E00\u6D3E\u3002\u5E9A\u5E72\u5206\u6B67\u6700\u5927 \u2014\u2014 \u300C\u9633\u6B66\u9634\u540C\u300D\uFF08\u9646\u658C\u5146\u6240\u4F20\uFF0C\u4E5F\u662F\u5F53\u524D\u6700\u901A\u884C\u3001\u591A\u6570\u6392\u76D8\u8F6F\u4EF6\u6240\u7528\uFF09\u3001\u300C\u9633\u6B66\u5E9C\u540C\u300D\uFF08\u4E2D\u5DDE\u6D3E\u738B\u4EAD\u4E4B\uFF0C\u8BE5\u6D3E\u5DE6\u8F85\u53F3\u5F3C\u4E00\u5F8B\u4E0D\u5316\u79D1\uFF0C\u620A\u79D1\u6539\u53D6\u592A\u9633\uFF09\u3001\u300C\u9633\u6B66\u540C\u76F8\u300D\uFF08\u5929\u540C\u5316\u79D1\u3001\u5929\u76F8\u5316\u5FCC\uFF09\u4E09\u8BF4\u5E76\u5B58\uFF0C\u672C\u6A21\u5757\u53D6\u901A\u884C\u7684\u300C\u9633\u6B66\u9634\u540C\u300D\u3002\u58EC\u5E72\u5316\u5FCC**\u6052\u4E3A\u6B66\u66F2**\uFF0C\u6CA1\u6709\u4EFB\u4F55\u4E00\u6D3E\u53D6\u7834\u519B\uFF1B\u5316\u79D1\u4ECE\u4E0D\u53D6\u5929\u673A\uFF08\u5929\u673A\u5316\u79D1\u5C5E\u4E01\u5E72\uFF09\u2014\u2014\u6B64\u524D\u90A3\u4E24\u683C\u662F\u786C\u9519\uFF0C\u4E0D\u662F\u6D41\u6D3E\u9009\u62E9\u3002\u8868\u5728 constants/ziwei.js \u7684 ZIWEI_SIHUA_BY_STEM\u3002",
      alternative: "\u4E2D\u5DDE\u6D3E\uFF08\u5DE6\u8F85\u53F3\u5F3C\u4E0D\u5316\u79D1\uFF1A\u620A\u79D1\u592A\u9633\u3001\u5E9A\u79D1\u5929\u5E9C\uFF09/ \u5317\u6D3E\u6CB3\u6D1B\uFF08\u5E9A\u79D1\u5929\u540C\u3001\u5929\u76F8\u5316\u5FCC\uFF09",
      implemented: true
    },
    palaceSihua: {
      key: "palace-stem-sihua-fly",
      cn: "\u5BAB\u5E72\u56DB\u5316\uFF1A\u6BCF\u5BAB\u4EE5\u672C\u5BAB\u5929\u5E72\u8D77\u56DB\u5316\uFF0C\u843D\u5230\u661F\u6240\u5728\u4E4B\u5BAB",
      note: "\u5316\u843D\u672C\u5BAB\u4E3A\u81EA\u5316\uFF0C\u843D\u4ED6\u5BAB\u4E3A\u98DE\u5316\uFF08\u672C\u5BAB\u98DE\u5316\u5165\u5F7C\u5BAB\uFF09\u3002\u661F\u672A\u4E0A\u76D8\u8005 toPalaceIndex \u4E3A null\u3002\u5927\u9650\u56DB\u5316\u53D6\u8BE5\u5927\u9650\u6240\u5728\u5BAB\u7684\u5BAB\u5E72\uFF0C\u4E0E\u672C\u547D\u56DB\u5316\uFF08\u5E74\u5E72\uFF09\u3001\u6D41\u5E74\u56DB\u5316\uFF08\u6D41\u5E74\u5E72\uFF09\u4E09\u5C42\u5404\u8D77\u5404\u7684\u3002",
      alternative: "\u53EA\u8BBA\u672C\u547D\u4E0E\u6D41\u5E74\u56DB\u5316\uFF0C\u4E0D\u8BBA\u5BAB\u5E72\u98DE\u5316\uFF08\u6CB3\u6D1B\u6D3E/\u4E09\u5408\u6D3E\u7684\u5206\u91CE\uFF09",
      implemented: true
    },
    brightness: {
      key: "not-implemented",
      cn: "\u5E99\u65FA\u5229\u9677\u4E0D\u5B9E\u73B0",
      implemented: false,
      note: "\u5C5E\u65AD\u8BED\u5C42\uFF0C\u5404\u5BB6\u8868\u4E0D\u540C\uFF1B\u9700\u8981\u7531\u8C03\u7528\u65B9\u53E0\u52A0\u3002"
    },
    jieshen: {
      key: "year-jieshen-only",
      cn: "\u89E3\u795E\u53EA\u53D6\u5E74\u89E3\uFF08\u620C\u5BAB\u8D77\u5B50\u5E74\u9006\u884C\uFF09",
      note: "\u8868\u5728 constants/ziwei.js \u7684 ZIWEI_MINOR_B_STARS\u3002",
      alternative: "\u53E6\u6709\u6708\u7CFB\u89E3\u795E\uFF0C\u843D\u5BAB\u4E0D\u540C\uFF1B\u9700\u8981\u7531\u8C03\u7528\u65B9\u53E0\u52A0"
    },
    godsDirection: {
      key: "changsheng-boshi-by-yin-yang",
      cn: "\u957F\u751F\u5341\u4E8C\u795E\u3001\u535A\u58EB\u5341\u4E8C\u795E\u6309\u5E74\u5E72\u9634\u9633\u5206\u7537\u5973\u987A\u9006\uFF1B\u5C81\u524D\u3001\u5C06\u524D\u4E00\u5F8B\u987A\u884C",
      note: "\u987A\u9006\u5224\u636E\u4E0E\u5927\u9650\u540C\u4E00\u6761\uFF08yang-male-forward\uFF09\u3002",
      alternative: "\u56DB\u7EC4\u6DF7\u7528\u540C\u4E00\u5957\u987A\u9006\u4F1A\u8BA9\u540E\u4E24\u7EC4\u6574\u4F53\u9519\u4F4D"
    }
  };
  var LIUYAO_RULINGS = {
    module: "liuyao",
    cn: "\u516D\u723B\u7EB3\u7532",
    /**
     * 起卦日干支按**子初换日**（23 点起入次日），与六壬奇门同属时家口径 —— 路由一直这么做，
     * 此前这里却挂着八字的「晚子不换日」，school 字段与盘面自相矛盾。
     */
    sharedKeys: ["ziChuDayRollover", "solarTermPrecision"],
    role: {
      key: "assemble-not-cast",
      cn: "\u88C5\u5366\u4E0D\u662F\u8D77\u5366",
      note: "\u516D\u723B\u7531\u8C03\u7528\u65B9\u7ED9\u5B9A\uFF08lines\uFF09\uFF0C\u5F15\u64CE\u53EA\u8D1F\u8D23\u7EB3\u7532\u88C5\u5366\u3002"
    },
    palaceDerivation: {
      key: "seven-rule-derivation",
      cn: "\u516B\u5BAB\u7531\u4E03\u6761\u63A8\u884D\u89C4\u5219\u7B97\u51FA\uFF0C\u4E0D\u67E5 64 \u884C\u8868"
    },
    changedLineSixRelative: {
      key: "ben-gong-as-self",
      cn: "\u53D8\u723B\u516D\u4EB2\u4ECD\u4EE5\u672C\u5366\u4E4B\u5BAB\u4E3A\u6211",
      note: "\u4E0D\u6309\u4E4B\u5366\u5BAB\u91CD\u6392\u2014\u2014\u7EB3\u7532\u7B6E\u6CD5\u5B9A\u4F8B\u3002",
      alternative: "\u6309\u4E4B\u5366\u5BAB\u91CD\u6392\u516D\u4EB2"
    },
    najia: {
      key: "jingfang-najia",
      cn: "\u4EAC\u623F\u7EB3\u7532"
    },
    advanceRetreat: {
      key: "eight-fixed-pairs",
      cn: "\u8FDB\u9000\u795E\u6309\u516B\u7EC4\u56FA\u5B9A\u652F\u5BF9\u5224\uFF0C\u4E0D\u7531\u300C\u540C\u4E94\u884C\u4E0B\u4E00\u4F4D\u300D\u63A8\u5BFC",
      note: "\u4EA5\u2192\u5B50\u3001\u5BC5\u2192\u536F\u3001\u5DF3\u2192\u5348\u3001\u7533\u2192\u9149\u3001\u4E11\u2192\u8FB0\u3001\u8FB0\u2192\u672A\u3001\u672A\u2192\u620C\u3001\u620C\u2192\u4E11\u4E3A\u8FDB\uFF0C\u53CD\u5411\u4E3A\u9000\u3002\u6C34\u53EA\u6709\u4E24\u652F\u3001\u571F\u6709\u56DB\u652F\uFF0C\u6309\u300C\u540C\u4E94\u884C\u4E0B\u4E00\u4F4D\u300D\u63A8\u5BFC\u4F1A\u628A\u6C34\u652F\u7EC4\u4E24\u4E2A\u65B9\u5411\u90FD\u5224\u6210\u8FDB\u795E\u3002"
    },
    trigramShift: {
      key: "requires-moving-line",
      cn: "\u5185\u5916\u5366\u4F0F\u541F\u8FD4\u541F\u53EA\u5728\u8BE5\u5366\u6709\u723B\u5728\u52A8\u65F6\u5224",
      note: "\u9759\u5366\u7684\u4E09\u652F\u5FC5\u7136\u4E0E\u81EA\u5DF1\u76F8\u540C \u2014\u2014 \u90A3\u4E0D\u662F\u4F0F\u541F\uFF0C\u90A3\u662F\u5B83\u6CA1\u52A8\u3002"
    },
    seasonalState: {
      key: "month-branch-wang-xiang",
      cn: "\u723B\u7684\u65FA\u76F8\u4F11\u56DA\u6B7B\u53EA\u6309\u6708\u5EFA\uFF08\u6708\u4EE4\uFF09\u5224\uFF0C\u4E0D\u6309\u65E5\u8FB0",
      note: "\u6708\u5EFA\u7BA1\u4E00\u6708\u4E4B\u6743\uFF0C\u56DB\u65F6\u65FA\u8870\u662F\u5B83\u7684\u4E8B\uFF1B\u65E5\u8FB0\u7BA1\u4E00\u65E5\u4E4B\u4EE4\uFF0C\u4F5C\u7528\u662F\u751F\u514B\u51B2\u5408\uFF0C\u4E0D\u53E6\u7ACB\u65FA\u8870\u6863\u3002\u4E24\u8005\u6DF7\u5224\u4F1A\u8BA9\u540C\u4E00\u723B\u51FA\u73B0\u4E24\u4E2A\u4E92\u76F8\u77DB\u76FE\u7684\u65FA\u8870\u3002\u4E0E\u5947\u95E8\u5171\u7528 getSeasonalState\u3002",
      alternative: "\u53E6\u6709\u628A\u65E5\u8FB0\u4E5F\u6298\u6210\u65FA\u8870\u6863\u3001\u6216\u6309\u5341\u4E8C\u957F\u751F\u53D6\u65FA\u8870\u7684\u6D3E",
      implemented: true
    }
  };
  var LIUREN_RULINGS = {
    module: "liuren",
    cn: "\u5927\u516D\u58EC",
    sharedKeys: ["solarTermPrecision", "ziChuDayRollover"],
    monthGeneral: {
      key: "mid-qi-change",
      cn: "\u6708\u5C06\u53D6\u6708\u5EFA\u516D\u5408\uFF0C\u4EE5\u4E2D\u6C14\u6362\u5C06",
      note: "\u6B63\u6708\u5EFA\u5BC5\u2192\u4EA5\u5C06\u767B\u660E\uFF1B\u96E8\u6C34\u540E\u6362\u4EA5\u5C06\u3002\u7528\u8282\u6362\u5C06\u4F1A\u5DEE\u8FD1\u534A\u6708\u3002",
      alternative: "\u4EE5\u8282\u6362\u5C06"
    },
    shehai: {
      key: "clockwise-home-tally-by-type",
      cn: "\u6D89\u5BB3\u987A\u884C\u5F52\u5BB6\uFF1B\u4E0B\u8D3C\u4E0A\u6570\u53D7\u514B\u3001\u4E0A\u514B\u4E0B\u6570\u6240\u514B",
      note: "\u300A\u516D\u58EC\u5927\u5168\u300B\uFF1A\u300C\u6D89\u5BB3\u884C\u6765\u672C\u5BB6\u6B62\uFF0C\u8DEF\u9022\u591A\u514B\u4E3A\u7528\u53D6\u3002\u5B5F\u6DF1\u4EF2\u6D45\u5B63\u5F53\u4F11\uFF0C\u590D\u7B49\u67D4\u8FB0\u521A\u65E5\u5B9C\u3002\u300D\u81EA\u5929\u76D8\u652F\u6240\u4E58\u7684\u5730\u76D8\u4F4D\u987A\u884C\u81F3\u672C\u5BB6\uFF08\u884C\u6765\u672C\u5BB6\u6B62\uFF09\uFF0C\u6CBF\u9014\u8BA1\u514B\uFF08\u8DEF\u9022\u591A\u514B\u4E3A\u7528\u53D6\uFF09\uFF1B\u6DF1\u6D45\u76F8\u7B49\u5148\u53D6\u4E34\u56DB\u5B5F\u5730\u76D8\u4F4D\u8005\uFF08\u89C1\u673A\uFF09\u3001\u6B21\u53D6\u4E34\u56DB\u4EF2\u8005\uFF08\u5BDF\u5FAE\uFF09\u2014\u2014 \u770B\u7684\u662F\u6240\u4E34\u4E4B\u4F4D\u4E0D\u662F\u5019\u9009\u652F\u81EA\u8EAB\uFF1B\u5B5F\u4EF2\u7686\u4E0D\u80FD\u51B3\u5373\u300C\u590D\u7B49\u300D\uFF0C\u521A\u65E5\uFF08\u9633\u65E5\uFF09\u53D6\u5E72\u4E0A\u795E\u3001\u67D4\u65E5\uFF08\u9634\u65E5\uFF09\u53D6\u652F\u4E0A\u795E\uFF0C\u8BFE\u4F53\u62A5**\u590D\u7B49\u8BFE**\uFF0C\u4E0D\u518D\u6302\u89C1\u673A/\u5BDF\u5FAE\u4E4B\u540D\u3002\u53EA\u6570\u6240\u5386\u5730\u76D8\u4E4B\u652F\uFF0C\u4E0D\u53E6\u8BA1\u5BC4\u5BAB\u4E4B\u5E72 \u2014\u2014 \u539F\u6587\u672A\u53CA\uFF0C\u6545\u4E0D\u64C5\u8865\u3002",
      alternative: "\u76F4\u53D6\u5B5F\u4EF2\u5B63\uFF08\u4E0D\u5F52\u5BB6\uFF09/ \u517C\u8BA1\u6240\u5386\u5BAB\u4F4D\u5BC4\u5BAB\u5929\u5E72",
      direction: "clockwise"
    },
    maoxing: {
      key: "yang-looks-up-yin-looks-down",
      cn: "\u6634\u661F\u9633\u4EF0\u9634\u4FEF\uFF1A\u9633\u65E5\u53D6\u5730\u76D8\u9149\u4E0A\u4E4B\u5929\u76D8\u795E\uFF0C\u9634\u65E5\u53D6\u5929\u76D8\u9149\u6240\u538B\u4E4B\u5730\u76D8\u652F",
      note: "\u300A\u516D\u58EC\u5927\u5168\u300B\uFF1A\u300C\u65E0\u9065\u65E0\u514B\u6634\u661F\u7A77\uFF0C\u9633\u4EF0\u9634\u4FEF\u9149\u4F4D\u4E2D\u3002\u521A\u65E5\u5148\u8FB0\u800C\u540E\u65E5\uFF0C\u67D4\u65E5\u5148\u65E5\u800C\u540E\u8FB0\u3002\u300D\u9633\u65E5\u864E\u89C6\u8F6C\u84EC\uFF08\u4E2D\u4F20\u652F\u4E0A\u795E\u3001\u672B\u4F20\u5E72\u4E0A\u795E\uFF09\uFF0C\u9634\u65E5\u51AC\u86C7\u63A9\u76EE\uFF08\u4E2D\u4F20\u5E72\u4E0A\u795E\u3001\u672B\u4F20\u652F\u4E0A\u795E\uFF09\u3002",
      alternative: "\u4E24\u5411\u53D6\u53CD\u7684\u4E00\u6D3E\uFF0C\u521D\u4F20\u5B8C\u5168\u4E0D\u540C",
      implemented: true
    },
    noble: {
      key: "geng-with-jia-wu",
      cn: "\u5929\u4E59\u8D35\u4EBA\u300C\u5E9A\u300D\u5F52\u7532\u620A\u5E9A\u4E00\u7EC4\uFF08\u663C\u4E11\u591C\u672A\uFF09\uFF0C\u8F9B\u72EC\u53D6\u5348\u5BC5",
      note: "\u53E3\u8BC0\u91CC\u5E9A\u5728\u9996\u672B\u4E24\u53E5\u90FD\u51FA\u73B0\uFF0C\u662F\u8FD9\u5F20\u8868\u552F\u4E00\u7684\u5206\u6B67\u5904\uFF1B\u4E0E\u7D2B\u5FAE\u9B41\u94BA\u8868\u53D6\u540C\u4E00\u6D3E\u3002",
      alternative: "\u300C\u5E9A\u8F9B\u9022\u864E\u9A6C\u300D\u6D3E\uFF1A\u5E9A\u5F52\u5348\u5BC5"
    },
    transmissionOrder: {
      key: "nine-gates-order",
      cn: "\u53D6\u4F20\u6B21\u7B2C\uFF1A\u8D3C\u514B\u2192\u6BD4\u7528\u2192\u6D89\u5BB3\u2192\u516B\u4E13\u2192\u9065\u514B\u2192\u522B\u8D23/\u6634\u661F",
      note: "\u516B\u4E13\u4E0D\u53D6\u9065\u514B\uFF0C\u6545\u5FC5\u987B\u5728\u9065\u514B\u4E4B\u524D\uFF1B\u4F0F\u541F/\u8FD4\u541F\u5148\u884C\u3002"
    },
    fuyin: {
      key: "fuyin-ziren-zixin",
      cn: "\u4F0F\u541F\u6709\u514B\u4F9D\u8D3C\u514B\uFF0C\u65E0\u514B\u9633\u65E5\u81EA\u4EFB\uFF08\u5E72\u4E0A\u795E\uFF09\u3001\u9634\u65E5\u81EA\u4FE1\uFF08\u652F\u4E0A\u795E\uFF09",
      note: "\u5929\u5730\u76D8\u91CD\u5408\u65F6\u4E8C\u4E09\u56DB\u8BFE\u4E0A\u4E0B\u540C\u652F\u5FC5\u65E0\u514B\uFF0C\u4E00\u8BFE\u662F\u65E5\u5E72\u5BF9\u5BC4\u5BAB\u652F\uFF1A\u4E59\u6728\u514B\u8FB0\u571F\u3001\u4E11\u571F\u514B\u7678\u6C34\uFF0C\u6545\u4E59\u7678\u4E24\u65E5\u4F0F\u541F\u6709\u514B\uFF0C\u4F9D\u8D3C\u514B\u53D6\u521D\u4F20\u3002\u4E2D\u672B\u4F20\u9012\u53D6\u5176\u5211\uFF1B\u81EA\u5211\u5219\u98A0\u5012\u65E5\u8FB0\u6539\u53D6\u53E6\u4E00\u4E0A\u795E\uFF0C\u4E2D\u4F20\u518D\u81EA\u5211\u5219\u672B\u4F20\u53D6\u51B2\u3002",
      alternative: "\u65E0 \u2014\u2014 \u300A\u516D\u58EC\u5927\u5168\u300B\u300C\u4F0F\u541F\u6709\u514B\u8FD8\u4E3A\u7528\uFF0C\u65E0\u514B\u521A\u5E72\u67D4\u53D6\u8FB0\u300D\u5404\u5BB6\u4E00\u81F4"
    },
    firstCourse: {
      key: "first-course-day-stem",
      cn: "\u7B2C\u4E00\u8BFE\u4EE5\u65E5\u5E72\u4E3A\u4E0B\u795E\uFF0C\u5BC4\u5BAB\u53EA\u7528\u4E8E\u53D6\u4E0A\u795E\uFF1B\u5224\u514B\u4EE5\u65E5\u5E72\u4E94\u884C\u8BBA",
      note: "\u5E72\u9633\u8BFE\u662F\u300C\u65E5\u5E72\u4E0E\u5E72\u4E0A\u795E\u300D\uFF1A\u4E59\u65E5\u5E72\u4E0A\u795E\u672A\uFF0C\u4E59\u6728\u514B\u672A\u571F\u4E3A\u4E0B\u8D3C\u4E0A\uFF1B\u5BC4\u5BAB\u8FB0\u53EA\u662F\u4E59\u5728\u5730\u76D8\u4E0A\u7684\u843D\u811A\u5904\u3002\u4E59\u4E01\u620A\u8F9B\u7678\u4E94\u5E72\u5BC4\u5BAB\u4E94\u884C\u4E0E\u672C\u5E72\u4E0D\u540C\uFF0C\u6B64\u524D\u6309\u5BC4\u5BAB\u5730\u652F\u4E94\u884C\u5224\u514B\uFF0C\u8FD9\u4E94\u79CD\u65E5\u5E72\u7684\u7B2C\u4E00\u8BFE\u514B\u5E94\u6574\u5C42\u9519\u3002\u5916\u90E8\u4F8B\u8BFE\uFF08\u4E01\u4E11\u65E5\u5B50\u65F6\u7533\u5C06\uFF09\uFF1A\u6B63\u89E3\u5143\u9996\u8BFE\u521D\u4F20\u5DF3\uFF0C\u65E7\u7B97\u6CD5\u6392\u6210\u6D89\u5BB3\u8BFE\u521D\u4F20\u536F\u3002",
      alternative: "\u65E0 \u2014\u2014 \u56DB\u8BFE\u4EE5\u65E5\u5E72\u4E3A\u4E0B\u5404\u5BB6\u4E00\u81F4\uFF0C\u5BC4\u5BAB\u4ECE\u4E0D\u53C2\u4E0E\u5224\u514B",
      implemented: true
    },
    transmissionRelative: {
      key: "day-stem-as-self",
      cn: "\u4E09\u4F20\u4E0E\u56DB\u8BFE\u4E0A\u795E\u7684\u516D\u4EB2\u4EE5\u65E5\u5E72\u4E3A\u6211",
      note: "\u516D\u723B\u4EE5\u672C\u5BAB\u4E94\u884C\u4E3A\u6211\uFF08\u89C1 liuyao \u7684 ben-gong-as-self\uFF09\uFF0C\u4E24\u8005\u5224\u636E\u4E0D\u540C\uFF0C\u4E0D\u8981\u4E92\u76F8\u4EE3\u5165\u3002",
      alternative: "\u65E0 \u2014\u2014 \u6B64\u6761\u662F\u4E3A\u4E0E\u516D\u723B\u5BF9\u7167\u800C\u7ACB"
    }
  };
  var QIMEN_RULINGS = {
    module: "qimen",
    cn: "\u5947\u95E8\u9041\u7532",
    sharedKeys: ["solarTermPrecision", "ziChuDayRollover"],
    bureau: {
      key: "chaibu",
      cn: "\u62C6\u8865\u6CD5\u5B9A\u5C40\uFF1A\u81EA\u5360\u65E5\u5411\u524D\u53D6\u6700\u8FD1\u7684\u7532\u5DF1\u7B26\u5934\uFF0C\u6309\u7B26\u5934\u5730\u652F\u5B9A\u4E0A\u4E2D\u4E0B\u5143\uFF0C\u4E0D\u7F6E\u95F0",
      note: "\u5B50\u5348\u536F\u9149\u4E3A\u4E0A\u5143\u7B26\u5934\u3001\u5BC5\u7533\u5DF3\u4EA5\u4E3A\u4E2D\u5143\u3001\u8FB0\u620C\u4E11\u672A\u4E3A\u4E0B\u5143\u3002**\u4E00\u4E2A\u8282\u6C14\u5185\u4E09\u5143\u51FA\u73B0\u975E\u300C\u4E0A\u2192\u4E2D\u2192\u4E0B\u300D\u7684\u6B21\u5E8F\u662F\u62C6\u8865\u6CD5\u7684\u6B63\u5E38\u5F62\u6001\uFF0C\u4E0D\u662F\u9519**\uFF1A\u7B26\u5934\u5341\u4E94\u65E5\u4E00\u5468\u800C\u4EA4\u8282\u65E5\u9010\u5E74\u6F02\u79FB\uFF0C\u4E24\u8005\u5BF9\u4E0D\u9F50 \u2014\u2014 \u4EA4\u8282\u540E\u5934\u4E00\u6BB5\u90A3\u4E2A\u5143\u4E0D\u8DB3\u4E94\u65E5\u53EB\u300C\u62C6\u300D\uFF0C\u672C\u8282\u6C14\u672B\u5C3E\u4F59\u4E0B\u7684\u4E24\u4E09\u65E5\u8865\u56DE\u88AB\u62C6\u6389\u7684\u90A3\u4E00\u5143\u53EB\u300C\u8865\u300D\uFF0C\u5B9E\u9645\u6392\u51FA\u300C\u6B8B\u4E2D\u2014\u4E0B\u2014\u4E0A\u2014\u8865\u4E2D\u300D\u4E00\u7C7B\u5F62\u6001\u3002\u53E4\u7C4D\u4F8B\u8BC1\uFF1A\u590F\u81F3\u8282\u5185\u5148\u7528\u4E09\u5929\u591A\u4E2D\u5143\u9634\u4E09\u5C40\u3001\u518D\u4E94\u5929\u4E0B\u5143\u9634\u516D\u5C40\u3001\u518D\u4E94\u5929\u4E0A\u5143\u9634\u4E5D\u5C40\u3001\u6700\u540E\u8865\u7528\u4E2D\u5143\u9634\u4E09\u5C40\u4E24\u5929\u591A\uFF0C\u4E0E\u672C\u8868\u590F\u81F3 [9,3,6] \u4E00\u81F4\u3002\u6309\u8DDD\u4EA4\u8282\u65E5\u6570\u5B9A\u5143\u65E2\u4E0D\u662F\u62C6\u8865\u4E5F\u4E0D\u662F\u7F6E\u95F0\uFF0C\u66FE\u636E\u300C\u6B21\u5E8F\u9519\u4E71\u300D\u8BEF\u6539\u8FC7\u4E00\u6B21\uFF0C\u5DF2\u6539\u56DE\u3002",
      alternative: "\u7F6E\u95F0\u6CD5\uFF08\u540C\u6837\u7528\u7B26\u5934\u5B9A\u5143\uFF0C\u4F46\u628A\u7B26\u5934\u914D\u5230\u5B83\u6240\u9886\u8D77\u7684\u8282\u6C14\uFF0C\u8D85\u795E\u6EE1\u4E5D\u65E5\u7F6E\u95F0\u5C40\uFF09/ \u8305\u5C71\u6CD5",
      implemented: true
    },
    plate: {
      key: "zhuanpan",
      cn: "\u8F6C\u76D8\u6CD5\u6392\u5929\u76D8\u4E5D\u661F\u516B\u95E8\u516B\u795E",
      alternative: "\u98DE\u76D8\u6CD5"
    },
    centerPalace: {
      key: "center-lodge-kun",
      cn: "\u4E2D\u4E94\u5BAB\u5BC4\u5764\u4E8C\uFF1B\u516B\u95E8\u516B\u795E\u4E0D\u5165\u4E2D\u5BAB",
      note: "\u5929\u79BD\u5BC4\u5764\u4E8C\u968F\u5929\u82AE\u3002\u65EC\u9996\u9041\u4EEA\u843D\u4E2D\u4E94\u5BAB\u65F6**\u503C\u7B26\u661F\u4E3A\u5929\u79BD**\uFF08\u5BC4\u5764\u4E8C\u884C\u4E8B\uFF09\uFF0C\u4E0D\u662F\u5764\u4E8C\u7684\u5929\u82AE \u2014\u2014\u503C\u7B26\u661F\u53D6\u7684\u662F\u9041\u4EEA\u672C\u5BAB\u4E4B\u661F\uFF0C\u5BC4\u5BAB\u53EA\u5F71\u54CD\u5B83\u5728\u54EA\u4E00\u683C\u884C\u4E8B\u3002"
    },
    zhishiFlight: {
      key: "zhishi-luoshu-order",
      cn: "\u503C\u4F7F\u95E8\u81EA\u503C\u7B26\u5BAB\u6309\u4E5D\u5BAB\u6570\u5E8F\u9633\u987A\u9634\u9006\u98DE\u5230\u65F6\u8FB0\u65EC\u5E8F\uFF0C\u843D\u4E2D\u4E94\u5BC4\u5764\u4E8C",
      note: "\u300C\u503C\u4F7F\u987A\u9006\u9041\u5BAB\u53BB\u300D\uFF1A\u7532\u5B50\u65F6\u5728\u503C\u7B26\u5BAB\uFF0C\u4E4B\u540E\u6309\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\uFF08\u9633\u9041\uFF09\u6216\u4E5D\u516B\u4E03\u516D\u4E94\u56DB\u4E09\u4E8C\u4E00\uFF08\u9634\u9041\uFF09\u9010\u65F6\u8FB0\u4E00\u5BAB\uFF1B\u65EC\u9996\u9041\u4EEA\u843D\u4E2D\u4E94\u5219\u81EA\u4E94\u8D77\u6570\u3002\u4E5D\u661F\u968F\u503C\u7B26\u5728\u516B\u5BAB\u73AF\u4E0A\u8F6C\uFF08\u8F6C\u76D8\u6CD5\uFF09\uFF0C\u503C\u4F7F\u95E8\u5374\u662F\u6309\u5BAB\u6570\u98DE\u7684\uFF0C\u4E24\u8005\u4E0D\u662F\u540C\u4E00\u6761\u89C4\u5219\u3002\u6B64\u524D\u628A\u503C\u4F7F\u4E5F\u653E\u5230\u516B\u5BAB\u73AF\u4E0A\u8F6C\uFF0C\u9633\u9041\u4E00\u5C40\u4E59\u4E11\u65F6\u843D\u826E\u516B\u800C\u975E\u5764\u4E8C\uFF0C\u4E00\u65EC\u5341\u4E2A\u65F6\u8FB0\u53EA\u6709\u7532\u5B50\u3001\u4E19\u5BC5\u4E24\u4E2A\u5DE7\u5408\u76F8\u540C\u3002\u516B\u95E8\u6574\u4F53\u968F\u503C\u4F7F\u95E8\u5728\u516B\u5BAB\u73AF\u4E0A\u8F6C\u8FD9\u4E00\u6B65\u4E0D\u53D8\u3002",
      alternative: "\u65E0 \u2014\u2014 \u8F6C\u76D8\u6D3E\u901A\u884C\u6559\u6750\u503C\u4F7F\u6309\u4E5D\u5BAB\u6570\u5E8F\u98DE\u3001\u4E2D\u4E94\u5BC4\u5764\u4E8C\uFF0C\u5404\u5BB6\u4E00\u81F4",
      implemented: true
    },
    eightGods: {
      key: "modern-baihu-xuanwu",
      cn: "\u516B\u795E\u7B2C\u4E94\u7B2C\u516D\u4F4D\u53D6\u767D\u864E\u3001\u7384\u6B66\uFF08\u73B0\u4EE3\u901A\u884C\u7B80\u5316\u6D3E\uFF09",
      note: "\u53E4\u6CD5\u9633\u9041\u7528\u52FE\u9648\u3001\u6731\u96C0\uFF0C\u9634\u9041\u624D\u7528\u767D\u864E\u3001\u7384\u6B66\uFF1B\u987A\u9006\u5E03\u7684\u7B97\u6CD5\u4E24\u6D3E\u76F8\u540C\uFF0C\u53EA\u6709\u540D\u76EE\u4E0D\u540C\u3002",
      alternative: "\u53E4\u6CD5\uFF1A\u9633\u9041\u52FE\u9648\u3001\u6731\u96C0"
    },
    stemTomb: {
      key: "wuxing-tomb-treasury",
      cn: "\u5341\u5E72\u5165\u5893\u6309\u4E94\u884C\u5893\u5E93\uFF1A\u6728\u5893\u5764\u4E8C\u3001\u706B\u571F\u5893\u4E7E\u516D\u3001\u91D1\u5893\u826E\u516B\u3001\u6C34\u5893\u5DFD\u56DB",
      note: "\u8868\u5728 constants/qimen.js \u7684 STEM_TOMB_PALACE\uFF0C\u6362\u6D3E\u53EA\u6539\u90A3\u5F20\u8868\u3002",
      alternative: "\u9634\u5E72\u5404\u81EA\u9006\u884C\u53D6\u5893\uFF08\u5982\u4E59\u5893\u620C\uFF09\uFF0C\u843D\u5BAB\u4E0D\u540C"
    },
    gatePo: {
      key: "gate-controls-palace",
      cn: "\u95E8\u8FEB\uFF1D\u95E8\u514B\u5BAB\uFF1B\u53CD\u5411\u7684\u5BAB\u514B\u95E8\u4E3A\u95E8\u5236\uFF08isGateZhi\uFF09",
      note: "\u9010\u95E8\u6838\u5BF9\u7684\u95E8\u8FEB\u6E05\u5355\uFF1A\u4F24\u95E8/\u675C\u95E8\uFF08\u6728\uFF09\u843D\u826E\u516B\u3001\u5764\u4E8C\uFF08\u571F\uFF09\uFF1B\u5F00\u95E8/\u60CA\u95E8\uFF08\u91D1\uFF09\u843D\u9707\u4E09\u3001\u5DFD\u56DB\uFF08\u6728\uFF09\uFF1B\u4F11\u95E8\uFF08\u6C34\uFF09\u843D\u79BB\u4E5D\uFF08\u706B\uFF09\uFF1B\u666F\u95E8\uFF08\u706B\uFF09\u843D\u4E7E\u516D\u3001\u5151\u4E03\uFF08\u91D1\uFF09\uFF1B\u751F\u95E8/\u6B7B\u95E8\uFF08\u571F\uFF09\u843D\u574E\u4E00\uFF08\u6C34\uFF09\u3002\u6B64\u524D\u53D6\u7684\u662F\u53CD\u5411\uFF0C\u5E76\u628A\u300C\u5F00\u95E8\u843D\u79BB\u4E5D\u5BAB\u300D\u5F53\u7ECF\u5178\u4F8B\u8BC1 \u2014\u2014 \u5F00\u95E8\u5C5E\u91D1\u3001\u79BB\u4E5D\u5C5E\u706B\uFF0C\u90A3\u662F\u5BAB\u514B\u95E8\u5373\u95E8\u5236\uFF0C\u4E0D\u662F\u95E8\u8FEB\u3002",
      alternative: "\u65E0 \u2014\u2014 \u516B\u95E8\u95E8\u8FEB\u6E05\u5355\u5404\u5BB6\u4E00\u81F4\uFF0C\u65B9\u5411\u4E0D\u662F\u6D41\u6D3E\u95EE\u9898",
      implemented: true
    },
    seasonalState: {
      key: "month-branch-wang-xiang",
      cn: "\u516B\u95E8\u4E5D\u661F\u7684\u65FA\u76F8\u4F11\u56DA\u6B7B\u6309\u6708\u4EE4\uFF08\u8282\u6C14\u6708\u652F\uFF09\u4E94\u884C\u5224",
      note: "\u4E0E\u6708\u4EE4\u540C\u7C7B\u8005\u65FA\u3001\u6708\u4EE4\u6240\u751F\u8005\u76F8\u3001\u751F\u6708\u4EE4\u8005\u4F11\u3001\u514B\u6708\u4EE4\u8005\u56DA\u3001\u6708\u4EE4\u6240\u514B\u8005\u6B7B\u3002\u5224\u636E\u65E0\u6D41\u6D3E\u5206\u6B67\uFF0C\u4E0E\u516D\u723B\u5171\u7528 ganzhi.service \u7684 getSeasonalState\u3002",
      alternative: "\u6309\u8282\u6C14\u4E09\u5019\u7EC6\u5206\u65FA\u76F8\uFF0C\u6216\u6309\u56DB\u7ACB\u524D\u5341\u516B\u65E5\u5F52\u571F\u65FA",
      implemented: true
    },
    patterns: {
      key: "not-implemented",
      cn: "\u683C\u5C40\u547D\u540D\u4E0D\u5B9E\u73B0",
      implemented: false,
      note: "\u9752\u9F99\u8FD4\u9996\u3001\u98DE\u9E1F\u8DCC\u7A74\u7B49\u5C5E\u65AD\u8BED\u5C42\u3002\u4F46\u683C\u5C40\u6240\u4F9D\u636E\u7684\u5173\u7CFB\u91CF\uFF08\u95E8\u8FEB\u3001\u5165\u5893\u3001\u51FB\u5211\u3001\u65EC\u7A7A\u3001\u9A7F\u9A6C\u3001\u5E72\u652F\u4E0E\u661F\u95E8\u5BAB\u7684\u751F\u514B\uFF09\u4E00\u5F8B\u7ED9\u51FA \u2014\u2014 \u90A3\u4E9B\u662F\u5BA2\u89C2\u4E8B\u5B9E\uFF0C\u4E0D\u662F\u5409\u51F6\u5224\u65AD\u3002"
    }
  };
  var BAZHAI_RULINGS = {
    module: "bazhai",
    cn: "\u516B\u5B85",
    /** 本模块吃共用时间口径的哪些键（避免无关 shared 噪音）。 */
    sharedKeys: ["solarTermPrecision"],
    lifeTrigramYear: {
      key: "lichun-year",
      cn: "\u516B\u5B85\u5B9A\u5E74\u4EE5\u7ACB\u6625\u4E3A\u754C",
      alternative: "\u4EE5\u5143\u65E6\u4E3A\u754C"
    },
    younian: {
      key: "flip-sequence",
      cn: "\u6E38\u5E74\u7531\u53D8\u723B\u5E8F\u5217\u63A8\u51FA\uFF0C\u4E0D\u67E5 8\xD78 \u8868",
      sequence: [3, 2, 1, 2, 3, 2, 1, 2]
    },
    houseTrigram: {
      key: "sitting-mountain-trigram",
      cn: "\u5B85\u5366\u7531\u5750\u5C71\u5F52\u5366\uFF0C\u4E8C\u5341\u56DB\u5C71\uFF08\u540415\xB0\uFF09\u5F52\u5230\u516B\u5366\uFF08\u540445\xB0\uFF09",
      note: "\u5750\u5C71\u6536\u5366\u540D / \u4E8C\u5341\u56DB\u5C71 / \u65B9\u4F4D\u540D /\u300C\u5B50\u5C71\u5348\u5411\u300D\u56DB\u79CD\u5199\u6CD5\uFF1B\u8BA4\u4E0D\u51FA\u6807 unresolved \u4E0D\u731C\u3002\u517C\u5411\uFF08\u9A91\u4E24\u5C71\u4EA4\u754C\uFF09\u4E0D\u5728\u516B\u5B85\u8BA8\u8BBA\u8303\u56F4 \u2014\u2014 \u90A3\u662F\u7384\u7A7A\u7684\u4E8B\u3002",
      alternative: "\u4EE5\u95E8\u5B9A\u5B85\u3001\u4EE5\u9AD8\u5927\u65B9\u5B9A\u5B85\u7B49\u6D3E"
    }
  };
  var ALMANAC_RULINGS = {
    module: "almanac",
    cn: "\u62E9\u5409",
    /** 历注按日给出、无时刻可比，故不挂「交节精确到分」——那一条对择吉名不副实。 */
    sharedKeys: [],
    dayGranularity: {
      key: "lichun-day-inclusive",
      cn: "\u5386\u6CE8\u6309\u65E5\uFF1A\u7ACB\u6625\u5F53\u65E5\u6574\u65E5\u5F52\u65B0\u5E74\uFF0C\u5E74\u67F1\u4E0E\u65B9\u4F4D\u715E\u540C\u4E00\u5224\u6CD5",
      note: "\u62E9\u5409\u8F93\u5165\u53EA\u6709\u5E74\u6708\u65E5\uFF0C\u4EA4\u8282\u65F6\u523B\u65E0\u4ECE\u6BD4\u8F83\u3002\u5E74\u67F1\uFF08getYearInGanZhiByLiChun\uFF09\u4E0E\u65B9\u4F4D\u715E\u7684\u7ACB\u6625\u5E74\u90FD\u6309\u300C\u7ACB\u6625\u5F53\u65E5\u5373\u65B0\u5E74\u300D\u5224\uFF0C\u540C\u4E00\u54CD\u5E94\u91CC\u4E0D\u4F1A\u51FA\u73B0\u592A\u5C81\u6309\u65B0\u5E74\u3001\u7D2B\u767D\u6309\u65E7\u5E74\u7684\u4E24\u5957\u5E74\u3002\u8981\u5230\u5206\u7684\u7ACB\u6625\u5224\u5B9A\u7528\u516B\u5B85\uFF08\u7ED9 birthHour\uFF09\u6216\u516B\u5B57\u3002",
      alternative: "\u6309\u4EA4\u8282\u65F6\u523B\uFF1A\u7ACB\u6625\u5F53\u5929\u4EA4\u8282\u524D\u7684\u65F6\u523B\u4ECD\u5C5E\u65E7\u5E74\uFF08\u9700\u8981\u65F6\u523B\u8F93\u5165\uFF0C\u62E9\u5409\u6CA1\u6709\uFF09",
      implemented: true
    },
    almanacSource: {
      key: "lunar-javascript-almanac",
      cn: "\u5386\u6CE8\uFF08\u8BBA\u65E5/\u8BBA\u65F6\u4E24\u5C42\uFF09\u59D4\u6258 lunar-javascript\uFF0C\u672C\u5F15\u64CE\u53EA\u7EC4\u7ED3\u6784",
      note: "\u5EFA\u9664\u3001\u503C\u5BBF\u3001\u5B9C\u5FCC\u3001\u5409\u795E\u51F6\u715E\u3001\u5F6D\u7956\u7B49\u4E0D\u81EA\u9020\u8868\uFF1B\u8BBA\u65B9\u90A3\u4E00\u5C42\u662F\u672C\u5F15\u64CE\u81EA\u7B97\u7684\uFF0C\u89C1\u4E0B\u4E24\u6761\u3002"
    },
    directionsYear: {
      key: "lichun-year-directions",
      cn: "\u65B9\u4F4D\u715E\uFF08\u592A\u5C81\u3001\u5C81\u7834\u3001\u4E09\u715E\u3001\u7D2B\u767D\uFF09\u4EE5\u7ACB\u6625\u4E3A\u754C\uFF0C\u4E0E\u5E74\u67F1\u540C\u754C",
      note: "\u6B63\u6708\u521D\u4E00\u5230\u7ACB\u6625\u4E4B\u95F4\uFF0C\u65B9\u4F4D\u715E\u4ECD\u5C5E\u4E0A\u4E00\u5E74\u3002",
      alternative: "\u6625\u8282\u6362\u5E74\uFF08\u7ACB\u6625\uFF5E\u6625\u8282\u7A97\u53E3\u4F1A\u7ED9\u51FA\u4E0A\u4E00\u5E74\u7684\u65B9\u4F4D\u715E\uFF09"
    },
    nineStar: {
      key: "computed-center-star",
      cn: "\u6D41\u5E74\u7D2B\u767D\u5165\u4E2D\u661F\u6309\u516C\u5F0F\u7B97\uFF0C\u4E0D\u67E5\u8868",
      note: "\u4E0B\u5143\u81EA 1984 \u7532\u5B50\u4E03\u8D64\u5165\u4E2D\u8D77\u9010\u5E74\u9000\u4E00\uFF1A7 \u2212 ((\u5E74 \u2212 1984) mod 9)\u3002\u624B\u6284\u7684\u6D41\u5E74\u7D2B\u767D\u8868\u6781\u6613\u6574\u4F53\u9519\u4F4D\u4E00\u5E74\uFF0C\u4E14\u9519\u4E86\u4E0D\u62A5\u9519\u3002",
      alternative: "\u67E5\u8868\uFF08\u5BF9\u6807\u7684\u4E00\u4E2A\u516C\u5F00\u9879\u76EE\u6574\u8868\u9519\u4F4D\u4E00\u5E74\uFF09"
    }
  };
  var NAME_RULINGS = {
    module: "name",
    cn: "\u59D3\u540D\u4E94\u683C",
    sharedKeys: [],
    nameStrokes: {
      key: "caller-provides-strokes",
      cn: "\u7B14\u753B\u7531\u8C03\u7528\u65B9\u63D0\u4F9B",
      note: "\u5F15\u64CE\u4E0D\u5185\u7F6E\u5EB7\u7199/\u7B80\u4F53\u5B57\u5178\u3002"
    },
    nameGrids: {
      key: "wuge-standard",
      cn: "\u5355\u59D3\u5929\u683C+1\u3001\u5355\u540D\u5730\u683C+1\u3001\u4EBA\u683C\u53D6\u59D3\u672B+\u540D\u9996\uFF0C\u5916\u683C=\u5929+\u5730\u2212\u4EBA",
      note: "\u590D\u59D3\u5929\u683C\u53D6\u4E24\u5B57\u4E4B\u548C\uFF08\u4E0D\u52A0\u4E00\uFF09\u3001\u53CC\u540D\u5730\u683C\u53D6\u4E24\u5B57\u4E4B\u548C\uFF08\u4E0D\u52A0\u4E00\uFF09\uFF1B\u603B\u683C\u4E3A\u5168\u90E8\u7B14\u753B\u4E4B\u548C\uFF1B\u5916\u683C = \u5929\u683C + \u5730\u683C \u2212 \u4EBA\u683C\uFF08\u5355\u59D3\u5355\u540D\u6052\u4E3A 2\uFF0C\u5355\u59D3\u53CC\u540D = \u540D\u672B+1\uFF0C\u590D\u59D3\u5355\u540D = \u59D3\u9996+1\uFF0C\u590D\u59D3\u53CC\u540D = \u59D3\u9996+\u540D\u672B\uFF09\u3002",
      alternative: "\u65E7\u5F0F\u5916\u683C total \u2212 human + 1\uFF08\u5355\u59D3\u5355\u540D\u4E0E\u590D\u59D3\u53CC\u540D\u4F1A\u504F\u4E00\u6863\uFF09"
    }
  };
  var ICHING_RULINGS = {
    module: "iching",
    cn: "\u5468\u6613\u8D77\u5366",
    sharedKeys: ["lateZiDayRollover"],
    method: {
      key: "meihua",
      cn: "\u6885\u82B1\u6613\u6570",
      note: "\u5148\u5929\u6570\u4E7E1\u51512\u79BB3\u97074\u5DFD5\u574E6\u826E7\u57648\u3002"
    },
    timeCast: {
      key: "year-zhi-lunar-month-day-hour-zhi",
      cn: "\u65F6\u95F4\u8D77\u5366\u7528\u5E74\u652F\u5E8F\u6570+\u519C\u5386\u6708\u65E5+\u65F6\u652F\u5E8F\u6570",
      note: "\u5206\u949F\u4E0D\u5165\u5366\uFF1B\u52A8\u723B\u552F\u4E00\uFF08\u5E74\u652F\u6570+\u519C\u5386\u6708+\u519C\u5386\u65E5+\u65F6\u652F\u6570\u4E4B\u548C\u9664\u516D\uFF09\u3002\u5E74\u652F\u4EE5**\u519C\u5386\u6B63\u6708\u521D\u4E00**\u4E3A\u754C\uFF08\u53D6 lunar \u5E74\u652F\uFF09\uFF0C\u7ACB\u6625\u540E\u6625\u8282\u524D\u4ECD\u7528\u65E7\u5E74\u652F\u3002",
      alternative: "\u516C\u5386\u5E74\u6574\u6570\u5165\u5366 / \u53D6\u5206\u5165\u5361\uFF08\u9519\u8BEF\u65E7\u5B9E\u73B0\uFF09/ \u5E74\u652F\u4EE5\u7ACB\u6625\u4E3A\u754C"
    },
    numberCast: {
      key: "first-upper-second-lower-sum-mod6",
      cn: "\u4E09\u6570\u8D77\u5366\uFF1A\u4E00\u6570\u9664\u516B\u53D6\u4E0A\u5366\u3001\u4E8C\u6570\u9664\u516B\u53D6\u4E0B\u5366\u3001\u4E09\u6570\u4E4B\u548C\u9664\u516D\u53D6\u52A8\u723B",
      note: "\u4F59\u96F6\u53D6\u6EE1\u6570\uFF088 \u6216 6\uFF09\u3002\u8F93\u5165\u987B\u4E3A\u6B63\u6574\u6570\u3002",
      alternative: "\u7B2C\u4E09\u6570\u5355\u72EC\u9664\u516D\u53D6\u52A8\u723B",
      implemented: true
    },
    leapMonth: {
      key: "leap-to-base-month",
      cn: "\u95F0\u6708\u5F52\u672C\u6708\uFF08\u4E0E\u7D2B\u5FAE\u540C\uFF09"
    },
    scripture: {
      key: "wikisource-zh-hans",
      cn: "\u5366\u8F9E\u3001\u723B\u8F9E\u3001\u5927\u8C61\u4F20\u7167\u5F55\u7EF4\u57FA\u6587\u5E93\u300A\u5468\u6613\u300B\uFF0C\u53D6\u5176 zh-hans \u7B80\u4F53\u8F6C\u6362",
      note: "\u7ECF\u6587\u662F**\u539F\u59CB\u6587\u732E**\uFF0C\u4E0E\u62E9\u5409\u7167\u5F55\u901A\u4E66\u6761\u76EE\u540C\u4E00\u6027\u8D28 \u2014\u2014 \u5C5E\u4E8E\u5F15\u64CE\u8BE5\u7ED9\u7684\u539F\u6599\uFF0C\u4E0D\u662F\u65AD\u8BED\u3002\u7531 scripts/fetch-zhouyi.mjs \u6293\u53D6\u751F\u6210 data/zhouyiText.js\uFF0C\u53EF\u91CD\u8DD1\u590D\u73B0\uFF1B\u4E0D\u51ED\u8BB0\u5FC6\u5F55\u5165 \u2014\u2014 384 \u6761\u723B\u8F9E\u9760\u5370\u8C61\u5199\uFF0C\u9519\u4E86\u4E0D\u4F1A\u62A5\u9519\u3002\u4E7E\u6709\u7528\u4E5D\u3001\u5764\u6709\u7528\u516D\uFF0C\u6545\u723B\u8F9E\u5171 386 \u6761\u3002\u300C\u8FD9\u4E00\u723B\u5BF9\u4F60\u8FD9\u4EF6\u4E8B\u610F\u5473\u7740\u4EC0\u4E48\u300D\u4ECD\u4E0D\u7ED9\u3002",
      alternative: "\u6362\u5E95\u672C\uFF08\u5982\u901A\u884C\u672C\u3001\u5E1B\u4E66\u672C\u3001\u7AF9\u7B80\u672C\uFF09\u53EA\u6539\u6293\u53D6\u811A\u672C\u7684\u9875\u540D\u4E0E\u89E3\u6790\u89C4\u5219",
      implemented: true
    }
  };
  var SYNASTRY_RULINGS = {
    module: "synastry",
    cn: "\u5408\u76D8",
    sharedKeys: ["lateZiDayRollover", "solarTermPrecision", "trueSolarTimeDefault"],
    focus: {
      key: "spouse-palace-ganzhi",
      cn: "\u4EE5\u65E5\u652F\uFF08\u592B\u59BB\u5BAB\uFF09\u5E72\u652F\u5173\u7CFB\u4E3A\u4E3B\uFF0C\u975E\u4E94\u884C\u7C97\u6BD4"
    },
    score: {
      key: "weighted-relations",
      cn: "score \u7531\u5BA2\u89C2\u5173\u7CFB\u52A0\u6743\u6298\u7B97\uFF0C\u4E0D\u662F\u65AD\u8BED",
      note: "\u6743\u91CD\u89C1 synastry.service WEIGHTS\uFF1Binsights \u53EA\u9648\u8FF0\u5173\u7CFB\u4E8B\u5B9E\u3002"
    }
  };
  var TAROT_RULINGS = {
    module: "tarot",
    cn: "\u5854\u7F57",
    sharedKeys: [],
    randomness: {
      key: "not-reproducible",
      cn: "\u9ED8\u8BA4\u62BD\u724C\u968F\u673A\u3001\u4E0D\u53EF\u590D\u73B0\uFF08\u7ED9\u4E86 seed \u624D\u786E\u5B9A\uFF0C\u89C1\u4E0B\u6761\uFF09",
      note: "\u4E0D\u7ED9 seed \u65F6\u8D70 Math.random\uFF0C\u4E0D\u5F97\u4F5C\u5E42\u7B49\u91CD\u8BD5\u6216\u56DE\u5F52\u57FA\u51C6\u3002\u7ED9 seed \u540E\u540C\u4E00 seed + \u540C\u4E00\u724C\u9635\u5FC5\u5F97\u540C\u4E00\u526F\u724C\u4E0E\u540C\u4E00\u7EC4\u6B63\u9006\uFF0C\u53EF\u7528\u4E8E\u56DE\u5F52\u6BD4\u5BF9\u3002"
    },
    seed: {
      key: "fnv1a-mulberry32",
      cn: "seed \u7528 FNV-1a \u54C8\u5E0C\u6210 32 \u4F4D\u6574\u6570\u540E\u5582 mulberry32",
      note: "\u7B97\u6CD5\u9489\u6B7B\u5728\u5B9E\u73B0\u91CC\uFF0C\u4E0D\u968F Node \u7248\u672C\u6216\u5E73\u53F0\u53D8 \u2014\u2014 \u5426\u5219\u300C\u53EF\u590D\u73B0\u300D\u53EA\u5728\u4E00\u53F0\u673A\u5668\u4E0A\u6210\u7ACB\u3002seed \u6536\u5B57\u7B26\u4E32\u6216\u6574\u6570\uFF0C\u56DE\u663E\u5728\u54CD\u5E94\u7684 seed \u5B57\u6BB5\uFF1B\u6D17\u724C\u4E0E\u6B63\u9006\u5171\u7528\u540C\u4E00\u6761\u968F\u673A\u6D41\uFF0C\u6545\u724C\u9635\u5F20\u6570\u4E0D\u540C\u7684\u4E24\u6B21\u62BD\u724C\u5373\u4F7F\u540C seed \u4E5F\u4E0D\u5171\u4EAB\u524D\u51E0\u5F20\u3002",
      implemented: true
    },
    reversalRate: {
      key: "reversal-0.5",
      cn: "\u9ED8\u8BA4\u9006\u4F4D\u6982\u7387 0.5\uFF08\u6B63\u9006\u7B49\u6743\uFF09",
      value: 0.5,
      note: "\u53EF\u4F20 reversalRate \u8986\u76D6\uFF1B0.3 \u65E7\u9ED8\u8BA4\u65E0\u51FA\u5904\u5DF2\u5E9F\u3002"
    },
    spreads: {
      key: "named-spreads-with-aliases",
      cn: "\u724C\u9635\uFF1ASingleCard / ThreeCard / CelticCross\uFF0C\u522B\u540D\u5F52\u4E00\u540E\u56DE\u663E\u771F\u5B9E\u540D",
      note: "\u672A\u77E5\u724C\u9635\u56DE\u9000 SingleCard\uFF0C\u5E76\u5728\u54CD\u5E94\u91CC\u6807 fallback\uFF0C\u907F\u514D\u9759\u9ED8\u5F53\u6210\u4E09\u5F20\u9635\u3002\u4F4D\u7F6E\u7684 label \u662F\u673A\u5668\u5951\u7EA6\uFF08\u82F1\u6587\u679A\u4E3E\uFF09\uFF0ClabelCn / meaningCn \u662F\u7ED9\u4EBA\u770B\u7684\u4E2D\u6587\u3002"
    },
    cardMetadata: {
      key: "derived-from-card-name",
      cn: "\u5927\u5C0F\u963F\u5361\u7EB3\u3001\u82B1\u8272\u3001\u5E8F\u4F4D\u3001\u82B1\u8272\u5143\u7D20\u7531 id \u4E0E\u724C\u540D\u63A8\u51FA\uFF0C\u4E0D\u9010\u5F20\u624B\u5199",
      note: "\u5927\u5C0F\u4E4B\u522B\u4EE5 id \u4E3A\u51C6\uFF080\u201321 \u4E3A\u5927\u963F\u5361\u7EB3\uFF09\u2014\u2014 \u9760 `X of Y` \u7684\u6B63\u5219\u4F1A\u628A\u547D\u8FD0\u4E4B\u8F6E\u5224\u6210\u5C0F\u724C\uFF1B\u82B1\u8272\u4E0E\u5E8F\u4F4D\u518D\u4ECE\u5C0F\u963F\u5361\u7EB3\u724C\u540D\u89E3\u6790\uFF0C\u89E3\u6790\u4E0D\u51FA\u76F4\u63A5\u629B\u9519\uFF0C\u4E0D\u53D1\u51FA\u6CA1\u6709\u82B1\u8272\u7684\u724C\u3002\u82B1\u8272\u5143\u7D20\u6309\u97E6\u7279\u7CFB\uFF1A\u6743\u6756\u706B\u3001\u5723\u676F\u6C34\u3001\u5B9D\u5251\u98CE\u3001\u661F\u5E01\u571F\u3002",
      implemented: true
    }
  };
  var ZODIAC_RULINGS = {
    module: "zodiac",
    cn: "\u897F\u6D0B\u661F\u5EA7",
    sharedKeys: [],
    content: {
      key: "static-sign-content",
      cn: "\u661F\u5EA7\u57FA\u7840\u4FE1\u606F\u4E3A\u9759\u6001\u5185\u5BB9\u8868\uFF0C\u975E\u7CBE\u5BC6\u63A8\u8FD0"
    },
    horoscope: {
      key: "engine-local-date-window",
      cn: "\u8FD0\u52BF\u533A\u95F4\u6309\u5F15\u64CE\u672C\u5730\u300C\u4ECA\u5929\u300D\u5207\u65E5/\u5468/\u6708\uFF0C\u8DE8\u5929\u53EF\u53D8",
      note: "\u5E26 horoscope \u65F6\u4E0D\u53EF\u5F53 deterministic \u56DE\u5F52\u57FA\u51C6\u3002"
    }
  };
  var RISING_RULINGS = {
    module: "rising",
    cn: "\u4E0A\u5347\u661F\u5EA7",
    sharedKeys: [],
    model: {
      key: "simplified-gmst-obliquity",
      cn: "\u7B80\u5316 GMST + \u9EC4\u8D64\u4EA4\u89D2\u6A21\u578B\uFF0C\u975E Swiss Ephemeris \u7EA7\u661F\u5386",
      note: "\u7ED3\u679C\u53EF\u590D\u73B0\uFF0C\u4F46\u4E0E\u4E13\u4E1A\u661F\u5386\u8F6F\u4EF6\u53EF\u80FD\u6709\u5206\u4F4D\u5DEE\uFF1B\u52FF\u9010\u5206\u5F3A\u6BD4\u5BF9\u3002"
    },
    input: {
      key: "lat-lon-tz-required",
      cn: "\u5FC5\u987B\u7ED9\u51FA\u751F\u65F6\u523B\u3001\u7ECF\u7EAC\u5EA6\u3001\u65F6\u533A\u504F\u79FB"
    }
  };
  var DAILY_RULINGS = {
    module: "daily",
    cn: "\u6D41\u65E5",
    sharedKeys: ["lateZiDayRollover"],
    dateSource: {
      key: "engine-today-only",
      cn: "\u65E5\u67F1\u6052\u53D6\u5F15\u64CE\u5F53\u65E5\uFF0C\u65E0\u65E5\u671F\u53C2\u6570",
      note: "not-reproducible\uFF1B\u8981\u53EF\u590D\u73B0\u5386\u6CE8\u7528 almanac --date\u3002"
    },
    personalization: {
      key: "optional-birth-ganzhi-score",
      cn: "\u7ED9\u5168\u51FA\u751F\u4FE1\u606F\u5219\u7ED3\u5408\u672C\u547D\u5E72\u652F\u5173\u7CFB\u8BA1\u5206\uFF0C\u5426\u5219\u53EA\u56DE\u65E5\u67F1"
    }
  };
  var ALL_MODULE_RULINGS = {
    bazi: BAZI_RULINGS,
    ziwei: ZIWEI_RULINGS,
    liuyao: LIUYAO_RULINGS,
    liuren: LIUREN_RULINGS,
    qimen: QIMEN_RULINGS,
    bazhai: BAZHAI_RULINGS,
    almanac: ALMANAC_RULINGS,
    name: NAME_RULINGS,
    iching: ICHING_RULINGS,
    synastry: SYNASTRY_RULINGS,
    tarot: TAROT_RULINGS,
    zodiac: ZODIAC_RULINGS,
    rising: RISING_RULINGS,
    daily: DAILY_RULINGS
  };
  var CAPABILITY_SCHOOL_MODULES = Object.keys(ALL_MODULE_RULINGS);
  var PACK_META = /* @__PURE__ */ new Set(["module", "cn", "sharedKeys"]);
  var SHARED_KEY_MAP = {
    lateZiDayRollover: "lateZi",
    ziChuDayRollover: "ziChu",
    solarTermPrecision: "solarTerm",
    trueSolarTimeDefault: "trueSolarTime"
  };
  var schoolPayload = (moduleKey) => {
    const mod = ALL_MODULE_RULINGS[moduleKey];
    if (!mod) return null;
    const rulings = {};
    Object.entries(mod).forEach(([name, entry]) => {
      if (PACK_META.has(name) || !entry || typeof entry !== "object" || !entry.key) return;
      rulings[name] = {
        key: entry.key,
        cn: entry.cn,
        ...entry.implemented === false ? { implemented: false } : {},
        ...entry.value !== void 0 ? { value: entry.value } : {},
        ...entry.strongAbove !== void 0 ? { strongAbove: entry.strongAbove, weakBelow: entry.weakBelow } : {},
        ...entry.primary !== void 0 ? { primary: entry.primary, middle: entry.middle, residual: entry.residual } : {},
        ...entry.direction ? { direction: entry.direction } : {}
      };
    });
    const shared = {};
    (mod.sharedKeys || []).forEach((sk) => {
      const short = SHARED_KEY_MAP[sk];
      if (short && SHARED_RULINGS[sk]) shared[short] = SHARED_RULINGS[sk].key;
    });
    return {
      module: mod.module,
      cn: mod.cn,
      boundary: ENGINE_BOUNDARY.key,
      ...Object.keys(shared).length ? { shared } : {},
      rulings
    };
  };
  var withSchool = (moduleKey, result) => {
    if (result == null) return result;
    const school = schoolPayload(moduleKey);
    if (!school) return result;
    return { ...result, school };
  };

  // backend/services/ganzhi.service.js
  var getXunkong = (stemOrGanzhi, branch) => {
    const ganzhi = branch ? `${stemOrGanzhi}${branch}` : stemOrGanzhi;
    const index = SEXAGENARY_CYCLE.indexOf(ganzhi);
    if (index === -1) return null;
    const decadeHead = SEXAGENARY_CYCLE[Math.floor(index / 10) * 10];
    return { decade: decadeHead, branches: XUNKONG_BY_DECADE[decadeHead] || [] };
  };
  var SEASONAL_STATES = [
    { key: "wang", cn: "\u65FA" },
    // 与月令同类
    { key: "xiang", cn: "\u76F8" },
    // 月令所生
    { key: "si", cn: "\u6B7B" },
    // 月令所克
    { key: "qiu", cn: "\u56DA" },
    // 克月令者
    { key: "xiu", cn: "\u4F11" }
    // 生月令者
  ];
  var getSeasonalState = (monthElement, targetElement) => {
    const monthIdx = ELEMENTS.indexOf(monthElement);
    const targetIdx = ELEMENTS.indexOf(targetElement);
    if (monthIdx === -1 || targetIdx === -1) return null;
    const offset = ((targetIdx - monthIdx) % 5 + 5) % 5;
    return { ...SEASONAL_STATES[offset], index: offset };
  };

  // backend/services/bazi.service.js
  var MONTH_BRANCH_MULTIPLIER = BAZI_RULINGS.monthBranchMultiplier.value;
  var STRONG_THRESHOLD = BAZI_RULINGS.strengthThresholds.strongAbove;
  var WEAK_THRESHOLD = BAZI_RULINGS.strengthThresholds.weakBelow;
  var FOLLOW_THRESHOLD = BAZI_RULINGS.specialPattern.followWeakBelow;
  var DOMINANT_THRESHOLD = BAZI_RULINGS.specialPattern.dominantAtLeast;
  var getElementRelation = (me, other) => {
    if (me === other) return "Same";
    const meIdx = ELEMENTS.indexOf(me);
    const otherIdx = ELEMENTS.indexOf(other);
    if (meIdx === -1 || otherIdx === -1) return "Unknown";
    if ((meIdx + 1) % 5 === otherIdx) return "Generates";
    if ((otherIdx + 1) % 5 === meIdx) return "GeneratedBy";
    if ((meIdx + 2) % 5 === otherIdx) return "Controls";
    if ((otherIdx + 2) % 5 === meIdx) return "ControlledBy";
    return "Unknown";
  };

  // backend/services/jieqi.service.js
  var PINYIN_ALIAS = {
    DA_XUE: "\u5927\u96EA",
    DONG_ZHI: "\u51AC\u81F3",
    XIAO_HAN: "\u5C0F\u5BD2",
    DA_HAN: "\u5927\u5BD2",
    LI_CHUN: "\u7ACB\u6625",
    YU_SHUI: "\u96E8\u6C34",
    JING_ZHE: "\u60CA\u86F0"
  };
  var MID_QI_NAMES = /* @__PURE__ */ new Set([
    "\u96E8\u6C34",
    "\u6625\u5206",
    "\u8C37\u96E8",
    "\u5C0F\u6EE1",
    "\u590F\u81F3",
    "\u5927\u6691",
    "\u5904\u6691",
    "\u79CB\u5206",
    "\u971C\u964D",
    "\u5C0F\u96EA",
    "\u51AC\u81F3",
    "\u5927\u5BD2"
  ]);
  var wallClock = (year, month, day, hour = 0, minute = 0, second = 0) => Number(year) * 1e10 + Number(month) * 1e8 + Number(day) * 1e6 + Number(hour) * 1e4 + Number(minute) * 100 + Number(second);
  var termFromSolar = (name, solar) => ({
    name,
    isMidQi: MID_QI_NAMES.has(name),
    at: {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      hour: solar.getHour(),
      minute: solar.getMinute(),
      second: solar.getSecond()
    },
    /** 东八区墙钟，不带偏移后缀 —— 它不是某个瞬时的 UTC 表示。 */
    iso: solar.toYmdHms(),
    key: wallClock(
      solar.getYear(),
      solar.getMonth(),
      solar.getDay(),
      solar.getHour(),
      solar.getMinute(),
      solar.getSecond()
    )
  });
  var tableAt = (year, month, day) => {
    const table = Solar.fromYmd(year, month, day).getLunar().getJieQiTable();
    return Object.entries(table).map(
      ([rawName, solar]) => termFromSolar(PINYIN_ALIAS[rawName] || rawName, solar)
    );
  };
  var collectTerms = (year, month, day) => {
    const merged = /* @__PURE__ */ new Map();
    [tableAt(year - 1, 6, 15), tableAt(year, month, day), tableAt(year + 1, 6, 15)].flat().forEach((term) => {
      if (!merged.has(term.key)) merged.set(term.key, term);
    });
    return [...merged.values()].sort((a, b) => a.key - b.key);
  };
  var resolveSolarTerm = ({ year, month, day, hour = 0, minute = 0 } = {}, { midQiOnly = false } = {}) => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (![y, m, d].every(Number.isFinite)) return null;
    const target = wallClock(y, m, d, Number(hour) || 0, Number(minute) || 0);
    const terms = collectTerms(y, m, d).filter((term) => !midQiOnly || term.isMidQi);
    let found = null;
    terms.forEach((term) => {
      if (term.key <= target) found = term;
    });
    if (!found) return null;
    const startSolar = Solar.fromYmd(found.at.year, found.at.month, found.at.day);
    const targetSolar = Solar.fromYmd(y, m, d);
    return {
      name: found.name,
      isMidQi: found.isMidQi,
      at: { ...found.at },
      iso: found.iso,
      /** 自交节当日起算的天数，交节当天为 0。定三元、算元内序数要用。 */
      daysSinceTerm: targetSolar.subtract(startSolar)
    };
  };
  var resolveLiChun = (year) => {
    const y = Number(year);
    if (!Number.isFinite(y)) return null;
    return collectTerms(y, 6, 15).find((term) => term.name === "\u7ACB\u6625" && term.at.year === y) || null;
  };
  var resolveLiChunYear = ({ year, month, day, hour = 0, minute = 0 } = {}) => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (![y, m, d].every(Number.isFinite)) return null;
    const lichun = resolveLiChun(y);
    if (!lichun) return null;
    return wallClock(y, m, d, Number(hour) || 0, Number(minute) || 0) >= lichun.key ? y : y - 1;
  };

  // backend/services/qimen.service.js
  var PALACE_CYCLE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  var stepPalace = (palace, step) => {
    const idx = PALACE_CYCLE.indexOf(palace);
    if (idx === -1) return null;
    return PALACE_CYCLE[((idx + step) % 9 + 9) % 9];
  };
  var OCTAGON = [1, 8, 3, 4, 9, 2, 7, 6];
  var lodgeCenter = (palace) => palace === 5 ? 2 : palace;
  var octIndex = (palace) => OCTAGON.indexOf(lodgeCenter(palace));
  var octStep = (palace, step) => {
    const idx = octIndex(palace);
    if (idx === -1) return null;
    return OCTAGON[((idx + step) % 8 + 8) % 8];
  };
  var STEM_ELEMENTS2 = {
    \u7532: "Wood",
    \u4E59: "Wood",
    \u4E19: "Fire",
    \u4E01: "Fire",
    \u620A: "Earth",
    \u5DF1: "Earth",
    \u5E9A: "Metal",
    \u8F9B: "Metal",
    \u58EC: "Water",
    \u7678: "Water"
  };
  var palaceOfBranch = (branch) => {
    const hit = Object.entries(PALACE_BRANCHES).find(([, branches]) => branches.includes(branch));
    return hit ? Number(hit[0]) : null;
  };
  var hourBranchIndex = (hour) => Math.floor((Number(hour) + 1) / 2) % 12;
  var MONTH_BRANCH_BY_JIEQI = {
    \u7ACB\u6625: "\u5BC5",
    \u96E8\u6C34: "\u5BC5",
    \u60CA\u86F0: "\u536F",
    \u6625\u5206: "\u536F",
    \u6E05\u660E: "\u8FB0",
    \u8C37\u96E8: "\u8FB0",
    \u7ACB\u590F: "\u5DF3",
    \u5C0F\u6EE1: "\u5DF3",
    \u8292\u79CD: "\u5348",
    \u590F\u81F3: "\u5348",
    \u5C0F\u6691: "\u672A",
    \u5927\u6691: "\u672A",
    \u7ACB\u79CB: "\u7533",
    \u5904\u6691: "\u7533",
    \u767D\u9732: "\u9149",
    \u79CB\u5206: "\u9149",
    \u5BD2\u9732: "\u620C",
    \u971C\u964D: "\u620C",
    \u7ACB\u51AC: "\u4EA5",
    \u5C0F\u96EA: "\u4EA5",
    \u5927\u96EA: "\u5B50",
    \u51AC\u81F3: "\u5B50",
    \u5C0F\u5BD2: "\u4E11",
    \u5927\u5BD2: "\u4E11"
  };
  var resolveJieQi = (year, month, day, hour = 0, minute = 0) => resolveSolarTerm({ year, month, day, hour, minute });
  var resolveFutou = (year, month, day) => {
    let cursor = Solar.fromYmd(year, month, day);
    for (let back = 0; back < 60; back += 1) {
      const ganzhi = cursor.getLunar().getDayInGanZhi();
      if (ganzhi[0] === "\u7532" || ganzhi[0] === "\u5DF1") {
        return { futou: ganzhi, daysSinceFutou: back, futouBranch: ganzhi[1] };
      }
      cursor = cursor.next(-1);
    }
    return null;
  };
  var resolveYuan = (year, month, day) => {
    const futou = resolveFutou(year, month, day);
    if (!futou) return null;
    const yuan = YUAN_BY_FUTOU_BRANCH[futou.futouBranch];
    if (yuan === void 0) return null;
    return { ...futou, yuan, yuanCn: YUAN_NAMES[yuan] };
  };
  var resolveJu = (year, month, day, hour = 0, minute = 0, dayForYuan = null) => {
    const jieqi = resolveJieQi(year, month, day, hour, minute);
    if (!jieqi) return null;
    const entry = JIEQI_JU[jieqi.name];
    if (!entry) return null;
    const yuanDay = dayForYuan || { year, month, day };
    const yuanInfo = resolveYuan(yuanDay.year, yuanDay.month, yuanDay.day);
    if (!yuanInfo) return null;
    return {
      jieqi: jieqi.name,
      // 交节时刻按东八区墙钟给出，不是某个瞬时的 UTC 表示，故不走 toISOString
      jieqiAt: jieqi.iso,
      jieqiDate: jieqi.iso.slice(0, 10),
      daysSinceJieQi: jieqi.daysSinceTerm,
      yang: entry.yang,
      dunCn: entry.yang ? "\u9633\u9041" : "\u9634\u9041",
      ju: entry.ju[yuanInfo.yuan],
      /** 本节气三元各自的局数，回显以便直接核对取的是哪一元。 */
      juByYuan: [...entry.ju],
      /** 定元依据：拆补法以符头地支定元，不按距交节的日数。 */
      yuanBasis: "futou-branch",
      ...yuanInfo
    };
  };
  var buildEarthPlate = ({ yang, ju }) => {
    const plate = {};
    YIQI_ORDER.forEach((gan, offset) => {
      const palace = stepPalace(ju, yang ? offset : -offset);
      plate[palace] = gan;
    });
    return plate;
  };
  var getXunShou = (ganzhi) => {
    const index = SEXAGENARY_CYCLE.indexOf(ganzhi);
    if (index === -1) return null;
    return SEXAGENARY_CYCLE[Math.floor(index / 10) * 10];
  };
  var getHourGanzhi = (dayStem, hour) => {
    const branchIdx = hourBranchIndex(hour);
    const startStemIndex = { \u7532: 0, \u5DF1: 0, \u4E59: 2, \u5E9A: 2, \u4E19: 4, \u8F9B: 4, \u4E01: 6, \u58EC: 6, \u620A: 8, \u7678: 8 }[dayStem];
    if (startStemIndex === void 0) return null;
    const stems = ["\u7532", "\u4E59", "\u4E19", "\u4E01", "\u620A", "\u5DF1", "\u5E9A", "\u8F9B", "\u58EC", "\u7678"];
    return `${stems[(startStemIndex + branchIdx) % 10]}${BRANCHES[branchIdx]}`;
  };
  var castQimenChart = ({ year, month, day, hour, minute = 0 }) => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    const h = Number(hour);
    const mi = Number(minute) || 0;
    if (![y, m, d, h].every(Number.isFinite)) return null;
    const dayCivil = resolveDayForHour(y, m, d, h);
    const juInfo = resolveJu(y, m, d, h, mi, dayCivil);
    if (!juInfo) return null;
    const lunar = Solar.fromYmd(dayCivil.year, dayCivil.month, dayCivil.day).getLunar();
    const dayGanzhi = lunar.getDayInGanZhi();
    const monthBranch = MONTH_BRANCH_BY_JIEQI[juInfo.jieqi] || null;
    const monthElement = BRANCHES_MAP[monthBranch]?.element || null;
    const hourGanzhi = getHourGanzhi(dayGanzhi[0], h);
    if (!hourGanzhi) return null;
    const earthPlate = buildEarthPlate(juInfo);
    const xunshou = getXunShou(hourGanzhi);
    const dunYi = XUNSHOU_TO_YI[xunshou];
    const zhifuPalace = Number(
      Object.keys(earthPlate).find((palace) => earthPlate[palace] === dunYi)
    );
    const hourStem = hourGanzhi[0];
    const effectiveStem = hourStem === "\u7532" ? dunYi : hourStem;
    const hourStemPalace = Number(
      Object.keys(earthPlate).find((palace) => earthPlate[palace] === effectiveStem)
    );
    const zhifuSeat = lodgeCenter(zhifuPalace);
    const hourStemSeat = lodgeCenter(hourStemPalace);
    const starShift = octIndex(hourStemSeat) - octIndex(zhifuSeat);
    const hourIndexInXun = SEXAGENARY_CYCLE.indexOf(hourGanzhi) - SEXAGENARY_CYCLE.indexOf(xunshou);
    const gateShift = juInfo.yang ? hourIndexInXun : -hourIndexInXun;
    const zhishiPalace = lodgeCenter(stepPalace(zhifuPalace, gateShift));
    const gateShiftFromOrigin = octIndex(zhishiPalace) - octIndex(zhifuSeat);
    const tianruiHome = 2;
    const tianqinPalace = octStep(tianruiHome, starShift);
    const hourXunkong = getXunkong(hourGanzhi);
    const xunkongPalaces = (hourXunkong?.branches || []).map((branch) => ({ branch, palace: palaceOfBranch(branch) })).filter((entry) => entry.palace !== null);
    const xunkongPalaceSet = new Set(xunkongPalaces.map((entry) => entry.palace));
    const yimaBranch = QIMEN_YIMA_BY_DAY_BRANCH[dayGanzhi[1]] || null;
    const yimaPalace = yimaBranch ? palaceOfBranch(yimaBranch) : null;
    const palaces = PALACES.map((palace) => {
      const idx = palace.index;
      const isCenter = idx === 5;
      const starOrigin = isCenter ? 5 : octStep(idx, -starShift);
      const gateOrigin = isCenter ? null : octStep(idx, -gateShiftFromOrigin);
      const godOffset = isCenter ? null : ((octIndex(idx) - octIndex(hourStemPalace)) * (juInfo.yang ? 1 : -1) % 8 + 8) % 8;
      const earthStem = earthPlate[idx] || null;
      const heavenStem = isCenter ? earthPlate[5] || null : earthPlate[starOrigin] || null;
      const star = isCenter ? NINE_STARS[5] : NINE_STARS[starOrigin] || null;
      const gate = gateOrigin ? EIGHT_GATES[gateOrigin] || null : null;
      const relations = {
        /** 天盘干与地盘干的生克。以天盘为「我」。 */
        heavenEarth: heavenStem && earthStem ? getElementRelation(STEM_ELEMENTS2[heavenStem], STEM_ELEMENTS2[earthStem]) : null,
        /**
         * 天地盘同干即伏吟于此宫。
         *
         * 中五宫恒排除：它的天盘干本就取自己的地盘干（中宫不参与转盘），
         * 不设这道闸的话中宫每一局都会报伏吟 —— 那不是伏吟，那是它不转。
         */
        isFuyin: !isCenter && !!heavenStem && heavenStem === earthStem,
        /** 星与所临之宫的生克。以宫为「我」（宫为体、星为用）。 */
        starPalace: star ? getElementRelation(palace.element, star.element) : null,
        /** 门与所临之宫的生克，同样以宫为「我」。 */
        gatePalace: gate ? getElementRelation(palace.element, gate.element) : null,
        /**
         * 门迫：**门克宫** —— 八门之五行克它所落之宫。
         *
         * 逐门核对得到的门迫清单（全部是门克宫）：
         *   伤门/杜门（木）落艮八、坤二（土）；开门/惊门（金）落震三、巽四（木）；
         *   休门（水）落离九（火）；景门（火）落乾六、兑七（金）；
         *   生门/死门（土）落坎一（水）。
         *
         * 此前这里取的是反向（宫克门），并把「开门落离九宫」写成经典例证 ——
         * 开门属金、离九属火，那是**宫克门**，即下面的门制，不是门迫。
         */
        isGatePo: !!gate && getElementRelation(palace.element, gate.element) === "ControlledBy",
        /** 门制（门被制）：**宫克门**，与门迫相反的一向。 */
        isGateZhi: !!gate && getElementRelation(palace.element, gate.element) === "Controls",
        /** 旬空：本宫地支落在时旬的空亡里。中五宫无支，恒非空。 */
        isXunkong: xunkongPalaceSet.has(idx),
        /** 驿马临宫。 */
        isYima: yimaPalace !== null && idx === yimaPalace,
        /** 天盘干入墓于此宫（五行墓库口径，见 constants）。 */
        heavenStemTomb: !!heavenStem && STEM_TOMB_PALACE[heavenStem] === idx,
        /** 六仪击刑。三奇不论击刑，故乙丙丁恒为 false。 */
        isJixing: !!earthStem && LIUYI_JIXING_PALACE[earthStem] === idx,
        /**
         * 星与门的四时旺衰，按**月令（节气月支）**判，与六爻共用同一张表。
         *
         * 此前每宫只给「星与宫生克」「门与宫生克」这类盘内关系，缺了「这门这星本身
         * 当不当令」—— 而同一个开门，秋令金旺与夏令火克金，力量差着两档。
         * 中五宫无门，故 gateSeasonalState 在中宫恒为 null。
         */
        starSeasonalState: star ? getSeasonalState(monthElement, star.element) : null,
        gateSeasonalState: gate ? getSeasonalState(monthElement, gate.element) : null
      };
      return {
        ...palace,
        earthStem,
        heavenStem,
        star,
        // 天禽寄坤二随天芮，故其所临之宫会同时列出天禽
        lodgedStar: !isCenter && idx === tianqinPalace ? NINE_STARS[5] : null,
        gate,
        god: godOffset === null ? null : EIGHT_GODS[godOffset] || null,
        isZhifu: idx === hourStemSeat,
        isZhishi: idx === zhishiPalace,
        relations
      };
    });
    return withSchool("qimen", {
      // 回显所用输入：minute 参与节气定局，不回显调用方无从核对
      date: { year: y, month: m, day: d, hour: h, minute: mi },
      dayGanzhi,
      hourGanzhi,
      xunshou,
      dunYi,
      /** 判门星旺相所用的月令。取节气月支，回显是为了让那一档能被独立核对。 */
      monthCommand: monthBranch ? { branch: monthBranch, element: monthElement } : null,
      ju: juInfo,
      earthPlate,
      /** 时旬空亡的两支及其落宫；中五宫无支，故落中宫的支不出现在这里。 */
      xunkong: hourXunkong ? { ...hourXunkong, palaces: xunkongPalaces } : null,
      /** 驿马由**日支**定，同一日各时辰不变。 */
      yima: yimaBranch ? { branch: yimaBranch, palace: yimaPalace } : null,
      zhifu: {
        palace: zhifuPalace,
        seat: zhifuSeat,
        /**
         * 值符星是**旬首遁仪本宫**之星：遁仪落中五宫时值符为天禽（寄坤二行事），
         * 不是坤二本身的天芮。此前一律按寄宫后的 zhifuSeat 取，
         * 于是九分之一的盘把值符报成了天芮。
         */
        star: NINE_STARS[zhifuPalace] || null,
        landedPalace: hourStemSeat
      },
      zhishi: {
        palace: zhishiPalace,
        gate: EIGHT_GATES[zhifuSeat] || null
      },
      palaces
    });
  };

  // backend/constants/liuren.js
  var MONTH_GENERALS = {
    \u4EA5: { cn: "\u767B\u660E", order: 1, afterQi: "\u96E8\u6C34", monthBranch: "\u5BC5" },
    \u620C: { cn: "\u6CB3\u9B41", order: 2, afterQi: "\u6625\u5206", monthBranch: "\u536F" },
    \u9149: { cn: "\u4ECE\u9B41", order: 3, afterQi: "\u8C37\u96E8", monthBranch: "\u8FB0" },
    \u7533: { cn: "\u4F20\u9001", order: 4, afterQi: "\u5C0F\u6EE1", monthBranch: "\u5DF3" },
    \u672A: { cn: "\u5C0F\u5409", order: 5, afterQi: "\u590F\u81F3", monthBranch: "\u5348" },
    \u5348: { cn: "\u80DC\u5149", order: 6, afterQi: "\u5927\u6691", monthBranch: "\u672A" },
    \u5DF3: { cn: "\u592A\u4E59", order: 7, afterQi: "\u5904\u6691", monthBranch: "\u7533" },
    \u8FB0: { cn: "\u5929\u7F61", order: 8, afterQi: "\u79CB\u5206", monthBranch: "\u9149" },
    \u536F: { cn: "\u592A\u51B2", order: 9, afterQi: "\u971C\u964D", monthBranch: "\u620C" },
    \u5BC5: { cn: "\u529F\u66F9", order: 10, afterQi: "\u5C0F\u96EA", monthBranch: "\u4EA5" },
    \u4E11: { cn: "\u5927\u5409", order: 11, afterQi: "\u51AC\u81F3", monthBranch: "\u5B50" },
    \u5B50: { cn: "\u795E\u540E", order: 12, afterQi: "\u5927\u5BD2", monthBranch: "\u4E11" }
  };
  var QI_TO_MONTH_GENERAL = Object.entries(MONTH_GENERALS).reduce((acc, [branch, meta]) => {
    acc[meta.afterQi] = branch;
    return acc;
  }, {});
  var STEM_LODGING = {
    \u7532: "\u5BC5",
    \u4E59: "\u8FB0",
    \u4E19: "\u5DF3",
    \u620A: "\u5DF3",
    \u4E01: "\u672A",
    \u5DF1: "\u672A",
    \u5E9A: "\u7533",
    \u8F9B: "\u620C",
    \u58EC: "\u4EA5",
    \u7678: "\u4E11"
  };
  var TWELVE_GENERALS = [
    { key: "guiren", cn: "\u8D35\u4EBA", name: "Noble" },
    { key: "tengshe", cn: "\u87A3\u86C7", name: "Serpent" },
    { key: "zhuque", cn: "\u6731\u96C0", name: "Vermilion Bird" },
    { key: "liuhe", cn: "\u516D\u5408", name: "Six Harmony" },
    { key: "gouchen", cn: "\u52FE\u9648", name: "Hook Snake" },
    { key: "qinglong", cn: "\u9752\u9F99", name: "Azure Dragon" },
    { key: "tiankong", cn: "\u5929\u7A7A", name: "Sky Void" },
    { key: "baihu", cn: "\u767D\u864E", name: "White Tiger" },
    { key: "taichang", cn: "\u592A\u5E38", name: "Great Constant" },
    { key: "xuanwu", cn: "\u7384\u6B66", name: "Dark Warrior" },
    { key: "taiyin", cn: "\u592A\u9634", name: "Great Yin" },
    { key: "tianhou", cn: "\u5929\u540E", name: "Heaven Queen" }
  ];
  var NOBLE_BY_DAY_STEM = {
    \u7532: { day: "\u4E11", night: "\u672A" },
    \u620A: { day: "\u4E11", night: "\u672A" },
    \u5E9A: { day: "\u4E11", night: "\u672A" },
    \u4E59: { day: "\u5B50", night: "\u7533" },
    \u5DF1: { day: "\u5B50", night: "\u7533" },
    \u4E19: { day: "\u4EA5", night: "\u9149" },
    \u4E01: { day: "\u4EA5", night: "\u9149" },
    \u8F9B: { day: "\u5348", night: "\u5BC5" },
    \u58EC: { day: "\u5DF3", night: "\u536F" },
    \u7678: { day: "\u5DF3", night: "\u536F" }
  };
  var DAY_TIME_BRANCHES = ["\u536F", "\u8FB0", "\u5DF3", "\u5348", "\u672A", "\u7533"];
  var COURSE_TYPES = {
    yuanshou: { key: "yuanshou", cn: "\u5143\u9996\u8BFE", rule: "\u8D3C\u514B\u6CD5\uFF1A\u56DB\u8BFE\u72EC\u4E00\u4E0A\u514B\u4E0B" },
    zhongshen: { key: "zhongshen", cn: "\u91CD\u5BA1\u8BFE", rule: "\u8D3C\u514B\u6CD5\uFF1A\u56DB\u8BFE\u72EC\u4E00\u4E0B\u8D3C\u4E0A" },
    zhiyi: { key: "zhiyi", cn: "\u77E5\u4E00\u8BFE", rule: "\u6BD4\u7528\u6CD5\uFF1A\u514B\u8D3C\u6709\u4E8C\uFF0C\u53D6\u4E0E\u65E5\u5E72\u540C\u9634\u9633\u8005" },
    shehai: { key: "shehai", cn: "\u6D89\u5BB3\u8BFE", rule: "\u6D89\u5BB3\u6CD5\uFF1A\u6BD4\u7528\u4E0D\u51B3\uFF0C\u53D6\u6D89\u5BB3\u6DF1\u8005" },
    jianji: { key: "jianji", cn: "\u89C1\u673A\u8BFE", rule: "\u6D89\u5BB3\u6DF1\u6D45\u76F8\u7B49\uFF0C\u53D6\u4E34\u56DB\u5B5F\u5730\u76D8\u4F4D\u4E4B\u4E0A\u795E" },
    chawei: { key: "chawei", cn: "\u5BDF\u5FAE\u8BFE", rule: "\u6D89\u5BB3\u6DF1\u6D45\u76F8\u7B49\u4E14\u65E0\u4E34\u5B5F\u8005\uFF0C\u53D6\u4E34\u56DB\u4EF2\u4E4B\u4E0A\u795E" },
    fudeng: {
      key: "fudeng",
      cn: "\u590D\u7B49\u8BFE",
      rule: "\u6D89\u5BB3\u6DF1\u6D45\u76F8\u7B49\u4E14\u5B5F\u4EF2\u7686\u4E0D\u80FD\u51B3\uFF0C\u9633\u65E5\u53D6\u5E72\u4E0A\u795E\u3001\u9634\u65E5\u53D6\u652F\u4E0A\u795E"
    },
    haoshi: { key: "haoshi", cn: "\u84BF\u77E2\u8BFE", rule: "\u9065\u514B\u6CD5\uFF1A\u56DB\u8BFE\u65E0\u514B\uFF0C\u4E0A\u795E\u9065\u514B\u65E5\u5E72" },
    tanshe: { key: "tanshe", cn: "\u5F39\u5C04\u8BFE", rule: "\u9065\u514B\u6CD5\uFF1A\u56DB\u8BFE\u65E0\u514B\uFF0C\u65E5\u5E72\u9065\u514B\u4E0A\u795E" },
    hushi: { key: "hushi", cn: "\u864E\u89C6\u8BFE", rule: "\u6634\u661F\u6CD5\u9633\u65E5\uFF1A\u53D6\u5730\u76D8\u9149\u4E0A\u4E4B\u795E" },
    dongshe: { key: "dongshe", cn: "\u51AC\u86C7\u63A9\u76EE\u8BFE", rule: "\u6634\u661F\u6CD5\u9634\u65E5\uFF1A\u53D6\u5929\u76D8\u9149\u4E0B\u4E4B\u795E" },
    bieze: { key: "bieze", cn: "\u522B\u8D23\u8BFE", rule: "\u56DB\u8BFE\u4E0D\u5907\uFF0C\u9633\u65E5\u53D6\u5E72\u5408\u5BC4\u5BAB\u4E0A\u795E\u3001\u9634\u65E5\u53D6\u652F\u4E09\u5408\u524D\u4E00\u4F4D" },
    bazhuan: { key: "bazhuan", cn: "\u516B\u4E13\u8BFE", rule: "\u5E72\u652F\u540C\u4F4D\uFF0C\u9633\u65E5\u987A\u6570\u4E09\u4F4D\u3001\u9634\u65E5\u9006\u6570\u4E09\u4F4D" },
    ziren: { key: "ziren", cn: "\u81EA\u4EFB\u8BFE", rule: "\u4F0F\u541F\u65E0\u514B\u9633\u65E5\uFF1A\u53D6\u5E72\u4E0A\u795E" },
    zixin: { key: "zixin", cn: "\u81EA\u4FE1\u8BFE", rule: "\u4F0F\u541F\u65E0\u514B\u9634\u65E5\uFF1A\u53D6\u652F\u4E0A\u795E" },
    fuyinKe: { key: "fuyinKe", cn: "\u4F0F\u541F\u8BFE", rule: "\u4F0F\u541F\u6709\u514B\uFF1A\u4F9D\u8D3C\u514B\u6CD5\u53D6\u521D\u4F20\uFF0C\u4E2D\u672B\u4F20\u9012\u53D6\u5176\u5211" },
    wuqin: { key: "wuqin", cn: "\u65E0\u4EB2\u8BFE", rule: "\u8FD4\u541F\u65E0\u514B\uFF1A\u53D6\u9A7F\u9A6C\u4E3A\u521D\u4F20" },
    fanyinKe: { key: "fanyinKe", cn: "\u8FD4\u541F\u8BFE", rule: "\u8FD4\u541F\u6709\u514B\uFF1A\u4F9D\u8D3C\u514B\u6CD5" }
  };
  var YANG_STEMS = /* @__PURE__ */ new Set(["\u7532", "\u4E19", "\u620A", "\u5E9A", "\u58EC"]);
  var YANG_BRANCHES = /* @__PURE__ */ new Set(["\u5B50", "\u5BC5", "\u8FB0", "\u5348", "\u7533", "\u620C"]);
  var BAZHUAN_DAYS = Object.entries(STEM_LODGING).filter(([stem, branch]) => YANG_STEMS.has(stem) === YANG_BRANCHES.has(branch)).map(([stem, branch]) => `${stem}${branch}`);

  // backend/services/liuren.service.js
  var normalize12 = (value) => (value % 12 + 12) % 12;
  var branchIndex = (branch) => BRANCHES.indexOf(branch);
  var elementOf = (branch) => BRANCHES_MAP[branch]?.element || null;
  var getHourBranch = (hour) => BRANCHES[Math.floor((Number(hour) + 1) / 2) % 12];
  var resolveMonthGeneral = (year, month, day, hour = 0, minute = 0) => {
    const qi = resolveSolarTerm({ year, month, day, hour, minute }, { midQiOnly: true });
    const branch = qi ? QI_TO_MONTH_GENERAL[qi.name] : "\u5B50";
    return {
      branch,
      ...MONTH_GENERALS[branch],
      // 实际所处中气。与常量里的 afterQi 恒等，列出来是为了能直接核对换将时点。
      // 交气时刻是东八区墙钟，不是某个瞬时的 UTC 表示，故不走 toISOString
      currentMidQi: qi ? qi.name : null,
      afterQiAt: qi ? qi.iso : null,
      afterQiDate: qi ? qi.iso.slice(0, 10) : null
    };
  };
  var buildHeavenPlate = (monthGeneralBranch, hourBranch) => {
    const generalIdx = branchIndex(monthGeneralBranch);
    const hourIdx = branchIndex(hourBranch);
    if (generalIdx === -1 || hourIdx === -1) return null;
    return BRANCHES.map((_, earthIdx) => BRANCHES[normalize12(generalIdx + earthIdx - hourIdx)]);
  };
  var above = (heavenPlate, branch) => heavenPlate[branchIndex(branch)];
  var buildFourCourses = (heavenPlate, dayStem, dayBranch) => {
    const lodging = STEM_LODGING[dayStem];
    if (!lodging || !heavenPlate) return null;
    const first = {
      lower: lodging,
      lowerStem: dayStem,
      upper: above(heavenPlate, lodging),
      basis: "stemLodging"
    };
    const second = { lower: first.upper, upper: above(heavenPlate, first.upper), basis: "first" };
    const third = { lower: dayBranch, upper: above(heavenPlate, dayBranch), basis: "dayBranch" };
    const fourth = { lower: third.upper, upper: above(heavenPlate, third.upper), basis: "third" };
    return [first, second, third, fourth].map((course, index) => ({
      index: index + 1,
      ...course,
      upperElement: elementOf(course.upper),
      lowerElement: course.lowerStem ? STEMS_MAP[course.lowerStem]?.element || null : elementOf(course.lower)
    }));
  };
  var classifyCourse = (course) => {
    const relation = getElementRelation(course.lowerElement, course.upperElement);
    if (relation === "ControlledBy") return "ke";
    if (relation === "Controls") return "zei";
    return null;
  };
  var isSamePolarity = (branch, dayStem) => {
    const stemPolarity = STEMS_MAP[dayStem]?.polarity;
    const branchPolarity = BRANCHES_MAP[branch]?.polarity;
    return stemPolarity && branchPolarity && stemPolarity === branchPolarity;
  };
  var calculateShehaiDepth = (heavenBranch, heavenPlate, { mode = "received" } = {}) => {
    const ridingIdx = heavenPlate.indexOf(heavenBranch);
    const homeIdx = branchIndex(heavenBranch);
    if (ridingIdx === -1 || homeIdx === -1) return 0;
    let depth = 0;
    let cursor = ridingIdx;
    while (cursor !== homeIdx) {
      const earthBranch = BRANCHES[cursor];
      const relation = getElementRelation(elementOf(earthBranch), elementOf(heavenBranch));
      const hit = mode === "received" ? relation === "Controls" : relation === "ControlledBy";
      if (hit) depth += 1;
      cursor = normalize12(cursor + 1);
    }
    return depth;
  };
  var isYangDay = (dayStem) => STEMS_MAP[dayStem]?.polarity === "+";
  var stemUpper = (courses) => courses[0].upper;
  var branchUpper = (courses) => courses[2].upper;
  var resolveShehai = (candidates, heavenPlate, dayStem, courses, mode = "received") => {
    const scored = candidates.map((branch) => ({
      branch,
      depth: calculateShehaiDepth(branch, heavenPlate, { mode })
    }));
    const maxDepth = Math.max(...scored.map((s) => s.depth));
    const deepest = scored.filter((s) => s.depth === maxDepth);
    if (deepest.length === 1) {
      return { initial: deepest[0].branch, courseType: COURSE_TYPES.shehai, depths: scored };
    }
    const earthUnder = (branch) => BRANCHES[heavenPlate.indexOf(branch)];
    const meng = deepest.filter((s) => MENG_BRANCHES.includes(earthUnder(s.branch)));
    if (meng.length === 1) {
      return { initial: meng[0].branch, courseType: COURSE_TYPES.jianji, depths: scored };
    }
    const zhong = deepest.filter((s) => ZHONG_BRANCHES.includes(earthUnder(s.branch)));
    if (zhong.length === 1) {
      return { initial: zhong[0].branch, courseType: COURSE_TYPES.chawei, depths: scored };
    }
    const fallback = isYangDay(dayStem) ? stemUpper(courses) : branchUpper(courses);
    return {
      initial: fallback,
      courseType: COURSE_TYPES.fudeng,
      depths: scored
    };
  };
  var buildByUpper = (initial, heavenPlate, courseType, extra = {}) => {
    const middle = above(heavenPlate, initial);
    const last = above(heavenPlate, middle);
    return {
      supported: true,
      courseType,
      initial: { branch: initial, element: elementOf(initial) },
      middle: { branch: middle, element: elementOf(middle) },
      last: { branch: last, element: elementOf(last) },
      ...extra
    };
  };
  var buildExplicit = (initial, middle, last, courseType, extra = {}) => ({
    supported: true,
    courseType,
    initial: { branch: initial, element: elementOf(initial) },
    middle: { branch: middle, element: elementOf(middle) },
    last: { branch: last, element: elementOf(last) },
    ...extra
  });
  var pickInitialFromCandidates = (candidates, heavenPlate, dayStem, courses, shehaiMode) => {
    if (!candidates.length) return null;
    const uniqueUppers = [...new Set(candidates.map((c) => c.upper))];
    if (uniqueUppers.length === 1) {
      return { initial: uniqueUppers[0], courseType: null, shehaiDepths: null };
    }
    const matched = uniqueUppers.filter((upper) => isSamePolarity(upper, dayStem));
    if (matched.length === 1) {
      return { initial: matched[0], courseType: COURSE_TYPES.zhiyi, shehaiDepths: null };
    }
    const pool = matched.length ? matched : uniqueUppers;
    const resolved = resolveShehai(pool, heavenPlate, dayStem, courses, shehaiMode);
    return {
      initial: resolved.initial,
      courseType: resolved.courseType,
      shehaiDepths: resolved.depths
    };
  };
  var resolveFuyin = (courses, heavenPlate, dayStem) => {
    const zei = courses.filter((c) => classifyCourse(c) === "zei");
    const ke = courses.filter((c) => classifyCourse(c) === "ke");
    const primary = zei.length ? zei : ke;
    const yang = isYangDay(dayStem);
    let initial;
    let courseType;
    if (primary.length) {
      const picked = pickInitialFromCandidates(
        primary,
        heavenPlate,
        dayStem,
        courses,
        zei.length ? "received" : "inflicted"
      );
      initial = picked.initial;
      courseType = COURSE_TYPES.fuyinKe;
    } else {
      initial = yang ? stemUpper(courses) : branchUpper(courses);
      courseType = yang ? COURSE_TYPES.ziren : COURSE_TYPES.zixin;
    }
    let middle = BRANCH_PUNISH_TARGET[initial];
    if (SELF_PUNISH_BRANCHES.includes(initial)) {
      middle = initial === stemUpper(courses) ? branchUpper(courses) : stemUpper(courses);
    }
    let last = BRANCH_PUNISH_TARGET[middle];
    if (SELF_PUNISH_BRANCHES.includes(middle)) {
      last = BRANCHES[normalize12(branchIndex(middle) + 6)];
    }
    return buildExplicit(initial, middle, last, courseType, { note: "\u4F0F\u541F\uFF1A\u4E2D\u672B\u4F20\u9012\u53D6\u5176\u5211" });
  };
  var resolveFanyin = (courses, heavenPlate, dayStem, dayBranch) => {
    const zei = courses.filter((c) => classifyCourse(c) === "zei");
    const ke = courses.filter((c) => classifyCourse(c) === "ke");
    const primary = zei.length ? zei : ke;
    if (primary.length) {
      const picked = pickInitialFromCandidates(
        primary,
        heavenPlate,
        dayStem,
        courses,
        zei.length ? "received" : "inflicted"
      );
      return buildByUpper(picked.initial, heavenPlate, COURSE_TYPES.fanyinKe, {
        shehaiDepths: picked.shehaiDepths || void 0
      });
    }
    const yimaEntry = YIMA_BY_GROUP.find((g) => g.branches.includes(dayBranch));
    const yima = yimaEntry ? yimaEntry.yima : branchUpper(courses);
    return buildExplicit(yima, branchUpper(courses), stemUpper(courses), COURSE_TYPES.wuqin, {
      note: "\u8FD4\u541F\u65E0\u514B\uFF0C\u53D6\u9A7F\u9A6C\u4E3A\u521D\u4F20"
    });
  };
  var deriveThreeTransmissions = (courses, heavenPlate, dayStem, options = {}) => {
    const { isFuyin = false, isFanyin = false, dayBranch = null } = options;
    if (isFuyin) return resolveFuyin(courses, heavenPlate, dayStem);
    if (isFanyin) return resolveFanyin(courses, heavenPlate, dayStem, dayBranch);
    const zei = courses.filter((c) => classifyCourse(c) === "zei");
    const ke = courses.filter((c) => classifyCourse(c) === "ke");
    const primary = zei.length ? zei : ke;
    const typeWhenSingle = zei.length ? COURSE_TYPES.zhongshen : COURSE_TYPES.yuanshou;
    if (primary.length === 1) {
      return buildByUpper(primary[0].upper, heavenPlate, typeWhenSingle);
    }
    if (primary.length > 1) {
      const picked = pickInitialFromCandidates(
        primary,
        heavenPlate,
        dayStem,
        courses,
        zei.length ? "received" : "inflicted"
      );
      const courseType = picked.courseType || COURSE_TYPES.zhiyi;
      return buildByUpper(picked.initial, heavenPlate, courseType, {
        shehaiDepths: picked.shehaiDepths || void 0
      });
    }
    const distinctCourses = new Set(courses.map((c) => `${c.upper}/${c.lower}`));
    const yang = isYangDay(dayStem);
    const isBazhuanDay = STEM_LODGING[dayStem] === dayBranch;
    if (isBazhuanDay || distinctCourses.size === 2) {
      const base = yang ? stemUpper(courses) : courses[3].upper;
      const step = yang ? 2 : -2;
      const initial2 = BRANCHES[normalize12(branchIndex(base) + step)];
      return buildExplicit(initial2, stemUpper(courses), stemUpper(courses), COURSE_TYPES.bazhuan, {
        note: "\u516B\u4E13\uFF1A\u4E2D\u672B\u4F20\u7686\u53D6\u5E72\u4E0A\u795E\uFF1B\u6B64\u95E8\u4E0D\u53D6\u9065\u514B"
      });
    }
    const stemElement = STEMS_MAP[dayStem]?.element;
    const shooters = courses.filter(
      (c) => getElementRelation(stemElement, c.upperElement) === "ControlledBy"
    );
    const targets = courses.filter(
      (c) => getElementRelation(stemElement, c.upperElement) === "Controls"
    );
    const remote = shooters.length ? shooters : targets;
    const remoteType = shooters.length ? COURSE_TYPES.haoshi : COURSE_TYPES.tanshe;
    if (remote.length === 1) {
      return buildByUpper(remote[0].upper, heavenPlate, remoteType);
    }
    if (remote.length > 1) {
      const picked = pickInitialFromCandidates(
        remote,
        heavenPlate,
        dayStem,
        courses,
        shooters.length ? "received" : "inflicted"
      );
      return buildByUpper(picked.initial, heavenPlate, remoteType, {
        shehaiDepths: picked.shehaiDepths || void 0,
        /** 多神遥克时按比用/涉害取舍，课体仍名蒿矢/弹射；取舍依据留在这里。 */
        selection: picked.courseType?.key || null
      });
    }
    if (distinctCourses.size === 3) {
      let initial2;
      if (yang) {
        const combo = STEM_COMBINATIONS.find(({ pair }) => pair.includes(dayStem));
        const partner = combo ? combo.pair.find((s) => s !== dayStem) : null;
        const lodging = partner ? STEM_LODGING[partner] : null;
        initial2 = lodging ? above(heavenPlate, lodging) : stemUpper(courses);
      } else {
        const triple = BRANCH_TRIPLE_COMBINATIONS.find((t) => t.branches.includes(options.dayBranch));
        if (triple) {
          const idx = triple.branches.indexOf(options.dayBranch);
          initial2 = triple.branches[(idx + 1) % 3];
        } else {
          initial2 = branchUpper(courses);
        }
      }
      return buildExplicit(initial2, stemUpper(courses), stemUpper(courses), COURSE_TYPES.bieze, {
        note: "\u522B\u8D23\uFF1A\u4E2D\u672B\u4F20\u7686\u53D6\u5E72\u4E0A\u795E"
      });
    }
    if (yang) {
      const initial2 = above(heavenPlate, "\u9149");
      return buildExplicit(initial2, branchUpper(courses), stemUpper(courses), COURSE_TYPES.hushi, {
        note: "\u6634\u661F\u9633\u65E5\uFF1A\u4E2D\u4F20\u652F\u4E0A\u795E\u3001\u672B\u4F20\u5E72\u4E0A\u795E"
      });
    }
    const initial = BRANCHES[heavenPlate.indexOf("\u9149")];
    return buildExplicit(initial, stemUpper(courses), branchUpper(courses), COURSE_TYPES.dongshe, {
      note: "\u6634\u661F\u9634\u65E5\uFF1A\u4E2D\u4F20\u5E72\u4E0A\u795E\u3001\u672B\u4F20\u652F\u4E0A\u795E"
    });
  };
  var buildTwelveGenerals = (dayStem, hourBranch, heavenPlate) => {
    const noble = NOBLE_BY_DAY_STEM[dayStem];
    if (!noble || !heavenPlate) return null;
    const isDaytime = DAY_TIME_BRANCHES.includes(hourBranch);
    const nobleBranch = isDaytime ? noble.day : noble.night;
    const nobleEarthIndex = heavenPlate.findIndex((heaven) => heaven === nobleBranch);
    if (nobleEarthIndex === -1) return null;
    const forwardBranches = ["\u4EA5", "\u5B50", "\u4E11", "\u5BC5", "\u536F", "\u8FB0"];
    const forward = forwardBranches.includes(BRANCHES[nobleEarthIndex]);
    const plate = new Array(12);
    TWELVE_GENERALS.forEach((general, offset) => {
      const idx = normalize12(nobleEarthIndex + (forward ? offset : -offset));
      plate[idx] = general;
    });
    return {
      isDaytime,
      nobleBranch,
      nobleEarthBranch: BRANCHES[nobleEarthIndex],
      forward,
      plate
    };
  };
  var getDunGan = (dayGanzhi, branch) => {
    const index = SEXAGENARY_CYCLE.indexOf(dayGanzhi);
    if (index === -1) return null;
    const head = Math.floor(index / 10) * 10;
    for (let offset = 0; offset < 10; offset += 1) {
      const ganzhi = SEXAGENARY_CYCLE[head + offset];
      if (ganzhi[1] === branch) return ganzhi[0];
    }
    return null;
  };
  var SIX_RELATIVES = {
    Same: { key: "xiongdi", cn: "\u5144\u5F1F" },
    Generates: { key: "zisun", cn: "\u5B50\u5B59" },
    GeneratedBy: { key: "fumu", cn: "\u7236\u6BCD" },
    Controls: { key: "qicai", cn: "\u59BB\u8D22" },
    ControlledBy: { key: "guangui", cn: "\u5B98\u9B3C" }
  };
  var getLiurenRelative = (dayStem, branch) => {
    const me = STEMS_MAP[dayStem]?.element;
    const target = elementOf(branch);
    if (!me || !target) return null;
    return SIX_RELATIVES[getElementRelation(me, target)] || null;
  };
  var decorateBranch = (branch, { dayGanzhi, dayStem, heavenPlate, generals, xunkong }) => {
    if (!branch) return null;
    const earthIndex = heavenPlate ? heavenPlate.findIndex((heaven) => heaven === branch) : -1;
    return {
      branch,
      element: elementOf(branch),
      dunGan: getDunGan(dayGanzhi, branch),
      relative: getLiurenRelative(dayStem, branch),
      general: earthIndex === -1 ? null : generals?.plate?.[earthIndex] || null,
      earthBranch: earthIndex === -1 ? null : BRANCHES[earthIndex],
      isXunkong: !!xunkong?.branches?.includes(branch)
    };
  };
  var castLiurenChart = ({ year, month, day, hour, minute = 0 }) => {
    if (![year, month, day].every((v) => Number.isInteger(Number(v)))) return null;
    const h = Number(hour) || 0;
    const mi = Number(minute) || 0;
    const dayCivil = resolveDayForHour(Number(year), Number(month), Number(day), h);
    const solar = Solar.fromYmd(dayCivil.year, dayCivil.month, dayCivil.day);
    const lunar = solar.getLunar();
    const dayGanzhi = lunar.getDayInGanZhi();
    const dayStem = dayGanzhi[0];
    const dayBranch = dayGanzhi[1];
    const hourBranch = getHourBranch(h);
    const monthGeneral = resolveMonthGeneral(Number(year), Number(month), Number(day), h, mi);
    const heavenPlate = buildHeavenPlate(monthGeneral.branch, hourBranch);
    if (!heavenPlate) return null;
    const courses = buildFourCourses(heavenPlate, dayStem, dayBranch);
    if (!courses) return null;
    const isFuyin = monthGeneral.branch === hourBranch;
    const isFanyin = normalize12(branchIndex(monthGeneral.branch) - branchIndex(hourBranch)) === 6;
    const transmissions = deriveThreeTransmissions(courses, heavenPlate, dayStem, {
      isFuyin,
      isFanyin,
      dayBranch
    });
    const generals = buildTwelveGenerals(dayStem, hourBranch, heavenPlate);
    const xunkong = getXunkong(dayGanzhi);
    const context = { dayGanzhi, dayStem, heavenPlate, generals, xunkong };
    const decoratedTransmissions = transmissions ? {
      ...transmissions,
      initial: decorateBranch(transmissions.initial?.branch, context),
      middle: decorateBranch(transmissions.middle?.branch, context),
      last: decorateBranch(transmissions.last?.branch, context)
    } : transmissions;
    const decoratedCourses = courses.map((course) => ({
      ...course,
      upperDetail: decorateBranch(course.upper, context)
    }));
    return withSchool("liuren", {
      date: {
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hour: Number(hour),
        minute: mi
      },
      dayGanzhi,
      dayStem,
      dayBranch,
      hourBranch,
      monthGeneral,
      stemLodging: STEM_LODGING[dayStem],
      // 地盘恒定，天盘随月将加时而转
      earthPlate: [...BRANCHES],
      heavenPlate,
      fourCourses: decoratedCourses,
      threeTransmissions: decoratedTransmissions,
      twelveGenerals: generals,
      xunkong,
      isFuyin,
      isFanyin
    });
  };

  // backend/constants/bazhai.js
  var TRIGRAM_LINES = {
    \u574E: [0, 1, 0],
    \u5764: [0, 0, 0],
    \u9707: [1, 0, 0],
    \u5DFD: [0, 1, 1],
    \u4E7E: [1, 1, 1],
    \u5151: [1, 1, 0],
    \u826E: [0, 0, 1],
    \u79BB: [1, 0, 1]
  };
  var TRIGRAM_BY_NUMBER = {
    1: { cn: "\u574E", direction: "\u5317", element: "Water", group: "east" },
    2: { cn: "\u5764", direction: "\u897F\u5357", element: "Earth", group: "west" },
    3: { cn: "\u9707", direction: "\u4E1C", element: "Wood", group: "east" },
    4: { cn: "\u5DFD", direction: "\u4E1C\u5357", element: "Wood", group: "east" },
    6: { cn: "\u4E7E", direction: "\u897F\u5317", element: "Metal", group: "west" },
    7: { cn: "\u5151", direction: "\u897F", element: "Metal", group: "west" },
    8: { cn: "\u826E", direction: "\u4E1C\u5317", element: "Earth", group: "west" },
    9: { cn: "\u79BB", direction: "\u5357", element: "Fire", group: "east" }
  };
  var YOUNIAN_SEQUENCE = [
    { flip: 3, star: { key: "shengqi", cn: "\u751F\u6C14", auspicious: true } },
    { flip: 2, star: { key: "wugui", cn: "\u4E94\u9B3C", auspicious: false } },
    { flip: 1, star: { key: "yannian", cn: "\u5EF6\u5E74", auspicious: true } },
    { flip: 2, star: { key: "liusha", cn: "\u516D\u715E", auspicious: false } },
    { flip: 3, star: { key: "huohai", cn: "\u7978\u5BB3", auspicious: false } },
    { flip: 2, star: { key: "tianyi", cn: "\u5929\u533B", auspicious: true } },
    { flip: 1, star: { key: "jueming", cn: "\u7EDD\u547D", auspicious: false } },
    { flip: 2, star: { key: "fuwei", cn: "\u4F0F\u4F4D", auspicious: true } }
  ];
  var GROUP_NAMES = {
    // cn 是人的说法、houseCn 是房子的说法。同一个 group 两副称呼，
    // 拿「东四命」去称呼一栋房子会让输出读起来像算错了
    east: { key: "east", cn: "\u4E1C\u56DB\u547D", houseCn: "\u4E1C\u56DB\u5B85", trigrams: ["\u574E", "\u79BB", "\u9707", "\u5DFD"] },
    west: { key: "west", cn: "\u897F\u56DB\u547D", houseCn: "\u897F\u56DB\u5B85", trigrams: ["\u4E7E", "\u5764", "\u826E", "\u5151"] }
  };
  var NUMBER_ELEMENTS = {
    1: "Wood",
    2: "Wood",
    3: "Fire",
    4: "Fire",
    5: "Earth",
    6: "Earth",
    7: "Metal",
    8: "Metal",
    9: "Water",
    0: "Water"
  };
  var MOUNTAIN_TRIGRAM = {
    \u58EC: "\u574E",
    \u5B50: "\u574E",
    \u7678: "\u574E",
    \u4E11: "\u826E",
    \u826E: "\u826E",
    \u5BC5: "\u826E",
    \u7532: "\u9707",
    \u536F: "\u9707",
    \u4E59: "\u9707",
    \u8FB0: "\u5DFD",
    \u5DFD: "\u5DFD",
    \u5DF3: "\u5DFD",
    \u4E19: "\u79BB",
    \u5348: "\u79BB",
    \u4E01: "\u79BB",
    \u672A: "\u5764",
    \u5764: "\u5764",
    \u7533: "\u5764",
    \u5E9A: "\u5151",
    \u9149: "\u5151",
    \u8F9B: "\u5151",
    \u620C: "\u4E7E",
    \u4E7E: "\u4E7E",
    \u4EA5: "\u4E7E"
  };
  var DIRECTION_TRIGRAM = {
    \u5317: "\u574E",
    \u6B63\u5317: "\u574E",
    \u4E1C\u5317: "\u826E",
    \u4E1C: "\u9707",
    \u6B63\u4E1C: "\u9707",
    \u4E1C\u5357: "\u5DFD",
    \u5357: "\u79BB",
    \u6B63\u5357: "\u79BB",
    \u897F\u5357: "\u5764",
    \u897F: "\u5151",
    \u6B63\u897F: "\u5151",
    \u897F\u5317: "\u4E7E"
  };
  var TRIGRAM_OPPOSITE = {
    \u574E: "\u79BB",
    \u79BB: "\u574E",
    \u9707: "\u5151",
    \u5151: "\u9707",
    \u5DFD: "\u4E7E",
    \u4E7E: "\u5DFD",
    \u826E: "\u5764",
    \u5764: "\u826E"
  };

  // backend/constants/almanac.js
  var LUOSHU_FLIGHT = [5, 6, 7, 8, 9, 1, 2, 3, 4];
  var PALACE_META = {
    1: { trigram: "\u574E", direction: "\u6B63\u5317", palaceElement: "Water" },
    2: { trigram: "\u5764", direction: "\u897F\u5357", palaceElement: "Earth" },
    3: { trigram: "\u9707", direction: "\u6B63\u4E1C", palaceElement: "Wood" },
    4: { trigram: "\u5DFD", direction: "\u4E1C\u5357", palaceElement: "Wood" },
    5: { trigram: "\u4E2D", direction: "\u4E2D\u5BAB", palaceElement: "Earth" },
    6: { trigram: "\u4E7E", direction: "\u897F\u5317", palaceElement: "Metal" },
    7: { trigram: "\u5151", direction: "\u6B63\u897F", palaceElement: "Metal" },
    8: { trigram: "\u826E", direction: "\u4E1C\u5317", palaceElement: "Earth" },
    9: { trigram: "\u79BB", direction: "\u6B63\u5357", palaceElement: "Fire" }
  };
  var NINE_STAR_META = {
    1: { cn: "\u4E00\u767D", name: "\u8D2A\u72FC", starElement: "Water" },
    2: { cn: "\u4E8C\u9ED1", name: "\u5DE8\u95E8", starElement: "Earth" },
    3: { cn: "\u4E09\u78A7", name: "\u7984\u5B58", starElement: "Wood" },
    4: { cn: "\u56DB\u7EFF", name: "\u6587\u66F2", starElement: "Wood" },
    5: { cn: "\u4E94\u9EC4", name: "\u5EC9\u8D1E", starElement: "Earth" },
    6: { cn: "\u516D\u767D", name: "\u6B66\u66F2", starElement: "Metal" },
    7: { cn: "\u4E03\u8D64", name: "\u7834\u519B", starElement: "Metal" },
    8: { cn: "\u516B\u767D", name: "\u5DE6\u8F85", starElement: "Earth" },
    9: { cn: "\u4E5D\u7D2B", name: "\u53F3\u5F3C", starElement: "Fire" }
  };

  // backend/utils/validation.js
  var normalizeGender = (value) => {
    if (typeof value !== "string") return null;
    const g = value.trim().toLowerCase();
    if (g === "male" || g === "m" || g === "\u7537") return "male";
    if (g === "female" || g === "f" || g === "\u5973") return "female";
    return null;
  };

  // backend/services/fengshui.service.js
  var linesKey = (lines) => lines.join("");
  var TRIGRAM_BY_LINES = Object.entries(TRIGRAM_LINES).reduce((acc, [cn, lines]) => {
    acc[linesKey(lines)] = cn;
    return acc;
  }, {});
  var digitalRoot = (value) => {
    let n = Math.abs(Math.trunc(value));
    while (n > 9) {
      n = String(n).split("").reduce((sum, d) => sum + Number(d), 0);
    }
    return n;
  };
  var resolveLifeTrigram = (birthYear, gender, { birthMonth, birthDay, birthHour, birthMinute } = {}) => {
    const rawYear = Number(birthYear);
    if (!Number.isFinite(rawYear)) return null;
    const hasMonthDay = Number.isFinite(Number(birthMonth)) && Number.isFinite(Number(birthDay));
    const hasHour = Number.isFinite(Number(birthHour));
    let year = rawYear;
    let precision = "year";
    let lichunAt = null;
    if (hasMonthDay) {
      const parts = {
        year: rawYear,
        month: Number(birthMonth),
        day: Number(birthDay),
        hour: hasHour ? Number(birthHour) : 0,
        minute: Number.isFinite(Number(birthMinute)) ? Number(birthMinute) : 0
      };
      const resolved = resolveLiChunYear(parts);
      if (resolved !== null) year = resolved;
      precision = hasHour ? "minute" : "day";
      const lichun = resolveLiChun(rawYear);
      lichunAt = lichun ? lichun.iso : null;
    }
    const normalizedGender = normalizeGender(gender);
    if (!normalizedGender) return null;
    const male = normalizedGender === "male";
    const root = digitalRoot(year);
    let number = male ? 11 - root : root + 4;
    if (number > 9) number -= 9;
    if (number === 5) number = male ? 2 : 8;
    const trigram = TRIGRAM_BY_NUMBER[number];
    if (!trigram) return null;
    return {
      number,
      ...trigram,
      solarYearUsed: year,
      /** `year` 表示只按公历年算、完全没有过立春这道关，交节当天必然存疑。 */
      precision,
      lichunAt,
      group: trigram.group,
      groupCn: GROUP_NAMES[trigram.group].cn
    };
  };
  var buildYounianMap = (trigramCn) => {
    const base = TRIGRAM_LINES[trigramCn];
    if (!base) return null;
    let lines = [...base];
    const result = [];
    YOUNIAN_SEQUENCE.forEach(({ flip, star }) => {
      lines = lines.map((bit, i) => i === flip - 1 ? bit ? 0 : 1 : bit);
      const cn = TRIGRAM_BY_LINES[linesKey(lines)];
      const meta = Object.values(TRIGRAM_BY_NUMBER).find((t) => t.cn === cn);
      result.push({
        trigram: cn,
        direction: meta?.direction || null,
        star
      });
    });
    return result;
  };
  var trigramMeta = (cn) => Object.entries(TRIGRAM_BY_NUMBER).map(([number, meta]) => ({ number: Number(number), ...meta })).find((meta) => meta.cn === cn) || null;
  var resolveSittingTrigram = (input) => {
    const raw = String(input ?? "").trim();
    if (!raw) return null;
    const shan = raw.match(/^(.)山/);
    const key = shan ? shan[1] : raw;
    const cn = TRIGRAM_LINES[key] ? key : MOUNTAIN_TRIGRAM[key] || DIRECTION_TRIGRAM[key] || DIRECTION_TRIGRAM[raw] || null;
    if (!cn) return null;
    return { cn, source: key };
  };
  var buildHouseChart = (sitting) => {
    const resolved = resolveSittingTrigram(sitting);
    if (!resolved) return null;
    const meta = trigramMeta(resolved.cn);
    const facingCn = TRIGRAM_OPPOSITE[resolved.cn];
    const facingMeta = trigramMeta(facingCn);
    const younian = buildYounianMap(resolved.cn);
    return {
      input: resolved.source,
      sitting: { cn: resolved.cn, ...meta },
      facing: { cn: facingCn, ...facingMeta },
      group: meta?.group || null,
      groupCn: GROUP_NAMES[meta?.group]?.houseCn || null,
      younian,
      auspiciousDirections: younian.filter((y) => y.star.auspicious).map((y) => y.direction),
      inauspiciousDirections: younian.filter((y) => !y.star.auspicious).map((y) => y.direction)
    };
  };
  var buildBazhaiChart = ({
    birthYear,
    birthMonth,
    birthDay,
    birthHour,
    birthMinute,
    gender,
    sitting = null
  }) => {
    const life = resolveLifeTrigram(birthYear, gender, {
      birthMonth,
      birthDay,
      birthHour,
      birthMinute
    });
    if (!life) return null;
    const younian = buildYounianMap(life.cn);
    const house = sitting ? buildHouseChart(sitting) : null;
    const houseResolution = !sitting ? "absent" : house ? "applied" : "unresolved";
    const match = house && life.group ? {
      matched: house.group === life.group,
      lifeGroupCn: GROUP_NAMES[life.group]?.cn || null,
      houseGroupCn: house.groupCn,
      sittingStarForLife: younian.find((entry) => entry.trigram === house.sitting.cn)?.star || null,
      facingStarForLife: younian.find((entry) => entry.trigram === house.facing.cn)?.star || null
    } : null;
    return withSchool("bazhai", {
      lifeTrigram: life,
      younian,
      auspiciousDirections: younian.filter((y) => y.star.auspicious).map((y) => y.direction),
      inauspiciousDirections: younian.filter((y) => !y.star.auspicious).map((y) => y.direction),
      suitableHouseGroup: GROUP_NAMES[life.group],
      /** 宅卦这一半。没给坐山时为 null，此时 houseResolution 是 'absent'。 */
      house,
      houseResolution,
      match
    });
  };
  var resolveYearNineStar = (lichunYear) => {
    const y = Number(lichunYear);
    if (!Number.isFinite(y)) return null;
    const n = ((7 - (y - 1984)) % 9 + 9) % 9;
    return n === 0 ? 9 : n;
  };
  var buildNineStarChart = (centerStar) => {
    const center = Number(centerStar);
    if (!Number.isInteger(center) || center < 1 || center > 9) return null;
    return LUOSHU_FLIGHT.map((palace, step) => {
      const star = (center - 1 + step) % 9 + 1;
      return {
        palace,
        ...PALACE_META[palace],
        star,
        ...NINE_STAR_META[star],
        // 星宫生克：方位吉凶的落点。宫为体、星为用，故以宫为「我」看星
        starPalaceRelation: getElementRelation(
          PALACE_META[palace].palaceElement,
          NINE_STAR_META[star].starElement
        )
      };
    }).sort((a, b) => a.palace - b.palace);
  };
  var buildNameGrids = (surnameStrokes, givenNameStrokes) => {
    const surname = (surnameStrokes || []).map(Number).filter(Number.isFinite);
    const given = (givenNameStrokes || []).map(Number).filter(Number.isFinite);
    if (!surname.length || !given.length) return null;
    if ([...surname, ...given].some((n) => !Number.isInteger(n) || n < 1)) return null;
    const sum = (arr) => arr.reduce((a, b) => a + b, 0);
    const heaven = surname.length === 1 ? surname[0] + 1 : sum(surname);
    const human = surname[surname.length - 1] + given[0];
    const earth = given.length === 1 ? given[0] + 1 : sum(given);
    const total = sum(surname) + sum(given);
    const outer = heaven + earth - human;
    const toElement = (n) => NUMBER_ELEMENTS[n % 10];
    const grids = { heaven, human, earth, outer, total };
    const sancai = {
      heaven: toElement(heaven),
      human: toElement(human),
      earth: toElement(earth)
    };
    const relations = {
      heavenToHuman: getElementRelation(sancai.heaven, sancai.human),
      humanToEarth: getElementRelation(sancai.human, sancai.earth)
    };
    return withSchool("name", {
      strokes: { surname, given },
      grids,
      gridElements: {
        heaven: sancai.heaven,
        human: sancai.human,
        earth: sancai.earth,
        outer: toElement(outer),
        total: toElement(total)
      },
      sancai,
      sancaiRelations: relations
    });
  };
  return __toCommonJS(entry_exports);
})();
if(typeof module === "object" && module.exports) module.exports = MetaphysicsCharts;
