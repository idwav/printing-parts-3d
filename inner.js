const menuToggle = document.querySelector('.menu-toggle');
const menuLinks = document.querySelectorAll('.page-links a');

function closeMenu() {
  document.body.classList.remove('menu-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'פתיחת תפריט');
}

menuToggle?.addEventListener('click', () => {
  const isOpen = document.body.classList.toggle('menu-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', document.documentElement.lang === 'en' ? (isOpen ? 'Close menu' : 'Open menu') : (isOpen ? 'סגירת תפריט' : 'פתיחת תפריט'));
});

menuLinks.forEach((link) => link.addEventListener('click', closeMenu));

const languageSelect = document.querySelector('.language-select');
const headerNavLinks = document.querySelectorAll('.topbar > nav a');
const headerLabels = {
  he: {'about.html':'אודות', 'services.html':'השירותים שלנו', 'industries.html':'תעשיות', 'technologies.html':'טכנולוגיות', 'materials.html':'יכולות וחומרים', 'contact.html':'צור קשר'},
  en: {'about.html':'About', 'services.html':'Our services', 'industries.html':'Industries', 'technologies.html':'Technologies', 'materials.html':'Capabilities & Materials', 'contact.html':'Contact'},
};

const englishCopy = {
  'שדות המסומנים ב־':'Fields marked ', 'הם שדות חובה.':'are required.',
  'לא מוכרים מדפסות. מספקים שירותי הנדסה, תכנון וייצור.':'We don’t sell printers. We provide engineering, design and production services.',
  'אנחנו מספקים שירותי הנדסה, תכנון והדפסת תלת־ממד — מהגדרת הצורך ובחירת החומר ועד למוצר שעובד. אפשר להתחיל מרעיון, משרטוט או מקובץ, ולקבל ליווי לאורך הדרך.':'We provide engineering, design and 3D printing services — from defining your requirements and selecting materials to a working product. Start with an idea, a drawing or a file, with support throughout the process.',
  'הטכנולוגיה הנכונה':'The right technology',
  'מתחילה בדרישות':'starts with the requirements of the',
  'האם אתם מוכרים מדפסות?':'Do you sell printers?',
  'לא. אנחנו מספקים שירותי הנדסה, תכנון והדפסת תלת־ממד — מהרעיון או הקובץ שלכם ועד לחלק המוגמר. אפשר לפנות אלינו לתכנון, לייצור חלקים או לליווי לאורך התהליך.':'No. We provide engineering, design and 3D printing services — from your idea or file to the finished part. You can work with us on design, part production or support throughout the process.',
"תעשיות":"Industries",
"תעשיות שונות.":"Different industries.",
"חשיבה הנדסית אחת.":"One engineering approach.",
"מתחילים מהצורך.":"Start with the requirement.",
"כל תחום מביא איתו תנאי עבודה אחרים. אנחנו מחברים תכנון, חומר ותהליך ייצור לדרישות של החלק — מהדגם הראשון ועד לסדרה.":"Every industry brings different working conditions. We connect design, materials and production processes to the requirements of each part, from the first model to a production run.",
"התמונות בעמוד הן הדמיות להמחשת תהליכי העבודה, ולא תיעוד של פרויקטים בתעשיות המוצגות.":"Images on this page are illustrative visualizations of workflows, not records of projects in the industries shown.",
"מדטק":"Medtech",
"מפתחים. בודקים. משפרים.":"Develop. Test. Refine.",
"אבות טיפוס מאפשרים לבחון צורה, אחיזה והתאמה בין רכיבים לפני שמתקדמים בייצור. מגדירים מה רוצים ללמוד מכל דגם ובוחרים חומר ותהליך בהתאם.":"Prototypes help assess form, grip and component fit before production. We define what each model needs to demonstrate and select materials and processes accordingly.",
"מודלים לבדיקת הרכבה • מארזים בפיתוח • סבבי התאמה":"Assembly models • Development enclosures • Fit iterations",
"חקלאות":"Agriculture",
"מהצורך בשטח לתכנון של חלק.":"From field requirements to part design.",
"סביבת העבודה היא נקודת המוצא: שמש, לחות, לכלוך ועומסים. בוחנים את הממשק לציוד הקיים ומגדירים את הדרישות לפני בחירת חומר וייצור דגם לבדיקה.":"Working conditions come first: sunlight, moisture, dirt and loads. We review equipment interfaces and define requirements before selecting materials and producing a test model.",
"תושבות לחיישנים • מתאמים לציוד • בדיקות התאמה":"Sensor mounts • Equipment adapters • Fit checks",
"תעשיית המזון":"Food industry",
"חלק קטן. חלק מתהליך גדול.":"A small part in a larger process.",
"מתקנים ועזרי הרכבה נבחנים כחלק ממערך הייצור: מידות, ניקוי, טמפרטורה ותדירות שימוש. כשנדרש מגע עם מזון, ההתאמה והאישורים נבדקים בנפרד — הדפסה אינה אישור לשימוש.":"Fixtures and assembly aids are evaluated within the production process: dimensions, cleaning, temperature and frequency of use. Food-contact suitability and approvals require separate review; printing alone does not certify a part.",
"עזרי הרכבה • מחזיקים ומכוונים • דגמי בדיקה":"Assembly aids • Holders and guides • Test models",
"תעופה ואווירונאוטיקה":"Aerospace",
"בודקים את ההתאמה לפני ההרכבה.":"Check the fit before assembly.",
"מודלים לפיתוח מאפשרים לבחון ממשקים, נפחים וגישה לרכיבים. מתחילים מדרישות הפרויקט ומפרידים בין דגם לצורכי פיתוח לבין חלק שמיועד לשימוש מבצעי או לטיסה, הדורש אימות ואישורים מתאימים.":"Development models help assess interfaces, space and component access. We distinguish development models from operational or flight parts, which require appropriate validation and approvals.",
"מודלי נפח • בדיקות ממשקים • עזרי הרכבה":"Space models • Interface checks • Assembly aids",
"תעשיות ביטחוניות":"Defense industry",
"מדרישה מוגדרת לדגם שניתן לבדוק.":"From a defined requirement to a testable model.",
"תכנון וייצור לצורכי פיתוח, תוך התייחסות לממשקים ולתנאי העבודה שהוגדרו. פרטי פרויקט, תמונות ומידע טכני נכללים בפרסום רק לאחר אישור הלקוח.":"Design and production for development, accounting for defined interfaces and working conditions. Project details, images and technical information are published only with client approval.",
"מארזים לציוד • דגמי התאמה • מתקני בדיקה":"Equipment enclosures • Fit models • Test fixtures",
"רובוטיקה ורחפנים":"Robotics & drones",
"כל רכיב צריך למצוא את המקום שלו.":"Every component needs its place.",
"תושבות, מארזים וחלקי שילוב מחברים בין המבנה המכני לאלקטרוניקה. בוחנים מקום לחיווט, נגישות להרכבה והתאמה בין הרכיבים, ומתקדמים דרך דגמים וסבבי בדיקה.":"Mounts, enclosures and integration parts connect mechanical structures with electronics. We assess cable routing, assembly access and component fit through prototypes and test iterations.",
"תושבות חיישנים • מארזי אלקטרוניקה • שילוב רכיבים":"Sensor mounts • Electronics enclosures • Component integration",
"אלקטרוניקה וחומרה":"Electronics & hardware",
"מהמעגל למוצר שאפשר להרכיב.":"From a circuit to an assembled product.",
"המארז מתוכנן סביב הרכיבים ולא להפך. מגדירים נקודות חיבור, פתחים למחברים, גישה לתחזוקה ודרישות אוורור, ובודקים את ההרכבה בדגם פיזי לפני השלב הבא.":"Enclosures are designed around components. We define mounting points, connector openings, maintenance access and ventilation requirements, then assess assembly with a physical model.",
"מארזים מותאמים • פאנלים למחברים • בדיקות הרכבה":"Custom enclosures • Connector panels • Assembly checks",
  'אודות':'About','יכולות':'Capabilities','יכולות וחומרים':'Capabilities & Materials','יישומים':'Applications','צור קשר':'Contact',
  'דף הבית':'Home','יצירת קשר':'Contact','בדיקת פרויקט':'Project review','לכל הטכנולוגיות':'All technologies',
  'ניסיון הנדסי':'Engineering experience','שמלווה את הפרויקט':'that supports the project','עד לחלק המוגמר.':'through to the finished part.',
  'Printing Parts 3D מחברת בין שירותי הנדסה לבין ייצור בתלת־ממד. אנחנו מסייעים ללקוחות להפוך צורך לתכנון, לבחור דרך ייצור מתאימה ולהתקדם עד לחלק המוגמר, תוך התייחסות לתפקוד, לזמן ולתקציב.':'Printing Parts 3D connects engineering services with additive manufacturing. We help clients turn a need into a design, select the right production route, and progress to a finished part while accounting for function, schedule, and budget.',
  'הניסיון שלנו':'Our experience','יותר מ־20 שנות ניסיון':'More than 20 years of experience','בפרויקטים הנדסיים מורכבים.':'in complex engineering projects.','בפרויקטים הנדסיים מורכבים':'in complex engineering projects',
  'הניסיון שלנו מאפשר להסתכל על החלק בתוך ההקשר שלו: מה הוא צריך לעשות, לאילו רכיבים הוא מתחבר ובאילו תנאים הוא יעבוד. כך מקבלים החלטות מדויקות יותר בתכנון ובייצור.':'Our experience lets us evaluate each part in context: what it must do, what it connects to, and the conditions in which it will operate. This leads to better-informed design and production decisions.',
  'הליווי ההנדסי':'Engineering support','מגדירים את הדרך':'Defining the route','לפני שמתחילים לייצר.':'before production begins.','לפני שמתחילים לייצר':'before production begins',
  'אפשר לפנות אלינו עם קובץ מוכן, מודל שדורש התאמה או צורך שעדיין צריך לתכנן. נבחן את המידע, נגדיר את הדרישות ונבנה את הדרך הנכונה עד לחלק המוגמר.':'Come to us with a production-ready file, a model that needs refinement, or a requirement that still needs to be designed. We review the information, define the requirements, and build the right route to the finished part.',
  'השירותים שלנו':'Our services',
  'שירותי הנדסה וייצור':'Engineering and production services',
  'לכל שלב':'for every stage',
  'בפרויקט.':'of the project.',
  'מהגדרת הצורך ועד לחלק המוגמר. אפשר להיעזר בנו בשלב אחד או לאורך כל הדרך — בתכנון, בבחירת חומר ותהליך, באב טיפוס ובייצור.':'From defining the need to the finished part. Work with us on a single stage or all the way through — design, material and process selection, prototyping and production.',
  'שירותי הנדסה ותכנון':'Engineering & design services',
  'הדפסת תלת־ממד לתעשייה':'Industrial 3D printing',
  'פיתוח וייצור אבות טיפוס':'Prototype development & production',
  'ייצור סדרות קטנות':'Small-batch production',
  'הפיכת דרישות לתכנון שניתן לייצר, או התאמת מודל קיים להמשך הפרויקט.':'Turning requirements into a manufacturable design, or adapting an existing model for the next stage of the project.',
  'אפשר להתחיל מרעיון, משרטוט, מחלק קיים או ממודל שדורש שינוי. נגדיר יחד מה החלק צריך לעשות ובאילו תנאים הוא יעבוד, ונבנה תכנון שמתאים לתהליך הייצור.':'You can start from an idea, a drawing, an existing part or a model that needs changes. Together we define what the part must do and the conditions it will work in, and build a design that suits the manufacturing process.',
  'הגדרת דרישות ותנאי עבודה':'Defining requirements and operating conditions',
  'תכנון ומידול לייצור':'Design and modeling for production',
  'התאמת מודל קיים לתהליך הנבחר':'Adapting an existing model to the chosen process',
  'ייצור חלקים לפי דרישות הפרויקט, עם הכוונה לבחירת חומר ותהליך.':'Producing parts to the project requirements, with guidance on choosing the material and process.',
  'נבחן יחד את הטכנולוגיה והחומר שמתאימים לתפקוד החלק, לסביבת העבודה ולגימור הנדרש — הדפסת FDM, הדפסת MSLA או חיתוך בלייזר.':'Together we review the technology and material that suit the part’s function, working environment and required finish — FDM printing, MSLA printing or laser cutting.',
  'הכוונה לבחירת חומר ותהליך':'Guidance on material and process',
  'הדפסת FDM ו־MSLA':'FDM and MSLA printing',
  'גימור לפי דרישות הפרויקט':'Finishing to project requirements',
  'מודלים לבחינת התכנון, ההתאמה או התפקוד, כדי לקבל החלטות לקראת השלב הבא.':'Models for testing the design, fit or function, so you can make decisions ahead of the next stage.',
  'לפני שמייצרים, נגדיר מה רוצים לבדוק באמצעות אב הטיפוס. כך כל סבב מקדם החלטה ברורה ולא רק עוד גרסה.':'Before producing, we define what the prototype needs to test. That way every round moves a clear decision forward, not just another version.',
  'בחינת צורה והתאמה':'Form and fit review',
  'בדיקת תפקוד':'Functional testing',
  'שיפור בין סבבים':'Refinement between rounds',
  'בחינת מסלול ייצור לכמות הנדרשת, עם הגדרת דרישות לחלקים ולהזמנות חוזרות.':'Reviewing a production route for the required quantity, with defined requirements for parts and repeat orders.',
  'מחלק בודד ועד סדרה קצרה. נגדיר את הדרישות לחלק ולתהליך כך שאפשר יהיה לחזור על אותה תוצאה גם בהזמנה הבאה.':'From a single part to a short run. We define the part and process requirements so the same result can be repeated in the next order.',
  'בחינת מסלול ייצור לכמות':'Production route for the quantity',
  'הגדרת דרישות לחלקים':'Defined part requirements',
  'הזמנות חוזרות':'Repeat orders',
  'שלחו פרויקט לבדיקה':'Send a project for review',
  'העמוד לא נמצא':'Page not found','ייתכן שהכתובת השתנתה או שהעמוד כבר לא קיים.':'The address may have changed, or the page no longer exists.','חזרה לדף הבית':'Back to the homepage',
  'כתבו לנו כמה מילים על הפרויקט: מה צריך לייצר, לאיזה שימוש ובאיזו כמות. אפשר לצרף קובץ או שרטוט, וגם בלי קובץ נשמח לעזור לדייק את הדרך.':'Tell us a little about the project: what needs to be made, what it is for and how many you need. You can attach a file or drawing, and we are happy to help even without one.',
  'שם פרטי ומשפחה':'Full name',
  'לדוגמה: דנה כהן':'e.g. Dana Cohen','מה החלק צריך לעשות, כמה יחידות ומתי תצטרכו אותו':'What the part needs to do, how many units and when you need them','שליחת פנייה נוספת':'Send another request',
  'נושא הפנייה / תיאור הפרויקט':'Subject / project description',
  'נושא הפנייה / תיאור הפרויקט: מה החלק צריך לעשות, כמה יחידות ומתי תצטרכו אותו':'Subject / project description: what the part needs to do, how many units and when you need them',
  'צרפו קובץ (STL, OBJ, STEP)':'Attach a file (STL, OBJ, STEP)',
  "איך נבדק האתר":"How the site was tested",
  "האתר נבדק בדצמבר 2026 בדפדפן Chrome במחשב ובטלפון: ניווט מלא במקלדת, הגדלת טקסט עד 200%, ניגודיות צבעים ובדיקה בכלי אוטומטי.":"The site was tested in December 2026 in Chrome on desktop and mobile: full keyboard navigation, text zoom up to 200%, color contrast, and an automated checker.",
  "עודכן: דצמבר 2026":"Updated: December 2026",
  "הצהרת נגישות":"Accessibility statement",
  "מדיניות פרטיות":"Privacy policy",
  "Printing Parts 3D רואה חשיבות בהנגשת האתר לכלל הגולשים, ובכלל זה לאנשים עם מוגבלות. האתר הותאם לתקן הישראלי ת\"י 5568 ברמה AA, המבוסס על הנחיות WCAG 2.0, ונבדק גם מול הנחיות WCAG 2.1 ברמה AA.":"Printing Parts 3D is committed to making this website accessible to everyone, including people with disabilities. The site has been adapted to Israeli Standard 5568 at level AA, which is based on WCAG 2.0, and was also checked against WCAG 2.1 level AA.",
  "מה עשינו כדי להנגיש את האתר":"What we did to make the site accessible",
  "מבנה עמודים עם כותרות מסודרות ואזורי ניווט מוגדרים.":"Pages with an ordered heading structure and defined navigation regions.",
  "אפשרות ניווט מלאה במקלדת, עם סימון ברור של הרכיב הפעיל.":"Full keyboard navigation with a clear focus indicator.",
  "טקסט חלופי לתמונות בעלות משמעות.":"Text alternatives for meaningful images.",
  "שדות טופס עם תוויות גלויות, סימון שדות חובה והודעות שגיאה בטקסט.":"Form fields with visible labels, marked required fields and text error messages.",
  "התאמה למסכים בגדלים שונים ואפשרות הגדלת טקסט בדפדפן.":"Layouts that adapt to different screen sizes and support browser text zoom.",
  "כיבוד הגדרת המערכת להפחתת תנועה ואנימציות.":"Respect for the system setting to reduce motion and animation.",
  "תמיכה בעברית ובאנגלית, עם כיוון כתיבה מתאים לכל שפה.":"Hebrew and English, each with its correct text direction.",
  "מגבלות ידועות":"Known limitations",
  "סרטון הרקע בעמוד הבית הוא דקורטיבי ואינו כולל מידע, ואפשר לעצור אותו בכפתור שעליו. ייתכן שעדיין יש באתר רכיבים שלא הונגשו במלואם; אנו ממשיכים לבדוק ולשפר את נגישות האתר.":"The background video on the homepage is decorative, carries no information, and can be paused with the button on it. Some parts of the site may still not be fully accessible; we keep checking and improving the site’s accessibility.",
  "נתקלתם בבעיה?":"Found a problem?",
  "אם נתקלתם בקושי בגלישה באתר, נשמח שתעדכנו אותנו ונפעל לתקן אותו בהקדם. כדי שנוכל לטפל בפנייה, כדאי לציין את העמוד, את הבעיה ואת הדפדפן או הטכנולוגיה המסייעת שבהם השתמשתם.":"If you have difficulty using the site, please let us know and we will work to fix it promptly. It helps to mention the page, the problem and the browser or assistive technology you used.",
  "רכז/ת נגישות":"Accessibility coordinator",
  "בני שמעון":"Beni Shimon",
  "רחוב חנקין 7, חולון":"7 Hankin Street, Holon, Israel",
  "הפרטים שתמסרו ישמשו רק לטיפול בפנייה ולחזרה אליכם, ולא יועברו לצדדים שלישיים לצורכי שיווק.":"The details you provide will be used only to handle your request and reply to you, and will not be passed to third parties for marketing.",
  "כתובת":"Address",
  "מדיניות זו מסבירה איזה מידע אנחנו אוספים כשאתם גולשים באתר Printing Parts 3D או פונים אלינו דרכו, ומה אנחנו עושים בו.":"This policy explains what information we collect when you browse the Printing Parts 3D website or contact us through it, and what we do with it.",
  "איזה מידע נאסף":"What we collect",
  "כשאתם שולחים פנייה בטופס צור קשר, אנחנו מקבלים את השם, האימייל, הטלפון (אם מסרתם), תיאור הפרויקט וקובץ שצירפתם, אם צירפתם. איננו אוספים מידע נוסף מזהה בלי שתמסרו אותו בעצמכם.":"When you send the contact form, we receive your name, email, phone (if given), the project description and any file you attach. We do not collect other identifying information unless you provide it.",
  "למה אנחנו משתמשים במידע":"How we use it",
  "המידע משמש כדי לבחון את הפנייה, לחזור אליכם עם הצעה או שאלות, ולנהל את הקשר המקצועי איתכם. איננו מוכרים את המידע ואיננו משתמשים בו לשיווק בלי הסכמתכם.":"We use it to review your request, reply with a proposal or questions, and manage our working relationship. We do not sell it or use it for marketing without your consent.",
  "איפה המידע נשמר":"Where it is stored",
  "הפניות והקבצים נשמרים במערכת הטפסים של Wix, שבאמצעותה אנחנו מנהלים את הפניות. האתר מתארח ב-Cloudflare, שמעביר את הפנייה ל-Wix ואינו שומר אותה. ספקים אלה עשויים לאחסן מידע גם מחוץ לישראל, בהתאם למדיניות שלהם.":"Requests and files are stored in Wix Forms, which we use to manage requests. The site is hosted on Cloudflare, which passes the request to Wix without storing it. These providers may store data outside Israel under their own policies.",
  "קבצים שאתם מצרפים":"Files you attach",
  "שרטוטים, מודלים וקבצים טכניים נשמרים רק לצורך הטיפול בפנייה ובפרויקט, ונגישים לצוות שלנו בלבד. אם המידע רגיש במיוחד, אפשר לציין זאת בפנייה ונתאם יחד דרך העברה מתאימה.":"Drawings, models and technical files are kept only to handle your request and project, and are available to our team only. If the material is especially sensitive, say so and we will agree on a suitable way to transfer it.",
  "עוגיות ואחסון בדפדפן":"Cookies and browser storage",
  "האתר שומר בדפדפן שלכם את בחירת השפה בלבד, כדי להציג את האתר בשפה שבחרתם. איננו משתמשים בעוגיות פרסום או מעקב.":"The site stores only your language choice in your browser, so it opens in that language. We do not use advertising or tracking cookies.",
  "הזכויות שלכם":"Your rights",
  "אתם רשאים לבקש לעיין במידע שמסרתם, לתקן אותו או לבקש למחוק אותו. לשם כך פנו אלינו בכתובת":"You may ask to review, correct or delete the information you provided. To do so, contact us at",
  "שינויים במדיניות":"Changes to this policy",
  "אנו עשויים לעדכן מדיניות זו מעת לעת. תאריך העדכון האחרון מופיע בראש העמוד.":"We may update this policy from time to time. The date of the latest update appears at the top of the page.",
  "כל הזכויות שמורות":"All rights reserved",
  "דלג לתוכן הראשי":"Skip to main content",
  'יש לכם חלק':'Have a part','שצריך':'that needs','לקרות?':'happen?','לייצר?':'making?','מתחילים מכאן':'Start here',
  'שלחו קובץ, שרטוט, תמונה או תיאור קצר. נבדוק את הנתונים ונחזור עם הצעד הבא.':'Send a file, drawing, photo, or short description. We will review the information and get back to you with the next step.',

  'כל היכולות.':'Every capability.','לחלק שעובד.':'For a part that works.',
  'מסריקה ותכנון, דרך בחירת חומר וטכנולוגיה, ועד אב־טיפוס וחלק מוגמר שמוכן לעבודה.':'From scanning and design through material and technology selection to a prototype and a finished, working part.',
  'בדיקת התאמה לפרויקט':'Check project fit','לא בוחרים חומר':'Material is not selected','לפי השם שלו.':'by its name.',
  'מגדירים קודם מה החלק צריך לעשות ובאילו תנאים הוא יעבוד. משם בוחנים את החומר ואת טכנולוגיית הייצור יחד.':'First, we define what the part must do and the conditions in which it will work. Then we evaluate the material and manufacturing technology together.',
  'תפקוד מכני':'Mechanical function','עומס, חיבורים, שחיקה ושימוש חוזר.':'Loads, connections, wear, and repeated use.',
  'סביבת עבודה':'Operating environment','חום, חוץ, לחות וחשיפה לחומרים.':'Heat, outdoor use, humidity, and chemical exposure.',
  'קשיחות וגמישות':'Stiffness and flexibility','שמירת צורה, ספיגת אנרגיה או תנועה.':'Shape retention, energy absorption, or movement.',
  'דיוק וגימור':'Accuracy and finish','מידות קריטיות, פרטים קטנים ומראה סופי.':'Critical dimensions, small details, and final appearance.',
  'כל החומרים.':'Every material.','במקום אחד.':'In one place.',
  'הקטלוג מחולק לפי טכנולוגיית הייצור ואופי השימוש. הזמינות והדרגה המדויקת נבדקות מול דרישות כל פרויקט.':'The catalog is organized by manufacturing technology and application. Availability and exact grades are verified against each project’s requirements.',
  '01 / הדפסת חוט / FDM':'01 / FILAMENT / FDM','02 / סטריאוליטוגרפיה / MSLA':'02 / STEREOLITHOGRAPHY / MSLA','03 / חיתוך / חריטה בלייזר':'03 / LASER CUTTING / ENGRAVING',
  'תרמופלסטים':'Engineering','הנדסיים.':'thermoplastics.','שרפים':'Printing','להדפסה.':'resins.','חומרים לחיתוך':'Cutting and','וחריטה.':'engraving materials.',
  'פוליקרבונט':'Polycarbonate','פוליאתילן':'Polyethylene','אקריליק':'Acrylic','PMMA — אקריליק':'PMMA — Acrylic','פוליפרופילן':'Polypropylene',
  'שרף שקוף':'Clear resin','שרף לשימוש בטמפרטורה גבוהה':'High-temperature resin','שרף קשיח':'Rigid resin','שרף בתכונות ABS':'ABS-like resin','שרף קשיח־גמיש':'Tough flexible resin','שרף המתאים ליציקה':'Castable resin','שרף ידידותי לסביבה על בסיס צמחי':'Plant-based eco resin','שרף לעיצוב':'Design resin','שרף הנדסי ברזולוציה גבוהה':'High-resolution engineering resin',
  'עץ':'Wood','גומי':'Rubber','זכוכית':'Glass','נחושת':'Copper','קלקר וספוג דחוס — FOAM / EPO':'Foam board and dense foam — FOAM / EPO','חומרים מרוכבים':'Composite materials',
  'חומר וטכנולוגיה.':'Material and technology.','החלטה אחת.':'One decision.','אותה גאומטריה יכולה לדרוש תהליך אחר לגמרי. ההחלטה מתקבלת לפי תפקיד החלק, הגימור, הכמות והדיוק.':'The same geometry can require a completely different process. The decision depends on the part’s function, finish, quantity, and accuracy.',
  'תרמופלסט.':'Thermoplastic.','שכבות נראות.':'Visible layers.','חלקים חזקים ושימושיים, עם חופש רחב בבחירת חומר ובמידות הייצור.':'Strong, practical parts with broad freedom in material choice and production dimensions.',
  'שרף נוזלי.':'Liquid resin.','פרטים חדים.':'Sharp details.','פני שטח חלקים ורזולוציה גבוהה לחלקים שבהם המראה והדיוק מובילים.':'Smooth surfaces and high resolution for parts where appearance and precision lead.',
  'מתאים ל־':'Best for','היתרון':'Advantage','התחושה':'Character','חלקים פונקציונליים, מתקנים, אבות־טיפוס ומארזים':'Functional parts, fixtures, prototypes, and enclosures','חוזק, מגוון חומרים ועלות יעילה':'Strength, material variety, and cost efficiency','טכנית, שכבתית וישירה':'Technical, layered, and direct','מוצרים מוגמרים, מודלים, פרטים קטנים וגאומטריה מורכבת':'Finished products, models, small details, and complex geometry','דיוק, גימור ופרטים עדינים':'Accuracy, finish, and fine detail','נקייה, חלקה ומדויקת':'Clean, smooth, and precise',
  'מה אנחנו יכולים':'What we can','לעשות בשבילכם.':'do for you.','מעבר לבחירת חומר וטכנולוגיה, אנחנו מלווים את החלק מהמציאות הפיזית או מהרעיון — ועד לקובץ ולייצור.':'Beyond selecting material and technology, we support the part from a physical object or an idea through to the file and production.',
  'סריקה':'3D','תלת־ממדית.':'scanning.','המרת חלק קיים למודל דיגיטלי לצורך שחזור, התאמה, מדידה או המשך פיתוח.':'Converting an existing part into a digital model for reconstruction, adaptation, measurement, or continued development.',
  'הדפסה':'On-demand','לפי דרישה.':'printing.','מחלק בודד ועד סדרה קצרה, בטכנולוגיה ובחומר שמתאימים לתפקיד האמיתי שלו.':'From a single part to a short run, using the technology and material that fit its real function.',
  'פיתוח':'Prototype','אב־טיפוס.':'development.','מעבר מהרעיון למודל, בדיקה פיזית ושיפור איטרטיבי עד שמגיעים לחלק שעובד.':'Moving from idea to model, physical testing, and iterative refinement until the part works.',

  'ספרו לנו':'Tell us','מה צריך':'what you need','לייצר לכם.':'us to produce.','אפשר לפנות גם בלי קובץ תלת־ממד. שלחו תיאור קצר, שרטוט או כל חומר שכבר קיים — ונעזור לדייק את הדרך לחלק שעובד.':'You can contact us without a 3D file. Send a short description, drawing, or any material you already have, and we will help define the route to a working part.',
  'קובץ מוכן, רעיון ראשוני או צורך הנדסי — מתחילים ממה שיש.':'A ready file, an initial idea, or an engineering need — we start with what you have.',
  'שם מלא':'Full name','חברה (אופציונלי)':'Company (optional)','אימייל':'Email','טלפון':'Phone','מה תרצו לספר לנו?':'What would you like to tell us?','צרפו קובץ':'Attach a file','שלחו את הפרויקט':'Send the project',
  'הודעת אישור':'Confirmation','הפנייה התקבלה':'Request received','תודה! נבחן את פרטי הפרויקט וניצור קשר להמשך.':'Thank you. We will review the project details and contact you about the next step.',

  'תהליך עבודה':'Workflow','מהצורך שלכם':'From your requirement','לחלק המוגמר.':'to the finished part.','תהליך ברור מתחיל בהבנת הפרויקט. בין שיש לכם קובץ מוכן ובין שאתם זקוקים לתכנון, נגדיר יחד מה צריך להשיג, מה כוללת העבודה ואיך מתקדמים לשלב הבא.':'A clear process begins with understanding the project. Whether you have a ready file or need design support, we define the goal, scope, and the next step together.',
  'שולחים קובץ או מתארים את הצורך':'Send a file or describe the need','בוחנים את הדרישות ומגדירים את העבודה':'Review the requirements and define the work','מתכננים ומתאימים לייצור':'Design and prepare for production','מייצרים ומשלימים את החלק':'Produce and complete the part','מוסרים את התוצר ומגדירים את ההמשך':'Deliver the result and define what comes next','שלחו פרויקט לבדיקה':'Send a project for review',
  'שתפו אותנו במה שאתם רוצים לייצר: מה החלק צריך לעשות, כמה יחידות נדרשות והאם יש מועד יעד. אפשר לצרף מודל, שרטוט או צילום. גם ללא קובץ מוכן אפשר להתחיל בשיחה על הפרויקט.':'Tell us what you want to produce: what the part must do, how many units are needed, and whether there is a target date. You can attach a model, drawing, or photo. Even without a ready file, we can begin with a conversation about the project.',
  'נבחן את המידע, נשלים פרטים ונבדוק אילו החלטות נדרשות לפני הייצור. בהתאם לצורך, נתייחס לתכנון, לחומר, לתהליך הייצור, לממשקים ולדרישות הגימור.':'We review the information, complete the missing details, and identify the decisions required before production. As needed, we address design, material, manufacturing process, interfaces, and finish requirements.',
  'בהצעה נפרט את היקף העבודה, התוצרים, המחיר ולוח הזמנים. עבודת תכנון או בדיקות נוספות יוגדרו במפורש כאשר הן נדרשות.':'The proposal sets out the scope, deliverables, price, and schedule. Design work or additional testing is defined explicitly when required.',
  'כאשר הפרויקט כולל עבודת הנדסה, נפתח או נתאים את התכנון לפי הדרישות שסוכמו. אם נדרש אב טיפוס, נגדיר מה רוצים לבדוק באמצעותו ומה יהיה הבסיס להתקדמות.':'When a project includes engineering work, we develop or adapt the design to the agreed requirements. If a prototype is needed, we define what it must validate and the basis for moving forward.',
  'בפרויקט שמגיע עם מודל מוכן, נברר אם נדרשות התאמות לפני תחילת הייצור.':'For a project supplied with a ready model, we determine whether any changes are needed before production begins.',
  'לאחר אישור ההצעה והדרישות, נתקדם לייצור בתהליך שנבחר. גימור, הרכבה ובדיקות יבוצעו בהתאם למה שנכלל בפרויקט.':'Once the proposal and requirements are approved, we proceed with the selected production process. Finishing, assembly, and testing are carried out as defined in the project.',
  'בסיום נמסור את התוצרים שסוכמו. אם נדרש סבב נוסף, שינוי בתכנון או ייצור כמות נוספת, נבחן יחד את הדרישות ואת הצעד הבא.':'At completion, we deliver the agreed outputs. If another iteration, a design change, or an additional production run is needed, we review the requirements and next step together.',

  'טכנולוגיות ייצור':'Manufacturing technologies','הטכנולוגיה הנכונה מתחילה בדרישות':'The right technology starts with the requirements of the','החלק.':'part.','אפשרויות ייצור':'Production options','שלוש טכנולוגיות.':'Three technologies.','דרך אחת מדויקת יותר.':'One more precise route.','בחירת התהליך':'Process selection','יש לכם חלק לייצר?':'Have a part to produce?','שליחת פרויקט לבדיקה':'Send a project for review',
  'לכל פרויקט יש שילוב אחר של תפקוד, צורה, כמות וגימור. אנחנו בוחנים את הצורך ואת המודל כדי להתאים תהליך ייצור שמשרת את התוצאה, ולא רק את הקובץ.':'Every project has a different combination of function, form, quantity, and finish. We assess the need and the model to choose a manufacturing process that serves the result, not just the file.',
  'דרישות שימוש':'Application requirements','חומר וסביבה':'Material and environment','כמות וגימור':'Quantity and finish',
  'הבחירה נעשית לפי דרישות החלק והפרויקט. כל טכנולוגיה נותנת יתרון אחר בדיוק, בחומר, בגודל ובכמות.':'The choice is based on the requirements of the part and the project. Each technology offers different advantages in accuracy, material, size, and quantity.',
  'חלקים פונקציונליים וסדרות קצרות':'Functional parts and short runs','ייצור בשכבות של חומר תרמופלסטי. מתאים למגוון רחב של גדלים, חומרים ושימושים הנדסיים.':'Layer-by-layer production in thermoplastic material, suitable for a wide range of sizes, materials, and engineering applications.',
  'פרטים עדינים וגימור מדויק':'Fine details and precise finish','ייצור משכבות שרף המתקשה באור. מתאים לגאומטריה מפורטת ולחלקים שבהם איכות פני השטח חשובה.':'Production from light-cured resin layers, suited to detailed geometry and parts where surface quality matters.',
  'חיתוך וחריטה של חומרי לוח':'Cutting and engraving sheet materials','חיתוך או חריטה לפי קובץ, חומר ועובי. אפשר לשלב את התהליך כחלק ממכלול או כפתרון עצמאי.':'Cutting or engraving according to file, material, and thickness. The process can be integrated into an assembly or used as a standalone solution.','בדיקת התאמה':'Check fit',
  'לא בוחרים טכנולוגיה לפני שמבינים מה החלק צריך לעשות.':'We do not choose a technology before understanding what the part must do.','אנחנו מתחילים מהיישום: מה העומס, באיזו סביבה החלק יעבוד, מהן המידות החשובות וכמה יחידות נדרשות. משם אפשר לבחון את הפשרות בין עלות, דיוק, מראה וזמן ייצור.':'We start with the application: the load, operating environment, critical dimensions, and required quantity. From there, we can evaluate the trade-offs between cost, accuracy, appearance, and production time.',
  'מגדירים שימוש וסביבה':'Define use and environment','תפקוד, עומס, טמפרטורה, חשיפה וכמות.':'Function, load, temperature, exposure, and quantity.','בודקים את המודל':'Review the model','גאומטריה, עוביים, כיווני הדפסה ודרישות התאמה.':'Geometry, wall thicknesses, print orientation, and fit requirements.','מתאימים חומר ותהליך':'Match material and process','בחירה שקופה לפי היתרונות והמגבלות של כל אפשרות.':'A transparent choice based on the strengths and limitations of each option.',
  '04 / מתחילים מכאן':'04 / START HERE','שלחו קובץ, שרטוט או תיאור קצר של הצורך. נבחן את המידע ונעזור לזהות את תהליך הייצור המתאים.':'Send a file, drawing, or short description of the need. We will review the information and help identify the right manufacturing process.','←':'→','↙':'↘'
};

const originalTitle = document.title;
const englishTitles = {
  'אודות | Printing Parts 3D':'About | Printing Parts 3D',
  'יכולות | Printing Parts 3D':'Capabilities | Printing Parts 3D',
  'יצירת קשר ובדיקת פרויקט | Printing Parts 3D':'Contact & Project Review | Printing Parts 3D',
  'תהליך עבודה | Printing Parts 3D':'Workflow | Printing Parts 3D',
  'השירותים שלנו | Printing Parts 3D':'Our Services | Printing Parts 3D',
  'העמוד לא נמצא | Printing Parts 3D':'Page Not Found | Printing Parts 3D',
  'הצהרת נגישות | Printing Parts 3D':'Accessibility Statement | Printing Parts 3D',
  'מדיניות פרטיות | Printing Parts 3D':'Privacy Policy | Printing Parts 3D',
  'טכנולוגיות ייצור | Printing Parts 3D':'Manufacturing Technologies | Printing Parts 3D',
  'תעשיות | Printing Parts 3D':'Industries | Printing Parts 3D',
};

const originalTextNodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
  acceptNode(node) {
    return node.parentElement?.closest('script,style') || !node.nodeValue.trim()
      ? NodeFilter.FILTER_REJECT
      : NodeFilter.FILTER_ACCEPT;
  },
});
while (walker.nextNode()) originalTextNodes.push([walker.currentNode, walker.currentNode.nodeValue]);

