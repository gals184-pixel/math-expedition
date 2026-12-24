// Every sentence in the game. A phrase is { id, text }: text is shown, audio/<id>.mp3 is played.
// After changing wording run: npm run audio && npm run build

const NUM_M = ['אפס', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'];
const NUM_F = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר'];
export const NOUNS = {
  carrot: { fem: false, one: 'גזר', many: 'גזרים' },
  apple: { fem: false, one: 'תפוח', many: 'תפוחים' },
  stone: { fem: true, one: 'אבן', many: 'אבנים' },
};
const num = (item, n) => (NOUNS[item].fem ? NUM_F : NUM_M)[n];
export function amount(item, n) {
  const { one, many, fem } = NOUNS[item];
  if (n === 1) return `${one} ${fem ? 'אחת' : 'אחד'}`;
  if (n === 2) return `${fem ? 'שתי' : 'שני'} ${many}`;
  return `${num(item, n)} ${many}`;
}

const PRESS_CHECK = 'כשתסיימו, לחצו על בדיקה.';

// Vowel marks for words the Hebrew voice could misread. Used only for the audio.
const SAY = {
  'ספרו': 'סִפְרוּ', 'וספרו': 'וְסִפְרוּ', 'חברו': 'חַבְּרוּ', 'תנו': 'תְּנוּ', 'לחצו': 'לַחֲצוּ', 'גררו': 'גִּרְרוּ',
  'בחרו': 'בַּחֲרוּ', 'ובחרו': 'וּבַחֲרוּ', 'גזר': 'גֶּזֶר', 'גזרים': 'גְּזָרִים', 'בסל': 'בַּסַּל', 'לסל': 'לַסַּל', 'ובסל': 'וּבַסַּל',
  'שבצלחת': 'שֶׁבַּצַּלַּחַת', 'שבסל': 'שֶׁבַּסַּל', 'בצד': 'בַּצַּד', 'לצד': 'לַצַּד',
};
export const spoken = (text) => text.replace(/[א-ת]+/g, (w) => SAY[w] ?? w);

const p = (id, text) => ({ id, text });

export const UI = {
  title: 'משלחת החשבון',
  tagline: 'עוזרים לחיות היער וסופרים ביחד',
  start: 'מתחילים', check: 'בדיקה', hint: 'רמז', replay: 'השמעה חוזרת', map: 'חזרה למפה', mapShort: 'מפה',
  next: 'למשימה הבאה', nextStep: 'לשלב הבא', toSummary: 'לסיכום התחנה', again: 'לשחק שוב',
  same: 'אותה כמות', right: 'צד ימין', left: 'צד שמאל', skipDemo: 'דילוג', backToStones: 'חזרה לאבנים',
  done: 'הושלמה', mission: 'משימה', of: 'מתוך',
};

// Names of the areas on the mission screen.
export const AREAS = {
  kitchen: { box: 'צלחת', tray: 'סלסלה' },
  bridge: { box: 'הצד שמשלימים', tray: 'אבנים ליד הנהר', other: 'הצד השני' },
  market: { box: 'סל', tray: 'דוכן התפוחים', receiver: 'הקיפוד' },
};

export const PHRASES = {
  map: p('map', 'בחרו לאן תרצו לצאת'),
  noChoice: p('no-choice', 'בחרו תשובה ואז לחצו על בדיקה'),
};

export const stationIntro = (station) => p(`level-${station.id}`, `${station.name}. בחרו רמה.`);

const COUNT = NUM_F;
export const countPhrase = (n) => p(`count-${n}`, COUNT[n]);

export function instruction(stationId, item, step) {
  const { many } = NOUNS[item];
  const n = step.goal;
  switch (step.kind) {
    case 'make': return p(`make-${item}-${n}`, `שימו ${amount(item, n)} בצלחת, אחד בכל פעם. ${PRESS_CHECK}`);
    case 'fill': {
      const have = step.start === 1 ? `יש ${amount(item, 1)} בסל` : `יש ${amount(item, step.start)} בסל`;
      return p(`fill-${item}-${step.start}-${n}`, `${have}. הוסיפו ${many} עד שיהיו בו ${num(item, n)}. ${PRESS_CHECK}`);
    }
    case 'equal': return p('equal', `הוסיפו אבנים לצד שיש בו פחות, עד שתהיה אותה כמות בשני הצדדים. ${PRESS_CHECK}`);
    case 'take': return stationId === 'market'
      ? p(`give-${item}-${n}`, `עכשיו תנו לקיפוד ${amount(item, n)}. ${PRESS_CHECK}`)
      : p(`return-${item}-${n}`, `עכשיו החזירו ${amount(item, n)} לסלסלה. ${PRESS_CHECK}`);
    case 'compare': return p('compare', 'בחרו בצד שיש בו יותר אבנים. אם יש אותה כמות, לחצו על הכפתור באמצע. אחר כך לחצו על בדיקה.');
    case 'choose': return step.ask === 'added'
      ? p(`ask-added-${item}`, `כמה ${many} הוספתם לסל? בחרו את המספר ולחצו על בדיקה.`)
      : p(`ask-left-${item}`, `כמה ${many} נשארו ${stationId === 'market' ? 'בסל' : 'בצלחת'}? בחרו את המספר ולחצו על בדיקה.`);
  }
}

export function feedback(stationId, item, step, result) {
  const { one, many, fem } = NOUNS[item];
  const n = step.goal;
  const market = stationId === 'market';
  if (result === 'none') return PHRASES.noChoice;

  if (step.kind === 'compare') {
    if (result === 'wrong') return p('compare-wrong', 'בואו נחבר כל אבן לאבן בצד השני. מה נשאר בלי זוג?');
    return step.right === step.left
      ? p('compare-ok-same', 'נכון, בשני הצדדים יש אותה כמות')
      : p('compare-ok-more', 'נכון, בצד שבחרתם יש יותר אבנים');
  }

  if (step.kind === 'choose') {
    const place = market ? 'שבסל' : 'שבצלחת';
    if (step.ask === 'added') {
      return result === 'ok'
        ? p(`added-ok-${item}-${step.answer}`, `נכון! הוספתם ${amount(item, step.answer)}.`)
        : p(`added-wrong-${item}-${step.from}`, `בהתחלה היו בסל ${amount(item, step.from)}. ספרו רק את מה שהוספתם, ובחרו שוב.`);
    }
    return result === 'ok'
      ? p(`left-ok-${item}-${step.answer}`, `נכון! נשארו ${amount(item, step.answer)}.`)
      : p(`left-wrong-${item}`, `ספרו שוב את ה${many} ${place}, ובחרו שוב.`);
  }

  if (step.kind === 'take') {
    const id = `${market ? 'give' : 'return'}-${item}`;
    const [did, todo] = market ? ['נתתם לקיפוד', 'לתת'] : ['החזרתם לסלסלה', 'להחזיר'];
    const back = market ? 'לסל' : 'לצלחת';
    switch (result) {
      case 'ok': return p(`${id}-ok-${n}`, `${did} ${amount(item, n)}. תודה!`);
      case 'empty': return p(`${id}-empty`, `${market ? 'הקיפוד עוד מחכה' : 'הסלסלה עדיין ריקה'}. גררו ${one} ${market ? 'מהסל אל הקיפוד' : 'מהצלחת אל הסלסלה'}.`);
      case 'missing1': return p(`${id}-missing`, `כמעט! צריך ${todo} עוד ${one} אחד.`);
      case 'extra1': return p(`${id}-extra`, `יש ${one} אחד יותר מדי ${market ? 'אצל הקיפוד' : 'בסלסלה'}. גררו אותו בחזרה ${back}.`);
      default: return p(`${id}-recount-${n}`, `ביקשתי ${todo} ${amount(item, n)}. ספרו שוב כמה ${market ? 'נתתם' : 'החזרתם'}.`);
    }
  }

  // make, fill, equal
  const inBox = market ? 'בסל' : 'בצלחת';
  switch (result) {
    case 'ok': return step.kind === 'equal'
      ? p(`equal-ok-${n}`, `נכון! עכשיו יש ${amount(item, n)} בכל צד.`)
      : p(`amount-ok-${item}-${n}`, `ביקשתי ${amount(item, n)}, ו${inBox} יש ${num(item, n)}. תודה!`);
    case 'empty':
      if (step.kind === 'make') return p(`make-empty-${item}`, `הצלחת עדיין ריקה. גררו ${one} אל הצלחת`);
      if (step.kind === 'equal') return p('equal-empty', 'עוד לא הוספתם אבנים. גררו אבן אל הצד שמשלימים.');
      return p(`fill-empty-${item}`, `עוד לא הוספתם ${many}. גררו ${one} אל הסל.`);
    case 'missing1': return p(`missing-${item}`, fem ? `כמעט! חסרה עוד ${one} אחת` : `כמעט! חסר עוד ${one} אחד`);
    case 'extra1': return p(`extra-${item}`, fem
      ? `יש ${one} אחת יותר מדי. גררו אותה בחזרה אל הנהר`
      : `יש ${one} אחד יותר מדי. גררו אותו בחזרה ${market ? 'לדוכן' : 'לסלסלה'}`);
    default: return step.kind === 'equal'
      ? p('equal-recount', 'עדיין אין אותה כמות. ספרו שוב את האבנים בכל צד.')
      : p(`recount-${item}-${n}`, `ביקשתי ${amount(item, n)}. ספרו שוב את מה שיש ${inBox}.`);
  }
}

export function hint(stationId, item, step) {
  const { one, many } = NOUNS[item];
  const market = stationId === 'market';
  switch (step.kind) {
    case 'make': return p(`hint-make-${item}`, `גררו ${one} אחד אל הצלחת. ספרו כל ${one} פעם אחת.`);
    case 'fill': return p(`hint-fill-${item}`, `ספרו קודם מה כבר יש בסל, ואז הוסיפו רק את מה שחסר.`);
    case 'equal': return p('hint-equal', 'חברו כל אבן לאבן בצד השני. הוסיפו אבן במקום שחסר לה זוג.');
    case 'take': return market
      ? p(`hint-give-${item}`, `גררו ${one} אחד מהסל אל הקיפוד. ספרו רק את מה שנתתם.`)
      : p(`hint-return-${item}`, `גררו ${one} אחד מהצלחת אל הסלסלה. ספרו רק את מה שהחזרתם.`);
    case 'compare': return p('hint-compare', 'חברו כל אבן לאבן בצד השני, ובדקו אם נשארה אבן בלי זוג.');
    case 'choose': return step.ask === 'added'
      ? p(`hint-added-${item}`, `ספרו רק את ה${many} המסומנים. אלה ה${many} שהוספתם.`)
      : p(`hint-left-${item}`, `ספרו את ה${many} ${market ? 'שבסל' : 'שבצלחת'}, אחד אחד.`);
  }
}

// Shown once per visit to the game, the first time each kind of step appears.
export const demoKey = (stationId, step) => (step.kind === 'take' ? `take-${stationId}` : step.kind);
export function demo(stationId, item, step) {
  const { one } = NOUNS[item];
  switch (step.kind) {
    case 'make': return p('demo-make', `ככה משחקים: מניחים אצבע על ${one}, וגוררים אותו אל הצלחת.`);
    case 'fill': return p('demo-fill', `ככה משחקים: מניחים אצבע על ${one}, וגוררים אותו אל הסל.`);
    case 'equal': return p('demo-equal', 'ככה משחקים: מניחים אצבע על אבן, וגוררים אותה אל הצד שמשלימים.');
    case 'take': return stationId === 'market'
      ? p('demo-give', `ככה נותנים: גוררים ${one} מהסל אל הקיפוד.`)
      : p('demo-return', `ככה מחזירים: גוררים ${one} מהצלחת אל הסלסלה.`);
    case 'compare': return p('demo-compare', 'ככה בוחרים: לוחצים על צד אחד, או על הכפתור באמצע, ואז על בדיקה.');
    case 'choose': return p('demo-choose', 'ככה בוחרים: לוחצים על מספר, ואז על בדיקה.');
  }
}

const SKILLS = {
  'kitchen-beginner': 'ספרתם והכנתם לארנב בדיוק כמה שביקש!',
  'kitchen-advanced': 'ספרתם לבד והכנתם לארנב בדיוק כמה שביקש!',
  'kitchen-challenge': 'הכנתם, החזרתם, וידעתם כמה גזרים נשארו!',
  'bridge-beginner': 'השוויתם בין שני צדדים וגיליתם איפה יש יותר!',
  'bridge-advanced': 'השוויתם בין קבוצות גם כשהאבנים היו מסודרות אחרת!',
  'bridge-challenge': 'הוספתם אבנים עד שהייתה אותה כמות בשני הצדדים!',
  'market-beginner': 'עזרתם לקיפוד להשלים את סל התפוחים!',
  'market-advanced': 'השלמתם את הסל וידעתם כמה תפוחים הוספתם!',
  'market-challenge': 'השלמתם, נתתם, וידעתם כמה תפוחים נשארו!',
};
export const summary = (stationId, levelId, missionCount) => p(
  `summary-${stationId}-${levelId}`,
  `עזרתם לחיות והשלמתם ${missionCount === 1 ? 'משימה אחת' : missionCount === 2 ? 'שתי משימות' : `${NUM_F[missionCount]} משימות`}! ${SKILLS[`${stationId}-${levelId}`]}`,
);

// Every phrase the given stations can produce, without duplicates. Drives audio creation and tests.
export function allPhrases(stations) {
  const found = new Map();
  const add = (phrase) => {
    const old = found.get(phrase.id);
    if (old && old.text !== phrase.text) throw new Error(`Two texts share the id ${phrase.id}`);
    found.set(phrase.id, phrase);
  };
  Object.values(PHRASES).forEach(add);
  for (let n = 1; n <= 10; n++) add(countPhrase(n));
  for (const st of stations) {
    add(stationIntro(st));
    for (const [levelId, level] of Object.entries(st.levels)) {
      add(summary(st.id, levelId, level.missions.length));
      for (const step of level.missions.flat()) {
        add(instruction(st.id, st.item, step));
        add(hint(st.id, st.item, step));
        add(demo(st.id, st.item, step));
        const results = step.kind === 'compare' || step.kind === 'choose'
          ? ['ok', 'wrong', 'none'] : ['ok', 'empty', 'missing1', 'extra1', 'recount'];
        for (const r of results) add(feedback(st.id, st.item, step, r));
      }
    }
  }
  return [...found.values()];
}
