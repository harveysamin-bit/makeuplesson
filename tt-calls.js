// ==================== TT 電訪紀錄模組（與請假補課共用名單與 Supabase 雲端同步） ====================

const TT_PHRASES_VERSION = 3;

const TT_OLD_DEFAULT_SET = new Set([
  '上課與外師互動佳', '上課互動沒問題', '上課參與度佳', '回答大聲清楚',
  '上課較少主動發言，但回答正確率ok', '上課偶有分心狀況', '整體吸收狀況沒問題', '與前半期狀況相異不大',
  '作業表現優良', '作業表現ok', '作業偶有粗心狀況，需多檢查', '作業後半期粗心有改進',
  '作業有不會的地方會主動問助教', '偶有作業未寫或未帶狀況',
  '單字表現優', '單字表現ok', '單字部分有加強空間', '單字尚待加強', '單字後半期有進步',
  '上課較易分心，需要老師多提醒', '上課句型與回答偶有搞混，會再多觀察', '上課較被動，較少主動舉手發言',
  '上課回答狀況ok，整體吸收穩定', '上課參與度佳，專注度良好', '上課與外師互動佳，回答大聲清楚',
  '與外師互動非常積極，常主動舉手發言', '偶有作業未寫或未帶狀況，請家長協助留意',
  '作業需要花較多時間與心力完成', '作業較容易粗心，建議寫完再多檢查', '下課訂正需要提醒較多次',
  '作業偶有小粗心，整體狀況ok', '作業後半期粗心狀況有改進', '作業表現ok，皆能準時完成',
  '作業表現佳，正確率高', '作業表現優良，書寫認真仔細',
  '單字尚待加強，建議在家多複習拼寫', '單字部分仍有加強空間', '單字小考偶有不穩，需多複習',
  '單字後半期有進步，但仍有加強空間', '單字表現穩定，沒問題', '單字表現佳，小考成績穩定', '單字及作業表現皆優良',
  '這半期整體有明顯進步', '考試容易粗心', '吸收速度較慢，閱讀較弱',
  '沒問題', '無問題', '請外師多鼓勵孩子發言', '作業有不會再請老師多協助', '家長反映聽力/語速需適應'
]);

const TT_TIERED_DEFAULTS = {
  interaction: {
    weak: [
      '上課較易分心，需要老師多提醒',
      '上課偶有分心狀況',
      '上課容易與同學聊天，需老師提醒專心',
      '上課較容易放空，需要點名才能拉回注意力',
      '開口說英文較害羞，聲音偏小',
      '對外師指令偶有聽不懂，需要助教再引導',
      '上課句型與回答偶有搞混，會再多觀察',
      '上課較被動，較少主動舉手發言',
      '上課寫筆記或課堂練習較易排斥、速度偏慢'
    ],
    mid: [
      '上課大多能專心，偶爾需小提醒',
      '上課較少主動發言，但回答正確率ok',
      '被點到都能正確回答，鼓勵可更主動舉手',
      '上課回答狀況ok，整體吸收穩定',
      '能跟上外師語速與節奏，吸收狀況ok',
      '上課規矩良好，配合度高',
      '口說發音ok，再多練習會更流暢',
      '上課互動沒問題'
    ],
    strong: [
      '上課參與度佳，專注度良好',
      '上課非常專注，能緊跟外師節奏',
      '上課與外師互動佳',
      '上課與外師互動佳，回答大聲清楚',
      '發音清楚標準，口說表達越來越有自信',
      '外師點名回應快，能用完整句型回答',
      '課堂活動投入度高，樂於協助同學',
      '口語表達自然流暢，吸收力佳',
      '與外師互動非常積極，常主動舉手發言'
    ]
  },
  homework: {
    weak: [
      '偶有作業未寫或未帶狀況，請家長協助留意',
      '作業偶有漏寫頁數或漏題狀況',
      '不習慣照課本句型寫作，常靠直覺作答',
      '作業需要花較多時間與心力完成',
      '作業較容易粗心，建議寫完再多檢查',
      '寫字較潦草，建議放慢速度寫工整',
      '閱讀或長句題型較容易跳過或亂猜',
      '音檔／線上作業(MyET)較常忘記完成',
      '下課訂正需要提醒較多次'
    ],
    mid: [
      '作業偶有小粗心，整體狀況ok',
      '大方向觀念正確，細節（大小寫／標點／單複數）需留意',
      '作業後半期粗心狀況有改進',
      '後半期寫作業速度與正確率都有進步',
      '作業都能按時繳交，訂正配合度ok',
      '下課留校訂正都能順利完成',
      '作業表現ok，皆能準時完成'
    ],
    strong: [
      '作業有不會的地方會主動問助教',
      '作業表現佳，正確率高',
      '作業幾乎全對，極少需要訂正',
      '字跡工整清晰，看得出來非常用心',
      '作業準時且完整，線上／音檔練習也都有落實',
      '訂正速度很快，錯過的題型能記起來',
      '作業表現優良，書寫認真仔細'
    ]
  },
  vocab: {
    weak: [
      '單字尚待加強，建議在家多複習拼寫',
      '單字部分仍有加強空間',
      '單字小考偶有不穩，需多複習',
      '單字常唸得出來但拼寫容易漏字母或順序錯',
      '單字記憶較短暫，考完容易忘記',
      '較長的單字容易卡關，建議搭配自然發音拆解記憶',
      '小考前準備較不足，建議提早分天背誦'
    ],
    mid: [
      '單字後半期有進步，但仍有加強空間',
      '基本單字都ok，少數較長單字需多留意拼法',
      '單字偶爾一兩個小拼錯，整體狀況ok',
      '提醒複習後單字成績就有明顯回穩',
      '單字表現ok',
      '單字表現穩定，沒問題'
    ],
    strong: [
      '單字表現佳，小考成績穩定',
      '單字小考表現非常穩定，幾乎都拿高分',
      '背單字速度快，長單字也能正確拼出',
      '單字不僅會拼，上課也能靈活運用在句子中',
      '單字吸收力強，完全不用擔心',
      '單字表現優',
      '單字及作業表現皆優良'
    ]
  },
  exam: {
    weak: [
      '這次大考單字拼寫錯的比較多',
      '這次大考文法／句型觀念錯的比較多',
      '這次大考閱讀理解題失分較多',
      '這次大考聽力題偶有漏聽或反應不及',
      '這次大考口試較緊張，回答偏短或忘詞',
      '這次大考有漏寫或來不及寫完的狀況'
    ],
    mid: [
      '這次大考主要錯在標點符號、大小寫等小粗心',
      '這次大考常因沒看清題目或漏掉單複數／時態而失分',
      '觀念其實都有懂，主要是作答較急容易粗心',
      '筆試表現ok，口試發音與流暢度可再加強',
      '口試表現不錯，筆試細節再多檢查會更高分'
    ],
    strong: [
      '這次大考整體表現穩定，觀念紮實',
      '這次大考筆試與口試表現都很優良',
      '這次大考口試回答自然流暢、發音清楚',
      '這次大考較上次有明顯進步'
    ]
  }
};

const TT_TIERED_CAT_SET = new Set(['interaction', 'homework', 'vocab', 'exam']);

const TT_DEFAULT_TIERS = {};
Object.keys(TT_TIERED_DEFAULTS).forEach(cat => {
  ['weak', 'mid', 'strong'].forEach(tier => {
    TT_TIERED_DEFAULTS[cat][tier].forEach(p => {
      TT_DEFAULT_TIERS[p] = tier;
    });
  });
});

const TT_DEFAULT_PHRASES = {
  interaction: [
    ...TT_TIERED_DEFAULTS.interaction.weak,
    ...TT_TIERED_DEFAULTS.interaction.mid,
    ...TT_TIERED_DEFAULTS.interaction.strong
  ],
  homework: [
    ...TT_TIERED_DEFAULTS.homework.weak,
    ...TT_TIERED_DEFAULTS.homework.mid,
    ...TT_TIERED_DEFAULTS.homework.strong
  ],
  vocab: [
    ...TT_TIERED_DEFAULTS.vocab.weak,
    ...TT_TIERED_DEFAULTS.vocab.mid,
    ...TT_TIERED_DEFAULTS.vocab.strong
  ],
  exam: [
    ...TT_TIERED_DEFAULTS.exam.weak,
    ...TT_TIERED_DEFAULTS.exam.mid,
    ...TT_TIERED_DEFAULTS.exam.strong
  ],
  extra: [
    '與前半期狀況相異不大',
    '這半期整體有明顯進步',
    '後半期整體穩定度比前半期更好',
    '整體吸收狀況沒問題',
    '考試容易因粗心失分，觀念其實都有懂',
    '文法句型觀念還在建立中，會持續帶孩子練習',
    '閱讀理解與長文作答較弱，建議多做閱讀練習',
    '吸收速度較慢，閱讀較弱',
    '聽力反應不錯，能抓到關鍵字',
    '剛升等／換教材適應狀況良好'
  ],
  parent: [
    '沒問題',
    '無問題',
    '感謝老師用心照顧，目前沒問題',
    '請外師多鼓勵孩子發言',
    '希望老師上課多點名孩子發言',
    '作業有不會再請老師多協助',
    '在家會再多督促背單字與檢查作業',
    '反映孩子對MyET／線上練習較吃力',
    '反映外師語速較快，孩子還在適應'
  ]
};

const TT_TIER_META = {
  weak: {
    label: '弱',
    fullLabel: '弱｜待加強',
    badgeClass: 'bg-[#FFF1F2] dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-300 border-[#FECDD3] dark:border-rose-800',
    idleClass: 'bg-[#FFF8F8] dark:bg-rose-950/20 text-[#881337] dark:text-rose-200 border-[#FECDD3] dark:border-rose-800/60 hover:border-[#FB7185]',
    activeClass: 'bg-[#BE123C] text-white border-[#BE123C]'
  },
  mid: {
    label: '中',
    fullLabel: '中｜普通穩定',
    badgeClass: 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    idleClass: 'bg-brand-50/60 dark:bg-brand-950/25 text-brand-800 dark:text-brand-200 border-brand-200/80 dark:border-brand-800/70 hover:border-brand-400',
    activeClass: 'bg-brand-600 text-white border-brand-600'
  },
  strong: {
    label: '強',
    fullLabel: '強｜良好優良',
    badgeClass: 'bg-[#F0FDF4] dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300 border-[#BBF7D0] dark:border-emerald-800',
    idleClass: 'bg-[#F6FEF9] dark:bg-emerald-950/20 text-[#14532D] dark:text-emerald-200 border-[#BBF7D0] dark:border-emerald-800/60 hover:border-[#4ADE80]',
    activeClass: 'bg-[#15803D] text-white border-[#15803D]'
  },
  custom: {
    label: '自訂',
    fullLabel: '其他／自訂',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    idleClass: 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400',
    activeClass: 'bg-brand-600 text-white border-brand-600'
  }
};

