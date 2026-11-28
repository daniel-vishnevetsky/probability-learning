import { chapterGuide } from './lesson-guide.js';

export const chapters = [
 {
  id: 'counting', topic: 'קומבינטוריקה', tool: 'count',
  intro: 'קודים, סידורים, בחירת קבוצות וחלוקת עצמים.',
  steps: ['תאר במילים מה נחשב תוצאה אחת.', 'בדוק אם החלפת שני פריטים יוצרת תוצאה חדשה.', 'בדוק אם מותר לבחור שוב את אותו סוג, והאם בוחרים את כל העצמים או רק חלק.', 'כפול אפשרויות בשלבים עם מספר המשכים מתאים, וחבר ספירות של מקרים זרים.'],
  formulas: [['סדר משנה, יש חזרות', 'nᵏ'], ['סדר משנה, אין חזרות', 'n!/(n−k)!'], ['קבוצה בלי חזרות', 'C(n,k)'], ['כמויות מ־n סוגים, k פריטים', 'C(n+k−1,k)'], ['תמורה של כל העצמים השונים', 'n!'], ['תמורה עם קבוצות של עצמים זהים', 'n!/(q₁!⋯qₘ!)']],
  example: ['מתוך 8 אנשים בוחרים 3 נציגים. כמה אפשרויות יש, וכמה אם ממנים גם יו״ר מבין הנציגים?', 'לקבוצה בלבד, הסדר לא משנה ואין חזרות. יש 56 קבוצות, כי C(8,3) = 56.', 'לכל קבוצה יש 3 בחירות ליו״ר. לכן יש 56·3 = 168 אפשרויות עם יו״ר.'],
  trap: 'לפני בחירת נוסחה, הגדר אם לתפקידים כמו יו״ר יש משמעות בתוצאה.'
 },
 {
  id: 'events', topic: 'מאורעות', tool: 'venn',
  intro: 'מרחב מדגם, איחוד, חיתוך, משלים ודה מורגן.',
  steps: ['הגדר מהי תוצאה אחת במרחב המדגם.', 'תרגם את הדרישה למאורע. ״לפחות אחד״ הוא איחוד, ו״שניהם״ הוא חיתוך.', 'בדוק אם המשלים או פירוק למקרים זרים מקצרים את הספירה.'],
  formulas: [['משלים', 'P(Aᶜ) = 1 − P(A)'], ['איחוד שני מאורעות', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)'], ['דה מורגן', '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ']],
  example: ['זורקים שתי קוביות הוגנות באופן בלתי תלוי. מה ההסתברות שלפחות באחת יוצא 6?', 'במשלים, באף אחת לא יוצא 6. ההסתברות היא (5/6)² = 25/36.', 'מחסרים מ־1 ומקבלים 11/36.'],
  trap: 'ב״לפחות אחד״, תוצאה שבה שניהם התרחשו שייכת לאיחוד פעם אחת.'
 },
 {
  id: 'conditioning', topic: 'מותנית ובייס', title: 'הסתברות מותנית ובייס', tool: 'bayes',
  intro: 'כלל הכפל, הסתברות שלמה וזיהוי המקור אחרי תצפית.',
  steps: ['סמן מה מבקשים ומה כבר נתון. הנתון מופיע מימין לקו ההתניה.', 'אם יש כמה מקורות אפשריים, בנה חלוקה למקרים זרים וממצים.', 'חשב את המסלולים המשותפים בעזרת כלל הכפל. להשגת הסתברות התוצאה, חבר את המסלולים. לזיהוי המקור אחרי תצפית, חלק את המסלול המבוקש בסכום.'],
  formulas: [['מותנית, בהנחה ש־P(B)>0', 'P(A | B) = P(A ∩ B)/P(B)'], ['כלל הכפל', 'P(A ∩ B) = P(A)P(B | A)'], ['הסתברות שלמה', 'P(B) = Σᵢ P(Aᵢ)P(B | Aᵢ)'], ['בייס', 'P(Aᵢ | B) = P(Aᵢ)P(B | Aᵢ)/P(B)']],
  example: ['מכונה א׳ מייצרת 60% מהחלקים, עם 2% פגומים. מכונה ב׳ מייצרת את השאר, עם 5% פגומים. נמצא חלק פגום. מה הסיכוי שהוא ממכונה ב׳?', 'מסלול א׳ ופגום שווה 0.60·0.02 = 0.012. מסלול ב׳ ופגום שווה 0.40·0.05 = 0.020. סכום המסלולים לפגום הוא 0.032.', 'מחלקים את מסלול ב׳ ופגום בסכום, ומקבלים 0.020/0.032 = 5/8.'],
  trap: 'המכנה בבייס הוא הסתברות התצפית מכל המקורות האפשריים.'
 },
 {
  id: 'independence', topic: 'אי־תלות', tool: 'independence',
  intro: 'הבחנה בין זרות, אי־תלות בזוגות ואי־תלות במשותף.',
  steps: ['חשב את ההסתברויות של כל מאורע ואת הסתברות החיתוך.', 'בדוק אם החיתוך שווה למכפלת ההסתברויות.', 'אם שואלים על אי־תלות במשותף, בדוק כל תת־קבוצה מגודל 2 ומעלה.'],
  formulas: [['אי־תלות', 'P(A ∩ B) = P(A)P(B)'], ['זרות', 'A ∩ B = ∅']],
  example: ['בשתי הטלות מטבע הוגן ובלתי תלויות, A הוא עץ בראשונה, B הוא עץ בשנייה ו־C הוא ששתי התוצאות זהות. האם יש אי־תלות במשותף?', 'כל מאורע בהסתברות 1/2. לכל זוג, החיתוך כולל בדיוק תוצאה אחת מתוך ארבע, ולכן יש אי־תלות בזוגות.', 'החיתוך של שלושתם הוא עץ בשתי ההטלות, בהסתברות 1/4. המכפלה היא 1/8, ולכן אין אי־תלות במשותף.'],
  trap: 'מאורעות זרים עם הסתברויות חיוביות תלויים, כי החיתוך אפס והמכפלה חיובית.'
 },
 {
  id: 'reliability', topic: 'אמינות', tool: 'reliability',
  intro: 'חיבורים בטור ובמקביל והתניה על רכיב משותף.',
  steps: ['תרגם ״המערכת עובדת״ למאורע שמציין אילו רכיבים חייבים לעבוד.', 'בטור דרושים כולם. במקביל מספיק אחד, ולכן נוח לחשב את המשלים.', 'כשהמסלולים חולקים רכיב, שקול להתנות על מצבו לפני חישוב הסתברות ההצלחה.'],
  formulas: [['טור עם רכיבים בלתי תלויים', 'P(S) = ∏ᵢ pᵢ'], ['מקביל עם רכיבים בלתי תלויים', 'P(S) = 1 − ∏ᵢ(1−pᵢ)']],
  example: ['רכיב מרכזי באמינות 0.9 מחובר בטור לשני רכיבים במקביל, באמינויות 0.8 ו־0.7. הרכיבים בלתי תלויים. מה אמינות המערכת?', 'במקביל, שני הרכיבים נכשלים בהסתברות 0.2·0.3 = 0.06. לכן לפחות אחד עובד בהסתברות 0.94.', 'נדרש שגם הרכיב המרכזי יעבוד, ולכן אמינות המערכת היא 0.9·0.94 = 0.846.'],
  trap: 'מסלולים שחולקים רכיב יכולים להיות תלויים גם כשהרכיבים עצמם בלתי תלויים.'
 },
 {
  id: 'distributions', topic: 'משתנים בדידים', title: 'משתנים מקריים בדידים', tool: 'discrete',
  intro: 'תומך, פונקציית מסה, פונקציית התפלגות וזיהוי התפלגויות.',
  steps: ['הגדר במילים מה המשתנה סופר ורשום את הערכים האפשריים שלו.', 'בדוק אם מספר הניסויים קבוע או אם עוצרים בהצלחה מסוימת. בדוק אי־תלות והסתברות הצלחה קבועה לפני שימוש במודל ברנולי.', 'תרגם את השאלה להסתברות בנקודה, עד סף או בתחום.'],
  formulas: [['בינומית, הצלחות ב־n ניסויים', 'P(X=k) = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ'], ['גאומטרית, ניסיונות עד הצלחה ראשונה', 'P(X=k) = (1−p)ᵏ⁻¹p'], ['בינומית שלילית, ניסיונות עד הצלחה r', 'P(X=k) = C(k−1,r−1)pʳ(1−p)ᵏ⁻ʳ'], ['מצטברת', 'F(x) = P(X ≤ x)']],
  example: ['בניסיונות ברנולי בלתי תלויים, הסתברות ההצלחה היא 1/4. מה ההסתברות שההצלחה השנייה תגיע בניסיון הרביעי?', 'הניסיון הרביעי חייב להיות הצלחה. בשלושת הראשונים יש הצלחה אחת בדיוק, במיקום כלשהו מתוך שלושה.', 'מכפילים ומקבלים C(3,1)·(1/4)²·(3/4)² = 27/256.'],
  trap: 'בקורס סופרים את הניסיון המוצלח האחרון כחלק מזמן ההמתנה.'
 },
 {
  id: 'sequences', topic: 'רצפים וכדים', tool: 'urn',
  intro: 'כלל הכפל כשההרכב מתעדכן, רצפים והתניה על מצב.',
  steps: ['רשום מה ידוע על מצב הכד בכל שלב ומה משתנה בעקבות התוצאה.', 'למסלול נתון, כפול את הסתברות כל שלב בהינתן מה שקרה לפניו.', 'אם כמה סדרים מובילים למאורע המבוקש, חבר את ההסתברויות של הסדרים הזרים.'],
  formulas: [['מסלול בן שני שלבים', 'P(A ∩ B) = P(A)P(B | A)']],
  example: ['בכד יש 3 כדורים אדומים ו־2 כחולים. שולפים שניים בלי החזרה. מה ההסתברות לצבעים שונים?', 'אדום ואז כחול מתקבל בהסתברות (3/5)(2/4). כחול ואז אדום מתקבל בהסתברות (2/5)(3/4).', 'שני הסדרים זרים. מחברים ומקבלים 3/5.'],
  trap: 'בלי החזרה, גם המונה וגם המכנה בשלב השני תלויים בהרכב שנשאר.'
 }
];

function element(tag, text = '', className = '') {
 const node = document.createElement(tag);
 node.textContent = text;
 node.className = className;
 return node;
}

function section(title, className = '') {
 const node = element('section', '', 'lesson-card ' + className);
 node.append(element('h2', title));
 return node;
}

function probabilityTree() {
 const tree = section('עץ הסתברות · דוגמת המכונות');
 const groups = element('div', '', 'tree-groups');
 const result = element('p', 'בחרו ענף כדי לראות איך מכפילים לאורך המסלול.', 'feedback');
 result.setAttribute('aria-live', 'polite');
 const buttons = [];
 for (const [machine, share, defect, good] of [
  ['א׳', '0.60', '0.02', '0.98'],
  ['ב׳', '0.40', '0.05', '0.95']
 ]) {
  const branch = element('div', '', 'tree-branch');
  branch.append(element('strong', 'מכונה ' + machine + ' · ' + share));
  for (const [outcome, chance] of [['פגום', defect], ['תקין', good]]) {
   const button = element('button', outcome + ' · ' + chance);
   button.setAttribute('aria-pressed', 'false');
   buttons.push(button);
   button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    const product = (Number(share) * Number(chance)).toFixed(3);
    const equation = element('bdi', share + ' × ' + chance + ' = ' + product);
    result.replaceChildren('מכונה ' + machine + ' וגם ' + outcome + ' · ', equation);
   };
   branch.append(button);
  }
  groups.append(branch);
 }
 tree.append(groups, result);
 return tree;
}