const translatedAttributes = [...document.querySelectorAll('[placeholder], [title]')].map((element) => ({
  element,
  placeholder: element.getAttribute('placeholder'),
  title: element.getAttribute('title'),
}));

function translateInnerPage(language) {
  const isEnglish = language === 'en';
  document.documentElement.lang = isEnglish ? 'en' : 'he';
  document.documentElement.dir = isEnglish ? 'ltr' : 'rtl';
  document.body.classList.toggle('lang-en', isEnglish);
  document.title = isEnglish ? (englishTitles[originalTitle] || originalTitle) : originalTitle;
  originalTextNodes.forEach(([node, original]) => {
    const trimmed = original.trim();
    const translated = isEnglish ? englishCopy[trimmed] : null;
    node.nodeValue = translated
      ? original.replace(trimmed, translated)
      : original;
  });
  translatedAttributes.forEach(({ element, placeholder, title }) => {
    if (placeholder !== null) element.setAttribute('placeholder', isEnglish ? (englishCopy[placeholder] || placeholder) : placeholder);
    if (title !== null) element.setAttribute('title', isEnglish ? (englishCopy[title] || title) : title);
  });
}

function setHeaderLanguage(language) {
  const nextLanguage = language === 'en' ? 'en' : 'he';
  translateInnerPage(nextLanguage);
  headerNavLinks.forEach((link, index) => {
    const page = new URL(link.href, location.href).pathname.split('/').pop();
    if (headerLabels[nextLanguage][page]) link.textContent = headerLabels[nextLanguage][page];
  });
  if (languageSelect) {
    languageSelect.value = nextLanguage;
    languageSelect.setAttribute('aria-label', nextLanguage === 'he' ? 'בחירת שפה' : 'Choose language');
  }
  localStorage.setItem('pp3d-language', nextLanguage);
}