function getTTPhraseTier(phrase) {
  const tt = appData && appData.ttCalls;
  if (tt && tt.phraseTiers && tt.phraseTiers[phrase]) {
    return tt.phraseTiers[phrase];
  }
  return TT_DEFAULT_TIERS[phrase] || 'custom';
}

const TT_PHRASE_CATS = [
  { key: 'interaction', label: '上課互動', target: 'A' },
  { key: 'homework', label: '作業狀況', target: 'A' },
  { key: 'vocab', label: '單字狀況', target: 'A' },
  { key: 'exam', label: '大考考卷', target: 'A' },
  { key: 'extra', label: '吸收補充', target: 'A' },
  { key: 'parent', label: '家長意見', target: 'B' }
];

const TT_STUDENT_START_ROWS = [4, 12, 20, 28, 36, 47, 55, 63, 71, 79];
const TT_HEADER_ROWS = [1, 44];

// UI transient state
let ttSelectedStudentName = null;
let ttMobileEditorOpen = false;
let ttFilterMode = 'all'; // all | pending | prepped | done
let ttSearchQuery = '';
let ttActivePhraseCat = 'interaction';
let ttActiveTierFilter = 'all'; // all | weak | mid | strong
let ttShowTT1Ref = true;
let ttMetaPanelOpen = false;
let ttPhraseMgrCat = 'interaction';
let ttImportTab = 'excel'; // excel | memo
let ttPendingExcelImport = null;

function createEmptyTTRecord() {
  return {
    contactMethod: 'phone', // phone | in_person
    date: '',
    time: '',
    oralScore: '',
    writtenScore: '',
    notesA: '',
    notesB: '',
    completed: false,
    updatedAt: ''
  };
}

function normalizeTTRecord(raw) {
  if (!raw || typeof raw !== 'object') return createEmptyTTRecord();
  return {
    contactMethod: raw.contactMethod === 'in_person' ? 'in_person' : 'phone',
    date: String(raw.date || ''),
    time: String(raw.time || ''),
    oralScore: String(raw.oralScore || ''),
    writtenScore: String(raw.writtenScore || ''),
    notesA: String(raw.notesA || ''),
    notesB: String(raw.notesB || ''),
    completed: Boolean(raw.completed),
    updatedAt: String(raw.updatedAt || '')
  };
}

function createEmptyTTLevelBucket(levelName, prevMeta) {
  return {
    meta: {
      classCode: levelName || '',
      teacher: (prevMeta && prevMeta.teacher) || '',
      ta: (prevMeta && prevMeta.ta) || ''
    },
    records: {},
    createdAt: new Date().toISOString()
  };
}

function suggestNextLevelName(currentLevel) {
  const str = String(currentLevel || '').trim();
  const m = str.match(/^(.*?)(\d+)$/);
  if (!m) return '';
  const prefix = m[1];
  const digits = m[2];
  const nextNum = String(parseInt(digits, 10) + 1).padStart(digits.length, '0');
  return prefix + nextNum;
}

function getDefaultTTCallsData() {
  return {
    activeClassId: '',
    autoFillHeader: true,
    byClass: {},
    phrasesVersion: TT_PHRASES_VERSION,
    phraseTiers: {},
    phrases: {
      interaction: [...TT_DEFAULT_PHRASES.interaction],
      homework: [...TT_DEFAULT_PHRASES.homework],
      vocab: [...TT_DEFAULT_PHRASES.vocab],
      exam: [...TT_DEFAULT_PHRASES.exam],
      extra: [...TT_DEFAULT_PHRASES.extra],
      parent: [...TT_DEFAULT_PHRASES.parent]
    }
  };
}

function normalizeTTCallsData(raw, classesList) {
  if (!raw || typeof raw !== 'object') return getDefaultTTCallsData();

  const classLevelMap = {};
  (Array.isArray(classesList) ? classesList : []).forEach(c => {
    if (c && c.id) classLevelMap[c.id] = String(c.level || '').trim() || '預設級數';
  });

  const byClass = {};

  // 新版：各班獨立級數結構
  if (raw.byClass && typeof raw.byClass === 'object') {
    Object.keys(raw.byClass).forEach(cid => {
      const cRaw = raw.byClass[cid];
      if (!cRaw || typeof cRaw !== 'object') return;
      const levels = {};
      if (cRaw.levels && typeof cRaw.levels === 'object') {
        Object.keys(cRaw.levels).forEach(lvl => {
          const bRaw = cRaw.levels[lvl] || {};
          const m = bRaw.meta || {};
          const recs = {};
          if (bRaw.records && typeof bRaw.records === 'object') {
            Object.keys(bRaw.records).forEach(sName => {
              const entry = bRaw.records[sName] || {};
              recs[sName] = {
                tt1: normalizeTTRecord(entry.tt1),
                tt2: normalizeTTRecord(entry.tt2)
              };
            });
          }
          levels[lvl] = {
            meta: {
              classCode: String(m.classCode !== undefined && m.classCode !== '' ? m.classCode : lvl),
              teacher: String(m.teacher || ''),
              ta: String(m.ta || '')
            },
            records: recs,
            createdAt: String(bRaw.createdAt || new Date().toISOString())
          };
        });
      }
      const levelKeys = Object.keys(levels);
      const fallbackLvl = classLevelMap[cid] || levelKeys[0] || '預設級數';
      byClass[cid] = {
        activeLevel: levels[cRaw.activeLevel] ? cRaw.activeLevel : fallbackLvl,
        activeRound: cRaw.activeRound === 2 ? 2 : 1,
        levels
      };
    });
  } else if (Array.isArray(raw.terms)) {
    // 舊版 terms 自動無痛遷移至各班獨立級數（不遺失任何已填紀錄）
    const legacyRound = raw.activeRound === 2 ? 2 : 1;
    raw.terms.forEach(t => {
      if (!t || typeof t !== 'object') return;
      const cids = new Set([
        ...Object.keys((t.records && typeof t.records === 'object') ? t.records : {}),
        ...Object.keys((t.classMeta && typeof t.classMeta === 'object') ? t.classMeta : {})
      ]);
      cids.forEach(cid => {
        const m = (t.classMeta && t.classMeta[cid]) || {};
        const stuMap = (t.records && t.records[cid]) || {};
        const lvlKey = String(m.classCode || classLevelMap[cid] || t.name || '預設級數').trim();
        if (!byClass[cid]) {
          byClass[cid] = { activeLevel: lvlKey, activeRound: legacyRound, levels: {} };
        }
        if (!byClass[cid].levels[lvlKey]) {
          byClass[cid].levels[lvlKey] = createEmptyTTLevelBucket(lvlKey, m);
        }
        const targetRecs = byClass[cid].levels[lvlKey].records;
        Object.keys(stuMap).forEach(sName => {
          const entry = stuMap[sName] || {};
          targetRecs[sName] = {
            tt1: normalizeTTRecord(entry.tt1),
            tt2: normalizeTTRecord(entry.tt2)
          };
        });
      });
    });
  }

  const isUpgradingPhrases = Number(raw.phrasesVersion || 1) < TT_PHRASES_VERSION;
  const phrases = {};
  Object.keys(TT_DEFAULT_PHRASES).forEach(k => {
    const existing = raw.phrases && Array.isArray(raw.phrases[k])
      ? raw.phrases[k].map(String).filter(Boolean)
      : null;
    if (!existing) {
      phrases[k] = [...TT_DEFAULT_PHRASES[k]];
    } else if (isUpgradingPhrases) {
      const base = [...TT_DEFAULT_PHRASES[k]];
      const baseSet = new Set(base);
      const userCustom = existing.filter(p => !baseSet.has(p) && !TT_OLD_DEFAULT_SET.has(p));
      phrases[k] = [...base, ...userCustom];
    } else {
      phrases[k] = existing;
    }
  });

  const phraseTiers = raw.phraseTiers && typeof raw.phraseTiers === 'object'
    ? Object.assign({}, raw.phraseTiers)
    : {};

  return {
    activeClassId: String(raw.activeClassId || ''),
    autoFillHeader: raw.autoFillHeader !== false,
    byClass,
    phrasesVersion: TT_PHRASES_VERSION,
    phraseTiers,
    phrases
  };
}

function ensureTTState() {
  if (!appData.ttCalls) {
    appData.ttCalls = getDefaultTTCallsData();
  }
  const tt = appData.ttCalls;
  if (!tt.byClass || typeof tt.byClass !== 'object') {
    tt.byClass = {};
  }
  const classes = appData.classes || [];
  if (classes.length > 0 && !classes.some(c => c.id === tt.activeClassId)) {
    tt.activeClassId = classes[0].id;
  }
  return tt;
}

function getActiveTTClass() {
  const tt = ensureTTState();
  const classes = appData.classes || [];
  return classes.find(c => c.id === tt.activeClassId) || classes[0] || null;
}

// 取得並自動初始化某班的級數狀態（自動包含該班目前在「班級與名單」綁定的級數）
function ensureTTClassState(cls) {
  const tt = ensureTTState();
  const boundLevel = String((cls && cls.level) || '').trim() || '預設級數';
  if (!tt.byClass[cls.id]) {
    tt.byClass[cls.id] = {
      activeLevel: boundLevel,
      activeRound: 1,
      levels: {}
    };
  }
  const cs = tt.byClass[cls.id];
  if (!cs.levels || typeof cs.levels !== 'object') cs.levels = {};
  // 若該班目前綁定級數尚未存在於電訪級數表，自動建立一格（保留舊級數紀錄不動）
  if (!cs.levels[boundLevel]) {
    const existingKeys = Object.keys(cs.levels);
    const prevMeta = existingKeys.length ? cs.levels[existingKeys[0]].meta : null;
    cs.levels[boundLevel] = createEmptyTTLevelBucket(boundLevel, prevMeta);
  }
  if (!cs.activeLevel || !cs.levels[cs.activeLevel]) {
    cs.activeLevel = boundLevel;
  }
  if (cs.activeRound !== 1 && cs.activeRound !== 2) {
    cs.activeRound = 1;
  }
  return cs;
}

function getTTClassLevelList(cls) {
  const cs = ensureTTClassState(cls);
  const keys = Object.keys(cs.levels);
  // 讓該班目前綁定級數排最前，其餘依級數文字倒序（較新級數在前）
  const bound = String(cls.level || '').trim();
  return keys.sort((a, b) => {
    if (a === bound && b !== bound) return -1;
    if (b === bound && a !== bound) return 1;
    return b.localeCompare(a, undefined, { numeric: true });
  });
}