export function renderChapter(container, chapter) {
 const lesson = element('article', '', 'lesson');
 const heading = element('header', '', 'lesson-heading');
 const back = element('a', 'כל הפרקים', 'back-link');
 back.href = '#chapters';
 heading.append(back, element('h1', chapter.title ?? chapter.topic), element('p', chapter.intro));
 lesson.append(heading, chapterGuide(chapter.id));

 const procedure = section('סד״פ לפתרון');
 const steps = element('ol', '', 'lesson-steps');
 steps.append(...chapter.steps.map(step => element('li', step)));
 procedure.append(steps, element('p', chapter.trap, 'lesson-tip'));

 const formulas = section('נוסחאות שימושיות');
 const cards = element('dl', '', 'formula-grid');
 for (const [label, expression] of chapter.formulas) {
  const card = element('div', '', 'formula-card');
  const formula = element('dd', expression);
  formula.dir = 'ltr';
  card.append(element('dt', label), formula);
  cards.append(card);
 }
 formulas.append(cards);

 const example = section('דוגמה פתורה');
 const reveal = element('details');
 reveal.append(element('summary', 'חשיפת דרך הפתרון'));
 for (const step of chapter.example.slice(1)) reveal.append(element('p', step));
 example.append(element('p', chapter.example[0]), reveal);

 lesson.append(procedure, formulas, example);
 if (chapter.id === 'conditioning') lesson.append(probabilityTree());
 const interactive = element('div');
 if (chapter.tool) lesson.append(interactive);
 const practice = element('section', '', 'lesson-practice');
 const link = element('a', 'תרגול אמריקאי בנושא', 'primary link-button');
 link.href = '#chapter-quiz/' + chapter.id;
 practice.append(link);
 lesson.append(practice);
 container.append(lesson);
 return interactive;
}