const pageLanguage = /^\/en(\/|$)/.test(location.pathname) ? 'en' : 'he';
languageSelect?.addEventListener('change', (event) => {
  if (event.target.value !== pageLanguage) location.assign(languageUrl(event.target.value));
});
setHeaderLanguage(pageLanguage);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveals = document.querySelectorAll('.reveal');

if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((element) => element.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16 });

  reveals.forEach((element) => observer.observe(element));
}

const contactForm = document.querySelector('[data-contact-form]');
const loadedAtInput = contactForm?.querySelector('[name="loadedAt"]');
const fileInput = contactForm?.querySelector('input[type="file"]');
const fileLabel = contactForm?.querySelector('[data-file-label]');
if (loadedAtInput) loadedAtInput.value = String(Date.now());

const updateFileLabel = () => {
  if (!fileLabel) return;
  fileLabel.textContent = fileInput.files?.[0]?.name || (document.documentElement.lang === 'en' ? 'Attach a file (STL, OBJ, STEP)' : 'צרפו קובץ (STL, OBJ, STEP)');
};
fileInput?.addEventListener('change', updateFileLabel);

const formSuccess = contactForm?.querySelector('[data-form-success]');
const showFormSuccess = () => {
  if (!formSuccess) return;
  contactForm.classList.add('is-sent');
  formSuccess.hidden = false;
  formSuccess.focus({ preventScroll: true });
  contactForm.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
};
contactForm?.querySelector('[data-form-again]')?.addEventListener('click', () => {
  contactForm.classList.remove('is-sent');
  formSuccess.hidden = true;
  const status = contactForm.querySelector('.form-status');
  if (status) { status.textContent = ''; status.className = 'form-status'; }
  contactForm.querySelector('input:not([type="hidden"]):not([tabindex="-1"])')?.focus();
});