function getActiveTTLevelBucket(cls) {
  const cs = ensureTTClassState(cls);
  return {
    levelName: cs.activeLevel,
    round: cs.activeRound,
    bucket: cs.levels[cs.activeLevel]
  };
}

function getTTClassMeta(cls, levelName) {
  const cs = ensureTTClassState(cls);
  const lvl = levelName || cs.activeLevel;
  const bucket = cs.levels[lvl] || createEmptyTTLevelBucket(lvl);
  const m = bucket.meta || {};
  return {
    classCode: m.classCode !== undefined && m.classCode !== '' ? m.classCode : lvl,
    teacher: m.teacher || '',
    ta: m.ta || ''
  };
}

function getTTStudentRecord(cls, levelName, studentName, round) {
  const cs = ensureTTClassState(cls);
  const bucket = cs.levels[levelName || cs.activeLevel];
  const entry = bucket && bucket.records ? bucket.records[studentName] : null;
  const key = round === 2 ? 'tt2' : 'tt1';
  return entry && entry[key] ? entry[key] : createEmptyTTRecord();
}

function updateTTStudentRecord(cls, levelName, studentName, round, patch, rerenderListOnly = false) {
  const cs = ensureTTClassState(cls);
  const lvl = levelName || cs.activeLevel;
  if (!cs.levels[lvl]) cs.levels[lvl] = createEmptyTTLevelBucket(lvl);
  const bucket = cs.levels[lvl];
  if (!bucket.records) bucket.records = {};
  if (!bucket.records[studentName]) {
    bucket.records[studentName] = {
      tt1: createEmptyTTRecord(),
      tt2: createEmptyTTRecord()
    };
  }
  const key = round === 2 ? 'tt2' : 'tt1';
  bucket.records[studentName][key] = Object.assign(
    {},
    bucket.records[studentName][key],
    patch,
    { updatedAt: new Date().toISOString() }
  );
  saveData();
  if (rerenderListOnly) {
    refreshTTDynamicParts();
  } else {
    renderTTCallsView();
  }
}

function getTTRecordStatus(rec) {
  if (rec.completed) return 'done';
  const hasPrep =
    (rec.notesA && rec.notesA.trim().length > 0) ||
    (rec.oralScore && rec.oralScore.trim().length > 0) ||
    (rec.writtenScore && rec.writtenScore.trim().length > 0) ||
    (rec.notesB && rec.notesB.trim().length > 0);
  return hasPrep ? 'prepped' : 'empty';
}

function formatTTScoreLine(round, oralScore, writtenScore) {
  const oral = String(oralScore || '').trim();
  const written = String(writtenScore || '').trim();
  if (!oral && !written) return '';
  const examName = round === 1 ? '期中考' : '期末考';
  const parts = [];
  if (oral) parts.push(`口試 ${oral}`);
  if (written) parts.push(`筆試 ${written}`);
  return `${examName}：${parts.join(' / ')}`;
}

function buildTTFullNotesA(rec, round) {
  const scoreLine = formatTTScoreLine(round, rec.oralScore, rec.writtenScore);
  const body = String(rec.notesA || '').trim();
  if (scoreLine && body) return `${scoreLine}\n${body}`;
  if (scoreLine) return scoreLine;
  return body;
}

