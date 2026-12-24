# משלחת החשבון

משחק חשבון לטאבלט לילדים בני 4–6. הגרסה המוכנה: `dist/math-expedition.html`, קובץ אחד שכולל איורים ושמע ולא פונה לרשת.

**לשחק:** https://gals184-pixel.github.io/math-expedition/

## פקודות
| פקודה | מה היא עושה |
|---|---|
| `npm install` | התקנה ראשונה |
| `npm test` | בדיקות לוגיקה ותוכן |
| `npm run audio` | יוצרת קריינות למשפטים חדשים או כאלה שהנוסח שלהם השתנה (Windows עם קול עברי) |
| `npm run build` | אורזת מחדש את `dist/math-expedition.html` |
| `node scripts/serve.mjs` | מגישה את המשחק ב-http://localhost:4173 |

בדיקת מסע מלא בדפדפן: להדביק את `scripts/walkthrough.js` בקונסולה של המשחק.

## מה משנים ואיפה
- **כמויות, מספר משימות, רמות, שמות תחנות:** `content/missions.js`
- **ניסוחים:** `content/texts.js`. מילה שנקראת לא נכון מנקדים ברשימה `SAY`, והטקסט שעל המסך לא משתנה.
- **איורים ואייקונים:** `src/art/*.svg`
- **גרירה או לחיצה:** `drag: true` לתחנה ב-`content/missions.js`. הניסוח ב-`content/texts.js` כתוב לגרירה.
- **צבעים:** בראש `src/styles.css`

אחרי שינוי: `npm test`, ואז `npm run audio`, ואז `npm run build`.

## החלפה להקלטה אנושית
`audio/phrases.csv` מפרט את כל המשפטים ושם הקובץ של כל אחד. מקליטים, שומרים כ-MP3 באותו שם בתיקיית `audio`, ומריצים `npm run build`. הקלטות נשמרות כל עוד הנוסח לא השתנה. `npm run audio -- --all` דורס את כולן.