// Field errors: shown in text under each field, linked to it for screen readers,
// and focus moves to the first field that needs fixing.
const fieldErrors = {
  fullName: { he: 'נא למלא שם פרטי ומשפחה.', en: 'Please enter your full name.' },
  email: { he: 'נא למלא כתובת אימייל.', en: 'Please enter your email address.' },
  emailFormat: { he: 'כתובת האימייל לא תקינה. לדוגמה: name@company.co.il', en: 'That email address isn’t valid. For example: name@company.com' },
  message: { he: 'נא לתאר בקצרה את הפרויקט.', en: 'Please describe your project briefly.' },
};
const fieldError = (field) => {
  const en = document.documentElement.lang === 'en';
  const value = field.value.trim();
  if (field.required && !value) return fieldErrors[field.name]?.[en ? 'en' : 'he'] || '';
  if (field.type === 'email' && value && field.validity.typeMismatch) return fieldErrors.emailFormat[en ? 'en' : 'he'];
  return '';
};
const showFieldError = (field) => {
  const message = fieldError(field);
  const id = `${field.id}-error`;
  let note = document.getElementById(id);
  if (!message) {
    note?.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    return true;
  }
  if (!note) {
    note = document.createElement('p');
    note.id = id;
    note.className = 'field-error';
    field.after(note);
  }
  note.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', id);
  return false;
};
const checkedFields = contactForm ? [...contactForm.querySelectorAll('#fullName, #email, #message')] : [];
checkedFields.forEach((field) => {
  field.addEventListener('blur', () => { if (field.hasAttribute('aria-invalid')) showFieldError(field); });
  field.addEventListener('input', () => { if (field.hasAttribute('aria-invalid')) showFieldError(field); });
});

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const invalid = checkedFields.filter((field) => !showFieldError(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  const status = contactForm.querySelector('.form-status');
  const submitButton = contactForm.querySelector('[type="submit"]');
  const originalLabel = submitButton?.innerHTML;

  status.className = 'form-status';
  const isEnglish = document.documentElement.lang === 'en';
  status.textContent = isEnglish ? 'Sending project details...' : 'שולחים את פרטי הפרויקט...';
  submitButton?.setAttribute('disabled', '');
  if (submitButton) submitButton.textContent = isEnglish ? 'Sending...' : 'שולחים...';

  try {
    const response = await fetch('/api/submit-project', {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(result.message || 'אירעה שגיאה בשליחת הפנייה. נסו שוב.');

    status.classList.add('is-success');
    status.textContent = isEnglish ? 'Your request was sent successfully.' : 'הפנייה נשלחה בהצלחה.';
    contactForm.reset();
    updateFileLabel();
    if (loadedAtInput) loadedAtInput.value = String(Date.now());
    showFormSuccess();
  } catch (error) {
    status.classList.add('is-error');
    status.textContent = error.message || (isEnglish ? 'There was an error sending your request. Please try again.' : 'אירעה שגיאה בשליחת הפנייה. נסו שוב.');
  } finally {
    submitButton?.removeAttribute('disabled');
    if (submitButton && originalLabel) submitButton.innerHTML = originalLabel;
  }
});