function getTTNowDateMD() {
  const d = new Date();
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function getTTNowTimeHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function escapeJsAttr(str) {
  return escapeHtml(String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
}

// 連動請假補課紀錄：找出某生尚未補課完成的堂數
function getPendingMakeupRecordsForStudent(classId, studentName) {
  const nameLower = String(studentName || '').trim().toLowerCase();
  return (appData.records || []).filter(r => {
    if (r.status === 'done') return false;
    if (String(r.student || '').trim().toLowerCase() !== nameLower) return false;
    if (classId && r.classId && r.classId !== classId) return false;
    return true;
  });
}

// ==================== 主畫面渲染 ====================
function renderTTCallsView() {
  const container = document.getElementById('view-ttcalls');
  if (!container) return;

  const tt = ensureTTState();
  const classes = appData.classes || [];
  const activeCls = getActiveTTClass();

  let activeLevel = '';
  let round = 1;
  let classLevels = [];

  if (activeCls) {
    const info = getActiveTTLevelBucket(activeCls);
    activeLevel = info.levelName;
    round = info.round;
    classLevels = getTTClassLevelList(activeCls);

    const stuList = activeCls.students || [];
    if (!stuList.includes(ttSelectedStudentName)) {
      ttSelectedStudentName = stuList[0] || null;
    }
  } else {
    ttSelectedStudentName = null;
  }

  // Class tabs with each class's OWN active level & round progress (統一 36px 高度對齊)
  const classTabsHtml = classes.map(cls => {
    const students = cls.students || [];
    const clsInfo = getActiveTTLevelBucket(cls);
    let done = 0;
    students.forEach(sName => {
      if (getTTRecordStatus(getTTStudentRecord(cls, clsInfo.levelName, sName, clsInfo.round)) === 'done') done++;
    });
    const isAct = activeCls && cls.id === activeCls.id;
    const allDone = students.length > 0 && done === students.length;
    return `
      <button type="button" onclick="ttSelectClass('${escapeJsAttr(cls.id)}')" class="shrink-0 h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl border text-xs font-bold whitespace-nowrap transition-all ${
        isAct
          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
      }">
        <span>${escapeHtml(cls.name)}</span>
        <span class="text-[10px] font-semibold opacity-80">${escapeHtml(clsInfo.levelName)}</span>
        <span class="px-1.5 py-0.5 rounded-md text-[11px] leading-none font-bold ${
          isAct
            ? (allDone ? 'bg-emerald-400/30 text-white' : 'bg-brand-700/80 text-brand-100')
            : (allDone ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300')
        }">${done}/${students.length}</span>
      </button>
    `;
  }).join('');

  // Stats for active class + active level + active round
  let totalStu = 0, doneStu = 0, preppedStu = 0;
  let filteredStudents = [];
  if (activeCls) {
    const allStu = activeCls.students || [];
    totalStu = allStu.length;
    allStu.forEach(sName => {
      const st = getTTRecordStatus(getTTStudentRecord(activeCls, activeLevel, sName, round));
      if (st === 'done') doneStu++;
      else if (st === 'prepped') preppedStu++;
    });
    const q = ttSearchQuery.trim().toLowerCase();
    filteredStudents = allStu
      .map((name, idx) => ({ name, idx }))
      .filter(item => {
        if (q && !item.name.toLowerCase().includes(q)) return false;
        const st = getTTRecordStatus(getTTStudentRecord(activeCls, activeLevel, item.name, round));
        if (ttFilterMode === 'pending') return st !== 'done';
        if (ttFilterMode === 'prepped') return st === 'prepped';
        if (ttFilterMode === 'done') return st === 'done';
        return true;
      });
  }

  const pct = totalStu > 0 ? Math.round((doneStu / totalStu) * 100) : 0;
  const donePct = totalStu > 0 ? (doneStu / totalStu) * 100 : 0;
  const preppedPct = totalStu > 0 ? (preppedStu / totalStu) * 100 : 0;

  const meta = activeCls ? getTTClassMeta(activeCls, activeLevel) : { classCode: '', teacher: '', ta: '' };

  container.innerHTML = `
    <!-- 頂部控制卡：清爽日系純白底＋1px 細框線＋深海藍主操作 -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
      <!-- 班級膠囊（與請假補課共用名單，統一 36px 高度） -->
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar md:flex-wrap pb-0.5">
        ${classTabsHtml || '<span class="text-xs text-slate-400">尚未建立班級，請至「班級與名單」新增或匯入舊檔。</span>'}
        <button type="button" onclick="switchTab('settings')" class="shrink-0 h-[36px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:border-brand-500 hover:text-brand-600 whitespace-nowrap transition-colors">管理名單</button>
      </div>

      <!-- 該班專屬：級數切換 + 新增級數 + 第1/2次切換 + 匯入/匯出 -->
      <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div class="flex items-center gap-2 flex-wrap">
          ${activeCls ? `
            <select onchange="ttSwitchClassLevel(this.value)" class="h-[38px] py-[9px] leading-4 sm:py-[10px] rounded-xl bg-brand-50/70 dark:bg-slate-800 border border-brand-200/80 dark:border-slate-700 px-3 text-xs font-bold text-brand-900 dark:text-slate-100 outline-none focus:border-brand-600">
              ${classLevels.map(lvl => `<option value="${escapeHtml(lvl)}" ${lvl === activeLevel ? 'selected' : ''}>${escapeHtml(lvl)}${lvl === activeCls.level ? '（目前）' : ''}</option>`).join('')}
            </select>
            <button type="button" onclick="ttOpenNewLevelModal()" class="h-[38px] inline-flex items-center justify-center px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-400 hover:text-brand-700 whitespace-nowrap transition-colors">＋新增級數</button>

            <!-- 第1次 / 第2次切換（各班獨立記憶） -->
            <div class="inline-flex items-center h-[38px] p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
              <button type="button" onclick="ttSwitchRound(1)" class="h-full inline-flex items-center px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${round === 1 ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:text-brand-700'}">第 1 次 · 期中</button>
              <button type="button" onclick="ttSwitchRound(2)" class="h-full inline-flex items-center px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${round === 2 ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:text-brand-700'}">第 2 次 · 期末</button>
            </div>
          ` : ''}
        </div>

        <div class="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          <button type="button" onclick="ttOpenImportModal()" class="h-[38px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 text-xs font-bold whitespace-nowrap hover:bg-brand-50 dark:hover:bg-brand-950/40 transition-colors">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12"/></svg>
            <span>匯入舊檔 / 備忘錄</span>
          </button>
          <button type="button" onclick="ttExportDirectorExcel()" ${!activeCls ? 'disabled' : ''} class="h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-brand-600 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-40">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"/></svg>
            <span>匯出第 ${round} 次 Excel</span>
          </button>
        </div>
      </div>
    </div>

    ${!activeCls ? `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 text-center space-y-3">
        <div class="text-base font-bold text-brand-900 dark:text-slate-100">目前還沒有班級名單</div>
        <p class="text-xs text-slate-500 dark:text-slate-400">請點上方「匯入舊檔 / 備忘錄」匯入原本的電訪 .xls，或到「班級與名單」新增班級。</p>
      </div>
    ` : `
      <!-- 班級進度、表頭設定與搜尋篩選 -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-sm sm:text-[15px] font-bold text-brand-900 dark:text-slate-100">${escapeHtml(activeCls.name)}</h2>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800">${escapeHtml(activeLevel)}</span>
            ${meta.teacher ? `<span class="text-xs text-slate-500 dark:text-slate-400">Teacher ${escapeHtml(meta.teacher)}</span>` : ''}
            ${meta.ta ? `<span class="text-xs text-slate-500 dark:text-slate-400">TA ${escapeHtml(meta.ta)}</span>` : ''}
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="ttToggleMetaPanel()" class="h-[32px] inline-flex items-center px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-400 hover:text-brand-700 transition-colors">表頭設定</button>
            <button type="button" onclick="ttOpenPhraseModal()" class="h-[32px] inline-flex items-center px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-400 hover:text-brand-700 transition-colors">常用語庫</button>
          </div>
        </div>

        ${ttMetaPanelOpen ? `
          <div class="p-3 rounded-xl bg-[#F7F9FB] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-brand-900 dark:text-slate-200">「${escapeHtml(activeLevel)}」Excel 表頭（留空則印出後手寫）</span>
              <label class="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input type="checkbox" ${tt.autoFillHeader ? 'checked' : ''} onchange="ttToggleAutoFillHeader(this.checked)" class="rounded text-brand-600" />
                自動填入表頭
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="text" placeholder="Class Code (如 ${escapeHtml(activeLevel)})" value="${escapeHtml(meta.classCode)}" oninput="ttUpdateClassMeta('classCode', this.value)" class="h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs outline-none focus:border-brand-500" />
              <input type="text" placeholder="外師 Teacher (選填)" value="${escapeHtml(meta.teacher)}" oninput="ttUpdateClassMeta('teacher', this.value)" class="h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs outline-none focus:border-brand-500" />
              <input type="text" placeholder="助教 TA (選填)" value="${escapeHtml(meta.ta)}" oninput="ttUpdateClassMeta('ta', this.value)" class="h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs outline-none focus:border-brand-500" />
            </div>
          </div>
        ` : ''}

        <!-- 進度條 -->
        <div id="tt-progress-wrap" class="space-y-1.5">
          <div class="flex items-center justify-between text-xs tabular-nums">
            <span class="font-medium text-slate-600 dark:text-slate-300">
              ${escapeHtml(activeLevel)} · 第 ${round} 次電訪進度：<span class="text-brand-800 dark:text-brand-300 font-bold">${doneStu} / ${totalStu}</span> 已完成
              ${preppedStu > 0 ? `<span class="text-amber-700 dark:text-amber-400 ml-1.5">（另 ${preppedStu} 位已備好小抄）</span>` : ''}
            </span>
            <span class="font-bold text-brand-700 dark:text-brand-300">${pct}%</span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div class="bg-brand-600 transition-all duration-300" style="width:${donePct}%"></div>
            <div class="bg-amber-400 transition-all duration-300" style="width:${preppedPct}%"></div>
          </div>
        </div>

        <!-- 搜尋與篩選 -->
        <div class="flex flex-wrap items-center gap-2">
          <input type="text" id="tt-search-input" placeholder="搜尋學生姓名…" value="${escapeHtml(ttSearchQuery)}" oninput="ttOnSearch(this.value)" class="flex-1 min-w-[140px] h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 text-xs outline-none focus:bg-white focus:border-brand-500 transition-colors" />
          <div class="flex items-center gap-1">
            ${[
              { id: 'all', label: '全部' },
              { id: 'pending', label: '未完成' },
              { id: 'prepped', label: '已備課' },
              { id: 'done', label: '已完成' }
            ].map(f => `
              <button type="button" onclick="ttSetFilter('${f.id}')" class="h-[34px] inline-flex items-center px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                ttFilterMode === f.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 hover:text-brand-700'
              }">${f.label}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 主工作區：左側學生清單 + 右側（桌面）編輯器 -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div id="tt-student-list" class="lg:col-span-5 space-y-2">
          ${renderTTStudentCardsHtml(activeCls, activeLevel, round, filteredStudents)}
        </div>
        <div id="tt-desktop-editor" class="hidden lg:block lg:col-span-7 sticky top-28">
          ${ttSelectedStudentName ? renderTTEditorHtml(activeCls, activeLevel, round, ttSelectedStudentName, false) : `
            <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-xs text-slate-400">請從左側選擇一位學生開始記錄</div>
          `}
        </div>
      </div>
    `}

    <!-- 手機版全螢幕編輯抽屜（!mt-0 避免被 space-y-4 推出頂部縫隙，鎖定高度固定頂底列） -->
    ${ttMobileEditorOpen && activeCls && ttSelectedStudentName ? `
      <div id="tt-mobile-editor-sheet" class="fixed inset-0 !mt-0 z-50 lg:hidden h-[100dvh] bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
        ${renderTTEditorHtml(activeCls, activeLevel, round, ttSelectedStudentName, true)}
      </div>
    ` : ''}
  `;
  // 手機編輯器開啟時鎖住底層頁面捲動，避免雙捲軸
  const lockScroll = ttMobileEditorOpen && activeCls && ttSelectedStudentName && window.innerWidth < 1024;
  document.documentElement.style.overflow = lockScroll ? 'hidden' : '';
  document.body.style.overflow = lockScroll ? 'hidden' : '';
}

function renderTTStudentCardsHtml(activeCls, levelName, round, filteredStudents) {
  if ((activeCls.students || []).length === 0) {
    return `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
        <div class="text-sm font-bold">這個班級還沒有學生</div>
        <button type="button" onclick="switchTab('settings')" class="px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">前往「班級與名單」新增學生</button>
      </div>
    `;
  }
  if (filteredStudents.length === 0) {
    return `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-400">沒有符合條件的學生</div>`;
  }

  return filteredStudents.map(({ name, idx }) => {
    const rec = getTTStudentRecord(activeCls, levelName, name, round);
    const st = getTTRecordStatus(rec);
    const isSel = name === ttSelectedStudentName;
    const scoreStr = formatTTScoreLine(round, rec.oralScore, rec.writtenScore);
    const pendingMakeups = getPendingMakeupRecordsForStudent(activeCls.id, name);

    const badgeHtml = st === 'done'
      ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">✓ 已完成</span>'
      : st === 'prepped'
      ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">已備好小抄</span>'
      : '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500">未填寫</span>';

    const numClass = st === 'done'
      ? 'bg-emerald-600 text-white'
      : st === 'prepped'
      ? 'bg-amber-500 text-white'
      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300';

    return `
      <button type="button" onclick="ttSelectStudent('${escapeJsAttr(name)}')" class="w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-1.5 ${
        isSel
          ? 'bg-white dark:bg-slate-900 border-brand-500 ring-2 ring-brand-500/20 shadow-sm'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700'
      }">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0 flex-wrap">
            <span class="w-6 h-6 rounded-lg text-[11px] font-bold inline-flex items-center justify-center shrink-0 ${numClass}">${idx + 1}</span>
            <span class="font-bold text-sm truncate">${escapeHtml(name)}</span>
            ${rec.contactMethod === 'in_person'
              ? '<span class="text-[11px] px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-semibold">面談</span>'
              : (rec.date ? '<span class="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">電訪</span>' : '')
            }
            ${rec.date ? `<span class="text-[11px] text-slate-500 dark:text-slate-400 font-medium tabular-nums">${escapeHtml(rec.date)} ${escapeHtml(rec.time)}</span>` : ''}
          </div>
          ${badgeHtml}
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${scoreStr ? `<span class="text-[11px] font-semibold tabular-nums text-brand-800 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/50 px-2 py-0.5 rounded-md">${escapeHtml(scoreStr)}</span>` : ''}
          ${pendingMakeups.length > 0 ? `<span class="text-[11px] font-semibold tabular-nums text-[#BE123C] dark:text-rose-300 bg-[#FFF1F2] dark:bg-rose-950/40 px-2 py-0.5 rounded-md">未補課 ${pendingMakeups.length} 堂</span>` : ''}
        </div>
        ${rec.notesA ? `<p class="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">${escapeHtml(rec.notesA.replace(/\n/g, ' · '))}</p>` : ''}
        ${rec.notesB ? `<p class="text-[11px] text-emerald-700 dark:text-emerald-400 line-clamp-1">家長：${escapeHtml(rec.notesB)}</p>` : ''}
      </button>
    `;
  }).join('');
}

function renderTTEditorHtml(activeCls, levelName, round, studentName, isMobile) {
  const tt = ensureTTState();
  const students = activeCls.students || [];
  const stuIdx = students.indexOf(studentName);
  const rec = getTTStudentRecord(activeCls, levelName, studentName, round);
  const tt1Rec = getTTStudentRecord(activeCls, levelName, studentName, 1);
  const st = getTTRecordStatus(rec);
  const examLabel = round === 1 ? '期中考' : '期末考';
  const scorePreview = formatTTScoreLine(round, rec.oralScore, rec.writtenScore);
  const fullNotesA = buildTTFullNotesA(rec, round);
  const pendingMakeups = getPendingMakeupRecordsForStudent(activeCls.id, studentName);

  const selectedLines = new Set(
    String(rec.notesA || '').split('\n').map(l => l.trim()).filter(Boolean)
  );
  const aCats = TT_PHRASE_CATS.filter(c => c.target === 'A');
  const activePhrases = (tt.phrases && tt.phrases[ttActivePhraseCat]) || [];
  const parentPhrases = (tt.phrases && tt.phrases.parent) || [];

  const makeupAlertHtml = pendingMakeups.length > 0 ? `
    <div class="rounded-xl border border-rose-200/80 dark:border-rose-800/70 bg-[#FFF8F8] dark:bg-rose-950/30 p-3 space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold text-[#BE123C] dark:text-rose-300">尚有 ${pendingMakeups.length} 堂未補課</span>
        <button type="button" onclick="ttAppendMakeupReminder()" class="shrink-0 h-[28px] inline-flex items-center px-2.5 rounded-lg bg-[#BE123C] text-white text-[11px] font-bold hover:bg-rose-700 whitespace-nowrap">＋加入告知事項</button>
      </div>
      <div class="text-xs text-rose-900/80 dark:text-rose-200/90 space-y-0.5 tabular-nums">
        ${pendingMakeups.slice(0, 4).map(r => `
          <div>• ${escapeHtml(r.lesson || '未填課次')}（${escapeHtml(r.date || '')} 請假）— ${r.status === 'scheduled' ? `已排 ${escapeHtml(r.makeupDate || '')} ${escapeHtml(r.makeupTime || '')}` : '尚未安排補課'}</div>
        `).join('')}
      </div>
    </div>
  ` : '';

  const tt1RefHtml = round === 2 && (tt1Rec.notesA || tt1Rec.oralScore || tt1Rec.writtenScore || tt1Rec.notesB) ? `
    <div class="rounded-xl border border-brand-200 dark:border-brand-800/70 bg-brand-50/50 dark:bg-brand-950/30 overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-brand-100/60 dark:bg-brand-900/40">
        <button type="button" onclick="ttToggleTT1Ref()" class="text-xs font-bold text-brand-900 dark:text-brand-200">
          ${ttShowTT1Ref ? '▾' : '▸'} 第 1 次電訪紀錄對照 ${tt1Rec.date ? `(${escapeHtml(tt1Rec.date)})` : ''}
        </button>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="ttCopyFromTT1()" class="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-brand-200 dark:border-brand-700 text-[11px] font-semibold text-brand-700 dark:text-brand-300">帶入評語微調</button>
          <button type="button" onclick="ttTogglePhrase('與前半期狀況相異不大')" class="px-2 py-0.5 rounded-md bg-brand-600 text-white text-[11px] font-semibold">＋與前半期相異不大</button>
        </div>
      </div>
      ${ttShowTT1Ref ? `
        <div class="px-3 py-2.5 text-xs space-y-1 text-slate-700 dark:text-slate-300">
          ${(tt1Rec.oralScore || tt1Rec.writtenScore) ? `<div class="font-bold text-brand-700 dark:text-brand-300">${escapeHtml(formatTTScoreLine(1, tt1Rec.oralScore, tt1Rec.writtenScore))}</div>` : ''}
          ${tt1Rec.notesA ? `<div class="whitespace-pre-line leading-relaxed">${escapeHtml(tt1Rec.notesA)}</div>` : ''}
          ${tt1Rec.notesB ? `<div class="pt-1 border-t border-brand-200/60 dark:border-brand-800/50 text-slate-500 dark:text-slate-400"><b>家長意見：</b>${escapeHtml(tt1Rec.notesB)}</div>` : ''}
        </div>
      ` : ''}
    </div>
  ` : '';

  return `
    <div class="flex flex-col ${isMobile ? 'h-full' : 'max-h-[calc(100vh-8.5rem)] rounded-2xl border border-slate-200/80 dark:border-slate-800'} bg-white dark:bg-slate-900 overflow-hidden">
      <!-- 編輯器頂部（固定不捲動） -->
      <div class="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div class="flex items-center gap-2.5 min-w-0">
          ${isMobile ? `<button type="button" onclick="ttCloseMobileEditor()" class="w-8 h-8 -ml-1 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 text-base font-bold shrink-0">←</button>` : ''}
          <span class="w-7 h-7 rounded-lg bg-brand-600 text-white text-xs font-bold tabular-nums inline-flex items-center justify-center shrink-0">${stuIdx + 1}</span>
          <div class="min-w-0">
            <div class="text-base font-bold text-brand-900 dark:text-slate-100 truncate">${escapeHtml(studentName)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(levelName)} · 第 ${round} 次電訪 · ${examLabel}階段</div>
          </div>
        </div>
        <button type="button" onclick="ttToggleCompleted()" class="shrink-0 h-[34px] inline-flex items-center px-3 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
          rec.completed
            ? 'bg-[#15803D] text-white border-[#15803D]'
            : st === 'prepped'
            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-brand-500'
        }">${rec.completed ? '✓ 已完成' : (st === 'prepped' ? '已備好 · 標記完成' : '標記完成')}</button>
      </div>

      <!-- 內容捲動區 -->
      <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
        ${makeupAlertHtml}
        ${tt1RefHtml}

        <!-- 聯絡方式與日期時間 -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-brand-900 dark:text-slate-200">聯絡方式與時間</span>
            <button type="button" onclick="ttStampNow()" class="shrink-0 h-[30px] inline-flex items-center px-2.5 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-semibold whitespace-nowrap hover:bg-brand-100 transition-colors">填入現在時間</button>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="ttSetField('contactMethod','phone')" class="h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              rec.contactMethod === 'phone'
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
            }">電訪 <span class="text-[10px] opacity-75">(表格留空)</span></button>
            <button type="button" onclick="ttSetField('contactMethod','in_person')" class="h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              rec.contactMethod === 'in_person'
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
            }">面談 <span class="text-[10px] opacity-75">(填面談)</span></button>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">日期（如 12/9）</label>
              <input type="text" placeholder="12/9" value="${escapeHtml(rec.date)}" oninput="ttOnDateInput(this.value)" class="w-full h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 text-sm tabular-nums outline-none focus:bg-white focus:border-brand-500 transition-colors" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">時間（選填，如 19:30）</label>
              <input type="text" placeholder="19:30" value="${escapeHtml(rec.time)}" oninput="ttOnTextInput('time', this.value)" class="w-full h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 text-sm tabular-nums outline-none focus:bg-white focus:border-brand-500 transition-colors" />
            </div>
          </div>
        </div>

        <!-- 期中/期末口試與筆試分數 -->
        <div class="rounded-xl border border-brand-200/80 dark:border-brand-800/70 bg-brand-50/45 dark:bg-brand-950/25 p-3.5 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-brand-900 dark:text-brand-200">${examLabel}成績（自動排在第一行）</span>
            <span class="shrink-0 text-[11px] text-slate-500 dark:text-brand-400 whitespace-nowrap">留空不顯示</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-medium text-brand-800/80 dark:text-brand-200/80 mb-1">${examLabel}口試分數</label>
              <input type="text" inputmode="decimal" placeholder="例如 95" value="${escapeHtml(rec.oralScore)}" oninput="ttOnTextInput('oralScore', this.value)" class="w-full h-[38px] rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 px-3 text-sm font-bold tabular-nums outline-none focus:border-brand-600" />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-brand-800/80 dark:text-brand-200/80 mb-1">${examLabel}筆試分數</label>
              <input type="text" inputmode="decimal" placeholder="例如 92" value="${escapeHtml(rec.writtenScore)}" oninput="ttOnTextInput('writtenScore', this.value)" class="w-full h-[38px] rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 px-3 text-sm font-bold tabular-nums outline-none focus:border-brand-600" />
            </div>
          </div>
          <div id="tt-score-preview-line" class="${scorePreview ? '' : 'hidden'} text-xs bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-800 rounded-lg px-2.5 py-1.5 text-brand-800 dark:text-brand-300 font-medium tabular-nums">
            自動帶入首行：<b class="font-bold">${escapeHtml(scorePreview)}</b>
          </div>
        </div>

        <!-- A. 主動告知家長部份 -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-brand-900 dark:text-slate-200">A. 主動告知家長部份</span>
            <button type="button" onclick="ttOpenPhraseModal()" class="shrink-0 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline whitespace-nowrap">自訂常用語</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${aCats.map(c => `
              <button type="button" onclick="ttSelectPhraseCat('${c.key}')" class="h-[32px] inline-flex items-center px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                ttActivePhraseCat === c.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 hover:text-brand-700'
              }">${c.label}</button>
            `).join('')}
          </div>
          ${renderTTPhraseChipsAreaHtml(ttActivePhraseCat, activePhrases, selectedLines)}
          <textarea id="tt-notes-a-input" rows="4" placeholder="點選上方常用語或自由輸入（上課與外師互動、作業、單字狀況…）" oninput="ttOnTextInput('notesA', this.value)" class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-2.5 text-sm leading-relaxed outline-none focus:bg-white focus:border-brand-500 transition-colors">${escapeHtml(rec.notesA)}</textarea>
        </div>

        <!-- B. 訪談家長意見 -->
        <div class="space-y-2.5">
          <span class="text-xs font-bold text-brand-900 dark:text-slate-200">B. 訪談家長意見（紀錄）</span>
          <div class="flex flex-wrap gap-1.5">
            ${parentPhrases.map(p => {
              const on = String(rec.notesB || '').trim() === p;
              return `
                <button type="button" onclick="ttQuickParent('${escapeJsAttr(p)}')" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  on
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                }">${escapeHtml(p)}</button>
              `;
            }).join('')}
          </div>
          <textarea id="tt-notes-b-input" rows="2" placeholder="例如：沒問題、請外師多鼓勵發言…" oninput="ttOnTextInput('notesB', this.value)" class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-2.5 text-sm leading-relaxed outline-none focus:bg-white focus:border-brand-500 transition-colors">${escapeHtml(rec.notesB)}</textarea>
        </div>

        <!-- 即時 Excel 預覽 -->
        <div class="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-800/50 p-3 space-y-2">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">匯出主任 Excel 預覽</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-700 p-2.5">
              <div class="text-[10px] font-semibold text-slate-400 mb-1">A. 主動告知家長部份</div>
              <div id="tt-preview-a" class="whitespace-pre-line leading-relaxed">${fullNotesA ? escapeHtml(fullNotesA) : '<span class="text-slate-300 dark:text-slate-600">（尚未填寫）</span>'}</div>
            </div>
            <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-700 p-2.5">
              <div class="text-[10px] font-semibold text-slate-400 mb-1">B. 訪談家長意見</div>
              <div id="tt-preview-b" class="whitespace-pre-line leading-relaxed">${rec.notesB && rec.notesB.trim() ? escapeHtml(rec.notesB.trim()) : '<span class="text-slate-300 dark:text-slate-600">（尚未填寫）</span>'}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部上下位快速切換（固定不捲動、等高對齊） -->
      <div class="shrink-0 flex items-center justify-between px-4 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button type="button" onclick="ttStepStudent(-1)" ${stuIdx <= 0 ? 'disabled' : ''} class="h-[38px] min-w-[88px] inline-flex items-center justify-center px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap disabled:opacity-40">← 上一位</button>
        <span class="text-xs font-semibold text-slate-500 tabular-nums">${stuIdx + 1} / ${students.length}</span>
        <button type="button" onclick="ttStepStudent(1)" ${stuIdx >= students.length - 1 ? 'disabled' : ''} class="h-[38px] min-w-[88px] inline-flex items-center justify-center px-3.5 rounded-xl border border-brand-600 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold whitespace-nowrap disabled:opacity-40">下一位 →</button>
      </div>
    </div>
  `;
}

