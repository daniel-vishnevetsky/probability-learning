const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
const tutor = 'אתה מתרגל בקורס הסתברות ת׳. ענה בעברית בהירה. שמור על סימון מדויק וציין הנחות חסרות. בקורס התפלגות גאומטרית ובינומית שלילית סופרות גם את הניסיון המוצלח האחרון. אל תמציא נתונים.';
let apiKey = '';

function element(tag, text = '', className = '') {
 const node = document.createElement(tag);
 node.textContent = text;
 node.className = className;
 return node;
}

function status() {
 const node = element('div', '', 'assistant-status');
 node.setAttribute('role', 'status');
 return node;
}

export function renderConnection() {
 const section = element('section', '', 'overview-card connection-card');
 const title = element('h2', 'חיבור לעוזר Gemini');
 const help = element('p', 'העוזר דורש מפתח אישי. המפתח נשמר בזיכרון של הלשונית עד לרענון, והשאלה נשלחת ל־Google רק בלחיצה על כפתור השליחה.');
 const studio = element('a', 'יצירת מפתח ב־Google AI Studio');
 studio.href = 'https://aistudio.google.com/apikey';
 studio.target = '_blank';
 studio.rel = 'noopener noreferrer';
 const form = element('form', '', 'key-form');
 const label = element('label', 'מפתח Gemini');
 const field = element('input');
 field.type = 'password';
 field.autocomplete = 'off';
 field.spellcheck = false;
 field.dir = 'ltr';
 field.required = true;
 label.append(field);
 const save = element('button', 'הפעלת העוזר', 'primary');
 save.type = 'submit';
 const clear = element('button', 'ניתוק');
 clear.type = 'button';
 clear.hidden = !apiKey;
 const feedback = status();
 if (apiKey) feedback.textContent = 'העוזר מחובר בלשונית הזו.';
 form.append(label, save, clear);
 form.onsubmit = event => {
  event.preventDefault();
  const entered = field.value.trim();
  if (!entered) {
   feedback.textContent = 'יש להזין מפתח.';
   return;
  }
  apiKey = entered;
  field.value = '';
  clear.hidden = false;
  location.hash = 'assistant';
 };
 clear.onclick = () => {
  apiKey = '';
  field.value = '';
  clear.hidden = true;
  feedback.textContent = 'המפתח הוסר.';
  if (location.hash === '#assistant') location.hash = 'home';
 };
 section.append(title, help, studio, form, feedback);
 return section;
}

async function generate(prompt, schema) {
 const generationConfig = { maxOutputTokens: 1600 };
 if (schema) {
  generationConfig.responseMimeType = 'application/json';
  generationConfig.responseSchema = schema;
 }
 const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
  body: JSON.stringify({
   systemInstruction: { parts: [{text: tutor}] },
   contents: [{ role: 'user', parts: [{text: prompt}] }],
   generationConfig
  }),
  signal: AbortSignal.timeout(25000)
 });
 if (response.status === 429) throw new Error('מכסת Gemini הגיעה למגבלה. אפשר לנסות שוב מאוחר יותר.');
 if ([400, 401, 403].includes(response.status)) {
  throw new Error('Gemini דחה את הבקשה. בדקו שהמפתח פעיל ומוגדר ל־Gemini API.');
 }
 if (!response.ok) throw new Error('Gemini לא זמין כרגע. אפשר לנסות שוב.');
 const payload = await response.json();
 const parts = payload.candidates?.[0]?.content?.parts ?? [];
 const answer = parts.filter(part => !part.thought).map(part => part.text ?? '').join('').trim();
 if (!answer) throw new Error('לא התקבלה תשובה מ־Gemini. נסו לנסח את השאלה מחדש.');
 return answer;
}