function renderTTPhraseChipsAreaHtml(catKey, phrasesList, selectedLines) {
  const isTieredCat = TT_TIERED_CAT_SET.has(catKey);
  if (!isTieredCat) {
    return `
      <div class="flex flex-wrap gap-1.5">
        ${phrasesList.map(p => {
          const on = selectedLines.has(p);
          return `
            <button type="button" onclick="ttTogglePhrase('${escapeJsAttr(p)}')" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left transition ${
              on
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400'
            }">${on ? '✓ ' : '+ '}${escapeHtml(p)}</button>
          `;
        }).join('')}
      </div>
    `;
  }

  const groups = { weak: [], mid: [], strong: [], custom: [] };
  phrasesList.forEach(p => {
    const t = getTTPhraseTier(p);
    if (groups[t]) groups[t].push(p);
    else groups.custom.push(p);
  });

  const filterBar = `
    <div class="flex items-center gap-1.5 pb-1">
      <span class="text-[11px] font-semibold text-slate-400">快速篩選：</span>
      ${[
        { id: 'all', label: '全部', cls: 'bg-brand-600 text-white' },
        { id: 'weak', label: '弱', cls: 'bg-[#BE123C] text-white' },
        { id: 'mid', label: '中', cls: 'bg-brand-600 text-white' },
        { id: 'strong', label: '強', cls: 'bg-[#15803D] text-white' }
      ].map(f => `
        <button type="button" onclick="ttSetTierFilter('${f.id}')" class="px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
          ttActiveTierFilter === f.id
            ? f.cls
            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
        }">${f.label}</button>
      `).join('')}
    </div>
  `;

  const order = ttActiveTierFilter === 'all'
    ? ['weak', 'mid', 'strong', 'custom']
    : [ttActiveTierFilter];

  return `
    <div class="space-y-2">
      ${filterBar}
      ${order.map(tierKey => {
        const list = groups[tierKey];
        if (!list.length) return '';
        const meta = TT_TIER_META[tierKey];
        return `
          <div class="flex items-start gap-2">
            <span class="shrink-0 mt-1 px-1.5 py-0.5 rounded-md border text-[10px] font-extrabold ${meta.badgeClass}">${meta.label}</span>
            <div class="flex flex-wrap gap-1.5 flex-1">
              ${list.map(p => {
                const on = selectedLines.has(p);
                return `
                  <button type="button" onclick="ttTogglePhrase('${escapeJsAttr(p)}')" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left transition ${
                    on ? meta.activeClass : meta.idleClass
                  }">${on ? '✓ ' : '+ '}${escapeHtml(p)}</button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// 避免輸入文字時整個 DOM 重繪導致游標跳動
function refreshTTDynamicParts() {
  const activeCls = getActiveTTClass();
  if (!activeCls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(activeCls);
  const rec = getTTStudentRecord(activeCls, levelName, ttSelectedStudentName, round);

  const scoreLine = formatTTScoreLine(round, rec.oralScore, rec.writtenScore);
  const scoreEl = document.getElementById('tt-score-preview-line');
  if (scoreEl) {
    scoreEl.classList.toggle('hidden', !scoreLine);
    scoreEl.innerHTML = `自動帶入首行：<b>${escapeHtml(scoreLine)}</b>`;
  }
  const fullA = buildTTFullNotesA(rec, round);
  const pa = document.getElementById('tt-preview-a');
  if (pa) pa.innerHTML = fullA ? escapeHtml(fullA) : '<span class="text-slate-300 dark:text-slate-600">（尚未填寫）</span>';
  const pb = document.getElementById('tt-preview-b');
  if (pb) pb.innerHTML = rec.notesB && rec.notesB.trim() ? escapeHtml(rec.notesB.trim()) : '<span class="text-slate-300 dark:text-slate-600">（尚未填寫）</span>';

  // 更新左側卡片清單（不重繪右側輸入框）
  const q = ttSearchQuery.trim().toLowerCase();
  const filtered = (activeCls.students || [])
    .map((name, idx) => ({ name, idx }))
    .filter(item => {
      if (q && !item.name.toLowerCase().includes(q)) return false;
      const st = getTTRecordStatus(getTTStudentRecord(activeCls, levelName, item.name, round));
      if (ttFilterMode === 'pending') return st !== 'done';
      if (ttFilterMode === 'prepped') return st === 'prepped';
      if (ttFilterMode === 'done') return st === 'done';
      return true;
    });
  const listEl = document.getElementById('tt-student-list');
  if (listEl) listEl.innerHTML = renderTTStudentCardsHtml(activeCls, levelName, round, filtered);
}

// ==================== 互動操作函式 ====================
function ttSwitchClassLevel(levelName) {
  const cls = getActiveTTClass();
  if (!cls) return;
  const cs = ensureTTClassState(cls);
  if (!cs.levels[levelName]) {
    cs.levels[levelName] = createEmptyTTLevelBucket(levelName);
  }
  cs.activeLevel = levelName;
  saveData();
  renderTTCallsView();
}

function ttSwitchRound(r) {
  const cls = getActiveTTClass();
  if (!cls) return;
  const cs = ensureTTClassState(cls);
  cs.activeRound = r === 2 ? 2 : 1;
  saveData();
  renderTTCallsView();
}

function ttSelectClass(classId) {
  const tt = ensureTTState();
  tt.activeClassId = classId;
  ttMobileEditorOpen = false;
  const cls = getActiveTTClass();
  ttSelectedStudentName = cls && cls.students && cls.students[0] ? cls.students[0] : null;
  saveData();
  renderTTCallsView();
}

function ttSelectStudent(name) {
  ttSelectedStudentName = name;
  if (window.innerWidth < 1024) {
    ttMobileEditorOpen = true;
  }
  renderTTCallsView();
}

function ttCloseMobileEditor() {
  ttMobileEditorOpen = false;
  renderTTCallsView();
}

function ttStepStudent(delta) {
  const cls = getActiveTTClass();
  if (!cls) return;
  const idx = (cls.students || []).indexOf(ttSelectedStudentName);
  const next = idx + delta;
  if (next >= 0 && next < cls.students.length) {
    ttSelectedStudentName = cls.students[next];
    renderTTCallsView();
  }
}

function ttSetFilter(mode) {
  ttFilterMode = mode;
  renderTTCallsView();
}

function ttOnSearch(val) {
  ttSearchQuery = val;
  refreshTTDynamicParts();
}

function ttToggleMetaPanel() {
  ttMetaPanelOpen = !ttMetaPanelOpen;
  renderTTCallsView();
}

function ttToggleAutoFillHeader(checked) {
  const tt = ensureTTState();
  tt.autoFillHeader = Boolean(checked);
  saveData();
}

function ttUpdateClassMeta(field, val) {
  const cls = getActiveTTClass();
  if (!cls) return;
  const { bucket } = getActiveTTLevelBucket(cls);
  if (!bucket.meta) bucket.meta = { classCode: '', teacher: '', ta: '' };
  bucket.meta[field] = val;
  saveData();
}

function ttToggleTT1Ref() {
  ttShowTT1Ref = !ttShowTT1Ref;
  renderTTCallsView();
}

function ttSelectPhraseCat(cat) {
  ttActivePhraseCat = cat;
  ttActiveTierFilter = 'all';
  renderTTCallsView();
}

function ttSetTierFilter(tier) {
  ttActiveTierFilter = tier;
  renderTTCallsView();
}

function ttSetField(field, value) {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { [field]: value });
}

function ttOnTextInput(field, value) {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { [field]: value }, true);
}

function ttOnDateInput(value) {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  const patch = { date: value };
  if (value.trim()) patch.completed = true;
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, patch, true);
}

function ttToggleCompleted() {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  const curr = getTTStudentRecord(cls, levelName, ttSelectedStudentName, round);
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { completed: !curr.completed });
}

function ttStampNow() {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  const curr = getTTStudentRecord(cls, levelName, ttSelectedStudentName, round);
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, {
    date: getTTNowDateMD(),
    time: curr.contactMethod === 'phone' ? getTTNowTimeHHMM() : curr.time,
    completed: true
  });
  showToast('已帶入現在日期時間並標記完成');
}

function ttTogglePhrase(phrase) {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  const curr = getTTStudentRecord(cls, levelName, ttSelectedStudentName, round);
  const lines = String(curr.notesA || '').split('\n').map(l => l.trim()).filter(Boolean);
  const idx = lines.indexOf(phrase);
  const nextLines = idx >= 0 ? lines.filter((_, i) => i !== idx) : [...lines, phrase];
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { notesA: nextLines.join('\n') });
}

function ttQuickParent(text) {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName, round } = getActiveTTLevelBucket(cls);
  const curr = getTTStudentRecord(cls, levelName, ttSelectedStudentName, round);
  if (text === '沒問題' || text === '無問題') {
    updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { notesB: text });
    return;
  }
  const existing = String(curr.notesB || '').trim();
  let nextB = text;
  if (existing && existing !== '沒問題' && existing !== '無問題') {
    nextB = existing.includes(text) ? existing : `${existing}\n${text}`;
  }
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, round, { notesB: nextB });
}

function ttCopyFromTT1() {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const { levelName } = getActiveTTLevelBucket(cls);
  const tt1 = getTTStudentRecord(cls, levelName, ttSelectedStudentName, 1);
  updateTTStudentRecord(cls, levelName, ttSelectedStudentName, 2, { notesA: tt1.notesA });
  showToast('已帶入第 1 次評語，可直接微調');
}

function ttAppendMakeupReminder() {
  const cls = getActiveTTClass();
  if (!cls || !ttSelectedStudentName) return;
  const pending = getPendingMakeupRecordsForStudent(cls.id, ttSelectedStudentName);
  if (!pending.length) return;
  const lessons = pending.map(r => r.lesson || r.date).filter(Boolean).join('、');
  const line = `提醒家長安排補課（${lessons}）`;
  ttTogglePhrase(line);
}

// ==================== 該班新增級數（升等 / 補建舊級數） ====================
function ttOpenNewLevelModal() {
  const cls = getActiveTTClass();
  if (!cls) return;
  const cs = ensureTTClassState(cls);
  const suggested = suggestNextLevelName(cs.activeLevel) || '';
  const input = prompt(
    `為「${cls.name}」新增一個電訪級數紀錄（例如：TEPI10、TEPI22）：\n舊級數（${cs.activeLevel}）的紀錄會完整保留，隨時可切換查看。`,
    suggested
  );
  if (!input || !input.trim()) return;
  const newLvl = input.trim();
  if (!cs.levels[newLvl]) {
    const prevMeta = cs.levels[cs.activeLevel] ? cs.levels[cs.activeLevel].meta : null;
    cs.levels[newLvl] = createEmptyTTLevelBucket(newLvl, prevMeta);
  }
  cs.activeLevel = newLvl;
  cs.activeRound = 1;

  if (appData.levels && !appData.levels.includes(newLvl)) {
    appData.levels.push(newLvl);
  }
  if (cls.level !== newLvl) {
    const syncClassLevel = confirm(
      `要順便把「班級與名單」中「${cls.name}」目前的綁定級數也更新為 ${newLvl} 嗎？\n（若只是補建舊級數紀錄，按「取消」即可，不會影響補課追蹤）`
    );
    if (syncClassLevel) {
      cls.level = newLvl;
    }
  }

  saveData();
  refreshAllViews();
  renderTTCallsView();
  showToast(`已為「${cls.name}」切換至級數 ${newLvl}`);
}

// ==================== 常用語庫 Modal ====================
function ttOpenPhraseModal() {
  const modal = document.getElementById('tt-phrase-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  renderTTPhraseModal();
}

function ttClosePhraseModal() {
  document.getElementById('tt-phrase-modal')?.classList.add('hidden');
  renderTTCallsView();
}

function renderTTPhraseModal() {
  const body = document.getElementById('tt-phrase-modal-body');
  if (!body) return;
  const tt = ensureTTState();
  const items = (tt.phrases && tt.phrases[ttPhraseMgrCat]) || [];
  const isTieredCat = TT_TIERED_CAT_SET.has(ttPhraseMgrCat);
  body.innerHTML = `
    <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-slate-200 dark:border-slate-800">
      ${TT_PHRASE_CATS.map(c => `
        <button type="button" onclick="ttPhraseMgrCat='${c.key}';renderTTPhraseModal();" class="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
          ttPhraseMgrCat === c.key ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
        }">${c.label}</button>
      `).join('')}
    </div>
    <div class="flex gap-2 pt-3">
      ${isTieredCat ? `
        <select id="tt-new-phrase-tier" class="h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs font-bold outline-none">
          <option value="weak">弱</option>
          <option value="mid" selected>中</option>
          <option value="strong">強</option>
        </select>
      ` : ''}
      <input type="text" id="tt-new-phrase-input" placeholder="輸入你想新增的常用評語…" onkeydown="if(event.key==='Enter')ttAddCustomPhrase()" class="flex-1 h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm outline-none" />
      <button type="button" onclick="ttAddCustomPhrase()" class="px-4 h-[38px] rounded-xl bg-brand-600 text-white text-xs font-bold">新增</button>
    </div>
    <div class="space-y-1.5 pt-3 max-h-60 overflow-y-auto">
      ${items.map((p, i) => {
        const t = isTieredCat ? getTTPhraseTier(p) : null;
        const tMeta = t ? TT_TIER_META[t] : null;
        return `
          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
            <div class="flex items-center gap-2 min-w-0">
              ${tMeta ? `<span class="shrink-0 px-1.5 py-0.5 rounded border text-[10px] font-bold ${tMeta.badgeClass}">${tMeta.label}</span>` : ''}
              <span class="truncate">${escapeHtml(p)}</span>
            </div>
            <button type="button" onclick="ttRemoveCustomPhrase(${i})" class="text-rose-500 hover:text-rose-700 font-bold px-1.5 shrink-0">✕</button>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function ttAddCustomPhrase() {
  const inp = document.getElementById('tt-new-phrase-input');
  const val = inp ? inp.value.trim() : '';
  if (!val) return;
  const tt = ensureTTState();
  const tierSel = document.getElementById('tt-new-phrase-tier');
  if (tierSel && tierSel.value) {
    if (!tt.phraseTiers) tt.phraseTiers = {};
    tt.phraseTiers[val] = tierSel.value;
  }
  if (!tt.phrases[ttPhraseMgrCat].includes(val)) {
    tt.phrases[ttPhraseMgrCat].push(val);
    saveData();
  }
  renderTTPhraseModal();
}

function ttRemoveCustomPhrase(idx) {
  const tt = ensureTTState();
  tt.phrases[ttPhraseMgrCat].splice(idx, 1);
  saveData();
  renderTTPhraseModal();
}

function ttResetDefaultPhrases() {
  const tt = ensureTTState();
  tt.phraseTiers = {};
  tt.phrasesVersion = TT_PHRASES_VERSION;
  tt.phrases = {
    interaction: [...TT_DEFAULT_PHRASES.interaction],
    homework: [...TT_DEFAULT_PHRASES.homework],
    vocab: [...TT_DEFAULT_PHRASES.vocab],
    exam: [...TT_DEFAULT_PHRASES.exam],
    extra: [...TT_DEFAULT_PHRASES.extra],
    parent: [...TT_DEFAULT_PHRASES.parent]
  };
  saveData();
  renderTTPhraseModal();
  showToast('已恢復預設常用語');
}

// ==================== 匯出主任原格式 Excel (.xlsx) ====================
function ttEscapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function ttSetXmlCellValue(xml, cellRef, value) {
  const re = new RegExp(`<c\\s+r="${cellRef}"([^>]*?)(?:\\/>|>[\\s\\S]*?<\\/c>)`);
  const m = xml.match(re);
  if (!m) return xml;
  const sm = m[1].match(/\bs="(\d+)"/);
  const styleAttr = sm ? ` s="${sm[1]}"` : '';
  if (!value) return xml.replace(re, `<c r="${cellRef}"${styleAttr}/>`);
  return xml.replace(
    re,
    `<c r="${cellRef}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${ttEscapeXml(value)}</t></is></c>`
  );
}

function ttPatchSheetXml(sheetXml, cls, levelName, round, offset, autoFillHeader) {
  let xml = sheetXml;
  const meta = getTTClassMeta(cls, levelName);
  if (autoFillHeader) {
    const classCodeText = meta.classCode.trim() ? ` Class Code: ${meta.classCode.trim()}` : ' Class Code:';
    const teacherText = meta.teacher.trim() ? `Teacher: ${meta.teacher.trim()}` : 'Teacher:';
    const roundText = ` 此為本學期第    ${round}    次的電話教學`;
    const taText = meta.ta.trim() ? `TA: ${meta.ta.trim()}` : 'TA:                      ';
    TT_HEADER_ROWS.forEach(hr => {
      xml = ttSetXmlCellValue(xml, `A${hr}`, classCodeText);
      xml = ttSetXmlCellValue(xml, `E${hr}`, teacherText);
      xml = ttSetXmlCellValue(xml, `G${hr}`, roundText);
      xml = ttSetXmlCellValue(xml, `M${hr}`, taText);
    });
  }

  const students = cls.students || [];
  for (let i = 0; i < TT_STUDENT_START_ROWS.length; i++) {
    const r = TT_STUDENT_START_ROWS[i];
    const sName = students[offset + i];
    if (!sName) {
      xml = ttSetXmlCellValue(xml, `A${r}`, '');
      xml = ttSetXmlCellValue(xml, `B${r}`, '');
      xml = ttSetXmlCellValue(xml, `D${r}`, '');
      xml = ttSetXmlCellValue(xml, `E${r}`, '');
      xml = ttSetXmlCellValue(xml, `L${r}`, '');
      xml = ttSetXmlCellValue(xml, `M${r}`, '');
      continue;
    }
    const rec = getTTStudentRecord(cls, levelName, sName, round);
    xml = ttSetXmlCellValue(xml, `A${r}`, sName.trim());
    xml = ttSetXmlCellValue(xml, `B${r}`, rec.contactMethod === 'in_person' ? '面談' : '');
    xml = ttSetXmlCellValue(xml, `D${r}`, (rec.date || '').trim());
    xml = ttSetXmlCellValue(xml, `E${r}`, (rec.time || '').trim());
    xml = ttSetXmlCellValue(xml, `L${r}`, buildTTFullNotesA(rec, round));
    xml = ttSetXmlCellValue(xml, `M${r}`, (rec.notesB || '').trim());
  }
  return xml;
}

async function ttExportDirectorExcel() {
  const cls = getActiveTTClass();
  if (!cls) return;
  if (typeof JSZip === 'undefined') {
    showToast('Excel 匯出元件尚未載入完成，請稍後再試', '!');
    return;
  }
  const tt = ensureTTState();
  const { levelName, round } = getActiveTTLevelBucket(cls);

  try {
    const res = await fetch('./template.xlsx');
    if (!res.ok) throw new Error('找不到 template.xlsx 範本檔');
    const buf = await res.arrayBuffer();
    const zip = await JSZip.loadAsync(buf);

    const s1 = zip.file('xl/worksheets/sheet1.xml');
    const s2 = zip.file('xl/worksheets/sheet2.xml');
    if (!s1 || !s2) throw new Error('範本檔工作表結構異常');

    zip.file('xl/worksheets/sheet1.xml', ttPatchSheetXml(await s1.async('string'), cls, levelName, round, 0, tt.autoFillHeader));
    zip.file('xl/worksheets/sheet2.xml', ttPatchSheetXml(await s2.async('string'), cls, levelName, round, 10, tt.autoFillHeader));

    const blob = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const safeName = (cls.name || '班級').replace(/[\\/:*?"<>|]/g, '_');
    const safeLvl = (levelName || '').replace(/[\\/:*?"<>|]/g, '_');
    const fileName = `${safeName}_${safeLvl}_TT${round}_${ymd}.xlsx`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`已匯出主任專用檔：${fileName}`);
  } catch (err) {
    console.error(err);
    showToast('匯出失敗：' + (err.message || err), '!');
  }
}

// ==================== 匯入舊電訪 Excel 與手機備忘錄 ====================
function ttOpenImportModal() {
  ttPendingExcelImport = null;
  document.getElementById('tt-import-modal')?.classList.remove('hidden');
  renderTTImportModal();
}

function ttCloseImportModal() {
  document.getElementById('tt-import-modal')?.classList.add('hidden');
}

function renderTTImportModal() {
  const body = document.getElementById('tt-import-modal-body');
  if (!body) return;
  const cls = getActiveTTClass();
  const activeInfo = cls ? getActiveTTLevelBucket(cls) : { levelName: '', round: 1 };
  const round = activeInfo.round;

  body.innerHTML = `
    <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
      <button type="button" onclick="ttImportTab='excel';renderTTImportModal();" class="py-2 rounded-lg text-xs font-bold ${ttImportTab === 'excel' ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-xs' : 'text-slate-500'}">📊 匯入舊電訪 Excel</button>
      <button type="button" onclick="ttImportTab='memo';renderTTImportModal();" class="py-2 rounded-lg text-xs font-bold ${ttImportTab === 'memo' ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-xs' : 'text-slate-500'}">📝 貼上手機備忘錄</button>
    </div>

    ${ttImportTab === 'excel' ? `
      <div class="space-y-3">
        <div class="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 text-center space-y-2">
          <div class="text-sm font-bold">選擇你原本的電訪表 (.xls / .xlsx)</div>
          <p class="text-xs text-slate-500">會自動抓出全班學生與原本電訪紀錄，可直接建立成共用班級或匯入目前班級指定級數！</p>
          <label class="inline-flex items-center px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold cursor-pointer hover:bg-brand-700">
            選擇 Excel 檔案
            <input type="file" accept=".xls,.xlsx,.ods" onchange="ttHandleExcelFile(event)" class="hidden" />
          </label>
        </div>
        ${ttPendingExcelImport ? `
          <div class="rounded-xl border border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/30 p-3.5 space-y-3">
            <div class="text-xs font-bold text-brand-800 dark:text-brand-300">已偵測到 ${ttPendingExcelImport.students.length} 位學生：</div>
            <div class="flex flex-wrap gap-1">
              ${ttPendingExcelImport.students.map(s => `<span class="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-800 text-xs">${escapeHtml(s.name)}</span>`).join('')}
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="tt-imp-cls-name" value="${escapeHtml(ttPendingExcelImport.suggestedName)}" placeholder="班級名稱" class="h-[36px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs" />
              <input type="text" id="tt-imp-cls-level" value="${escapeHtml(ttPendingExcelImport.suggestedCode)}" placeholder="級數 (如 TEPI09)" class="h-[36px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs" />
            </div>
            <label class="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" id="tt-imp-with-rec" checked class="rounded text-brand-600" />
              連同原本電訪內容一起匯入到「第 ${round} 次電訪」
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onclick="ttCommitExcelImport('new_class')" class="py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">建立為新班級（共用名單）</button>
              ${cls ? `<button type="button" onclick="ttCommitExcelImport('merge_current')" class="py-2 rounded-xl border border-brand-600 text-brand-700 dark:text-brand-300 text-xs font-bold">匯入到「${escapeHtml(cls.name)}」</button>` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    ` : `
      <div class="space-y-3">
        <div class="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl space-y-1">
          <div class="font-bold text-slate-700 dark:text-slate-200">自動配對「${escapeHtml(cls ? cls.name : '無')} · ${escapeHtml(activeInfo.levelName)}」第 ${round} 次電訪：</div>
          <pre class="text-[11px] bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700 overflow-x-auto">Allen 12/9 面談 口96 筆92 上課互動佳 作業優 沒問題\nRoy 12/17 19:30 口88 筆84 單字ok 家長:希望多練口說</pre>
        </div>
        <textarea id="tt-memo-textarea" rows="6" placeholder="把手機備忘錄貼在這裡…" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm outline-none"></textarea>
        <button type="button" onclick="ttApplyMemoImport()" ${!cls ? 'disabled' : ''} class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold disabled:opacity-40">解析並套用到第 ${round} 次電訪</button>
      </div>
    `}
  `;
}

async function ttHandleExcelFile(ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  if (typeof XLSX === 'undefined') {
    showToast('Excel 解析元件尚未載入完成', '!');
    return;
  }
  try {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const sheets = wb.SheetNames.filter(n => n.toLowerCase().includes('new version'));
    const scanOrder = sheets.length ? [...sheets].sort((a, b) => a.length - b.length || a.localeCompare(b)) : wb.SheetNames;

    const students = [];
    const seen = new Set();
    scanOrder.forEach(sName => {
      const ws = wb.Sheets[sName];
      if (!ws) return;
      const f4 = ws['F4'] && ws['F4'].v ? String(ws['F4'].v) : '';
      if (!f4.includes('學習態度') && !f4.includes('Attitude')) return;
      TT_STUDENT_START_ROWS.forEach(r => {
        const name = ws[`A${r}`] && ws[`A${r}`].v ? String(ws[`A${r}`].v).trim() : '';
        if (!name || seen.has(name.toLowerCase())) return;
        seen.add(name.toLowerCase());
        const tel = ws[`B${r}`] && ws[`B${r}`].v ? String(ws[`B${r}`].v).trim() : '';
        const dateCell = ws[`D${r}`];
        let dateStr = '';
        if (dateCell) {
          if (dateCell.w) dateStr = String(dateCell.w).trim();
          else if (typeof dateCell.v === 'number') {
            const d = XLSX.SSF.parse_date_code(dateCell.v);
            if (d) dateStr = `${d.m}/${d.d}`;
          }
        }
        const timeCell = ws[`E${r}`];
        let timeStr = '';
        if (timeCell) {
          if (timeCell.w) timeStr = String(timeCell.w).trim().slice(0, 5);
          else if (typeof timeCell.v === 'number' && timeCell.v < 1) {
            const mins = Math.round(timeCell.v * 24 * 60);
            timeStr = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
          }
        }
        students.push({
          name,
          contactMethod: tel.includes('面談') ? 'in_person' : 'phone',
          date: dateStr,
          time: timeStr,
          notesA: ws[`L${r}`] && ws[`L${r}`].v ? String(ws[`L${r}`].v).trim() : '',
          notesB: ws[`M${r}`] && ws[`M${r}`].v ? String(ws[`M${r}`].v).trim() : ''
        });
      });
    });

    if (!students.length) {
      showToast('此檔案未偵測到電訪表學生名單', '!');
      return;
    }
    const base = file.name.replace(/\.(xlsx?|ods)$/i, '');
    const codeM = base.match(/\b([A-Z]{2,6}\d{2,4})\b/);
    const teacherM = base.match(/^([A-Za-z\u4e00-\u9fff]+)/);
    const code = codeM ? codeM[1] : '';
    ttPendingExcelImport = {
      suggestedName: code && teacherM ? `${code} (${teacherM[1]})` : (code || base),
      suggestedCode: code || ((appData.levels && appData.levels[0]) || 'TEPI09'),
      students: students.slice(0, 18)
    };
    renderTTImportModal();
  } catch (err) {
    showToast('解析 Excel 失敗：' + (err.message || err), '!');
  }
}

function ttCommitExcelImport(mode) {
  if (!ttPendingExcelImport) return;
  const tt = ensureTTState();
  const withRec = document.getElementById('tt-imp-with-rec')?.checked;
  const clsLevel = (document.getElementById('tt-imp-cls-level')?.value || '').trim() || ttPendingExcelImport.suggestedCode || 'TEPI09';

  let targetCls = getActiveTTClass();
  if (mode === 'new_class' || !targetCls) {
    const clsName = (document.getElementById('tt-imp-cls-name')?.value || '').trim() || ttPendingExcelImport.suggestedName;
    if (!appData.levels.includes(clsLevel)) appData.levels.push(clsLevel);
    targetCls = {
      id: 'cls_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: clsName,
      level: clsLevel,
      students: ttPendingExcelImport.students.map(s => s.name)
    };
    appData.classes.push(targetCls);
    tt.activeClassId = targetCls.id;
  } else {
    const existingLower = new Set((targetCls.students || []).map(s => s.toLowerCase()));
    ttPendingExcelImport.students.forEach(s => {
      if ((targetCls.students || []).length < 18 && !existingLower.has(s.name.toLowerCase())) {
        targetCls.students.push(s.name);
        existingLower.add(s.name.toLowerCase());
      }
    });
  }

  const cs = ensureTTClassState(targetCls);
  if (!cs.levels[clsLevel]) {
    cs.levels[clsLevel] = createEmptyTTLevelBucket(clsLevel);
  }
  cs.activeLevel = clsLevel;
  const round = cs.activeRound;

  if (withRec) {
    const bucket = cs.levels[clsLevel];
    if (!bucket.records) bucket.records = {};
    const key = round === 2 ? 'tt2' : 'tt1';
    ttPendingExcelImport.students.forEach(s => {
      if (!bucket.records[s.name]) {
        bucket.records[s.name] = { tt1: createEmptyTTRecord(), tt2: createEmptyTTRecord() };
      }
      bucket.records[s.name][key] = Object.assign(createEmptyTTRecord(), {
        contactMethod: s.contactMethod,
        date: s.date,
        time: s.time,
        notesA: s.notesA,
        notesB: s.notesB,
        completed: Boolean(s.date || s.notesB),
        updatedAt: new Date().toISOString()
      });
    });
  }

  saveData();
  ttCloseImportModal();
  refreshAllViews();
  renderTTCallsView();
  showToast(`已匯入「${targetCls.name} · ${clsLevel}」共 ${ttPendingExcelImport.students.length} 位學生`);
}

function ttApplyMemoImport() {
  const cls = getActiveTTClass();
  if (!cls) return;
  const raw = document.getElementById('tt-memo-textarea')?.value || '';
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const students = [...(cls.students || [])].sort((a, b) => b.length - a.length);
  const { levelName, round } = getActiveTTLevelBucket(cls);
  let matchedCount = 0;

  lines.forEach(line => {
    const lower = line.toLowerCase();
    const stu = students.find(n => {
      const nl = n.toLowerCase();
      return lower === nl || lower.startsWith(nl + ' ') || lower.startsWith(nl + ':') || lower.startsWith(nl + '：') || lower.startsWith(nl + ',') || lower.startsWith(nl + '，') || lower.startsWith(nl + '\t');
    });
    if (!stu) return;

    let rest = line.slice(stu.length).replace(/^[\s:：,，\-]+/, '');
    const patch = {};
    const dm = rest.match(/\b(\d{1,2}\/\d{1,2})\b/);
    if (dm) { patch.date = dm[1]; patch.completed = true; rest = rest.replace(dm[0], ' '); }
    const tm = rest.match(/\b(\d{1,2}:\d{2})\b/);
    if (tm) {
      const [h, m] = tm[1].split(':');
      patch.time = `${h.padStart(2, '0')}:${m}`;
      rest = rest.replace(tm[0], ' ');
    }
    if (rest.includes('面談')) { patch.contactMethod = 'in_person'; rest = rest.replace(/面談/g, ' '); }
    else if (rest.includes('電訪')) { patch.contactMethod = 'phone'; rest = rest.replace(/電訪/g, ' '); }

    const om = rest.match(/口(?:試)?[\s:：]*(\d{1,3}(?:\.\d+)?)/);
    if (om) { patch.oralScore = om[1]; rest = rest.replace(om[0], ' '); }
    const wm = rest.match(/筆(?:試)?[\s:：]*(\d{1,3}(?:\.\d+)?)/);
    if (wm) { patch.writtenScore = wm[1]; rest = rest.replace(wm[0], ' '); }

    const pm = rest.match(/家長(?:意見|回饋)?[\s:：]+(.+)$/);
    if (pm) { patch.notesB = pm[1].trim(); rest = rest.slice(0, pm.index).trim(); }
    else if (/(?:沒問題|無問題)$/.test(rest.trim())) {
      const endM = rest.trim().match(/(沒問題|無問題)$/);
      if (endM) { patch.notesB = endM[1]; rest = rest.trim().slice(0, -endM[1].length).trim(); }
    }

    const cleaned = rest.replace(/\s{2,}/g, '\n').replace(/^[，,、\s]+|[，,、\s]+$/g, '').trim();
    if (cleaned) {
      const curr = getTTStudentRecord(cls, levelName, stu, round);
      patch.notesA = curr.notesA && curr.notesA.trim() ? `${curr.notesA.trim()}\n${cleaned}` : cleaned;
    }

    if (Object.keys(patch).length) {
      updateTTStudentRecord(cls, levelName, stu, round, patch, true);
      matchedCount++;
    }
  });

  if (matchedCount === 0) {
    showToast('沒有配對到目前班級的學生姓名，請確認每行開頭為學生英文名', '!');
    return;
  }
  ttCloseImportModal();
  renderTTCallsView();
  showToast(`已成功套用 ${matchedCount} 筆手機備忘錄紀錄！`);
}