async function respond(button, output, action) {
 button.disabled = true;
 output.textContent = 'ממתין לתשובה מ־Gemini…';
 try {
  await action();
 } catch (error) {
  output.textContent = error.name === 'TimeoutError' || error instanceof TypeError
   ? 'החיבור ל־Gemini לא הושלם. בדקו את החיבור לאינטרנט ונסו שוב.'
   : error instanceof SyntaxError ? 'התשובה שהתקבלה לא הייתה תקינה. נסו שוב.' : error.message;
 } finally {
  button.disabled = false;
 }
}

const quizSchema = {
 type: 'OBJECT',
 properties: {
  statement: {type: 'STRING'},
  correct: {type: 'BOOLEAN'},
  explanation: {type: 'STRING'}
 },
 required: ['statement', 'correct', 'explanation']
};

export function renderAssistant(container) {
 const page = element('section', '', 'overview');
 const heading = element('section', '', 'overview-card');
 heading.append(element('h1', 'עוזר הסתברות'), element('p', 'מזהים את הכלי המתאים ומקבלים רמז לצעד הראשון.'));
 page.append(heading);
 container.append(page);
 if (!apiKey) {
  page.append(renderConnection());
  return;
 }
 const settings = element('details', '', 'assistant-settings');
 settings.append(element('summary', 'ניהול החיבור ל־Gemini'), renderConnection());
 const grid = element('div', '', 'assistant-grid');
 const question = element('form', '', 'overview-card');
 const label = element('label', 'שאלת ההסתברות שלך');
 const input = element('textarea');
 input.rows = 5;
 input.maxLength = 2400;
 input.required = true;
 input.placeholder = 'למשל, איך מזהים אם שאלה דורשת הסתברות שלמה או בייס?';
 label.append(input);
 const ask = element('button', 'קבלת רמז', 'primary');
 ask.type = 'submit';
 const answer = status();
 question.append(element('h2', 'זיהוי שיטת פתרון'), label, ask, answer);
 question.onsubmit = event => {
  event.preventDefault();
  const prompt = input.value.trim();
  if (!apiKey || !prompt || ask.disabled) {
   if (!apiKey) answer.textContent = 'כדי להמשיך, חברו מפתח Gemini.';
   return;
  }
  respond(ask, answer, async () => {
   answer.textContent = await generate('הסבר בקצרה מה הנושא, באיזה כלי להשתמש ולמה, ותן רק רמז לצעד הראשון. כתוב טקסט פשוט בלי Markdown.\n\nשאלה:\n' + prompt);
  });
 };

 const quiz = element('section', '', 'overview-card');
 const create = element('button', 'הגרלת טענה', 'primary');
 const quizOutput = status();
 quiz.append(element('h2', 'נכון או לא נכון'), element('p', 'טענת תיאוריה חדשה על החומר שנלמד, עם משוב אחרי הבחירה.'), create, quizOutput);
 create.onclick = () => {
  if (!apiKey) {
   quizOutput.textContent = 'כדי להמשיך, חברו מפתח Gemini.';
   return;
  }
  respond(create, quizOutput, async () => {
   const data = JSON.parse(await generate('צור טענת נכון או לא נכון אחת, חד־משמעית וקצרה. בחר נושא מתוך קומבינטוריקה, מאורעות, מותנית ובייס, אי־תלות, אמינות, התפלגויות בדידות או כדים. כלול הסבר קצר שמכריע את הטענה. ערבב בין טענות נכונות לשגויות.', quizSchema));
   if (typeof data.statement !== 'string' || typeof data.correct !== 'boolean' || typeof data.explanation !== 'string') throw new SyntaxError();
   const controls = element('div', '', 'actions');
   quizOutput.replaceChildren(element('p', data.statement), controls);
   for (const [text, choice] of [['נכון', true], ['לא נכון', false]]) {
    const option = element('button', text);
    option.onclick = () => {
     controls.replaceChildren();
     quizOutput.append(element('p', (data.correct === choice ? 'בחירה נכונה. ' : 'כדאי לבדוק שוב. ') + data.explanation, 'feedback'));
    };
    controls.append(option);
   }
  });
 };
 grid.append(question, quiz);
 page.append(grid, settings);
}
