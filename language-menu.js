// Each language has its own address: Hebrew at the site root, English under /en/.
function languageUrl(language) {
  const path = location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return `${language === 'en' ? `/en${path}` : path}${location.search}${location.hash}`;
}

document.querySelectorAll('.language-menu').forEach((menu) => {
  const select = menu.querySelector('.language-select');
  const globe = menu.querySelector('svg');
  if (!select || menu.querySelector('.language-trigger')) return;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'language-trigger';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-label', select.getAttribute('aria-label') || 'בחירת שפה');
  if (globe) trigger.append(globe);

  const panel = document.createElement('div');
  panel.className = 'language-options';
  panel.setAttribute('role', 'menu');
  panel.innerHTML = [...select.options].map((option) =>
    `<button type="button" role="menuitemradio" data-language="${option.value}" lang="${option.value}">${option.textContent}<span aria-hidden="true">✓</span></button>`
  ).join('');

  const sync = () => {
    panel.querySelectorAll('button').forEach((button) => {
      const active = button.dataset.language === select.value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-checked', String(active));
    });
  };
  const close = () => {
    menu.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  };

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const open = menu.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('.is-active, button')?.focus();
  });
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('[data-language]');
    if (!button) return;
    select.value = button.dataset.language;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    sync();
    close();
    trigger.focus();
  });
  select.addEventListener('change', sync);
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) close();
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { close(); trigger.focus(); }
  });

  select.hidden = true;
  menu.append(trigger, panel);
  sync();
});

document.querySelectorAll('.topbar').forEach((header) => {
  const actions = header.querySelector('.top-actions');
  const nav = header.querySelector(':scope > nav');
  if (!actions || !nav || actions.querySelector('.mobile-menu-toggle')) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'mobile-menu-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'פתיחת תפריט');
  toggle.innerHTML = '<span></span><span></span>';
  actions.append(toggle);
  const language = actions.querySelector('.language-menu');
  const instagram = actions.querySelector('.instagram-link');
  if (instagram && !nav.querySelector('.mobile-instagram')) {
    const link = instagram.cloneNode(true);
    link.className = 'mobile-instagram';
    link.append(document.createTextNode('Instagram'));
    nav.append(link);
  }
  const mobileQuery = window.matchMedia('(max-width:1024px)');
  const placeLanguage = () => {
    if (!language) return;
    language.classList.remove('is-open');
    language.querySelector('.language-trigger')?.setAttribute('aria-expanded', 'false');
    if (mobileQuery.matches) nav.append(language);
    else actions.prepend(language);
  };
  placeLanguage();
  mobileQuery.addEventListener('change', placeLanguage);
  // Keyboard and screen reader support: the menu sits before the button in the page,
  // so move focus into it on open, keep Tab inside it, and return focus to the button on close.
  if (!nav.id) nav.id = 'site-menu';
  toggle.setAttribute('aria-controls', nav.id);
  const isEnglish = () => document.documentElement.lang.startsWith('en');
  const setLabel = (open) => toggle.setAttribute('aria-label', isEnglish() ? (open ? 'Close menu' : 'Open menu') : (open ? 'סגירת תפריט' : 'פתיחת תפריט'));
  setLabel(false);
  const isOpen = () => document.body.classList.contains('mobile-menu-open');
  const menuItems = () => [...nav.querySelectorAll('a[href], button')].filter((el) => el.offsetParent !== null);
  const close = (returnFocus = false) => {
    if (!isOpen()) return;
    document.body.classList.remove('mobile-menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    setLabel(false);
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => {
    if (isOpen()) { close(true); return; }
    document.body.classList.add('mobile-menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    setLabel(true);
    // The menu fades in, so try again once it is visible.
    const focusFirst = () => { if (isOpen() && !nav.contains(document.activeElement)) menuItems()[0]?.focus(); };
    requestAnimationFrame(focusFirst);
    setTimeout(focusFirst, 350);
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) close();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) close();
  });
  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      if (language?.classList.contains('is-open')) return;
      close(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...menuItems(), toggle];
    const index = items.indexOf(document.activeElement);
    const next = index === -1 ? 0 : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next].focus();
  });
});
// Shared contact information, also shown beside the contact form.
document.addEventListener('DOMContentLoaded', () => {
  const makeLocation = (footer = false) => {
    // The location block is a plain section; the page's single footer landmark is the legal row below.
    const block = document.createElement('section');
    block.className = footer ? 'business-location business-location-footer' : 'business-location';
    block.innerHTML = '<h2 data-location-title></h2><address><span data-location-address></span><a href="mailto:info@printingparts3d.com" dir="ltr">info@printingparts3d.com</a></address><a class="business-directions" href="https://www.google.com/maps/search/?api=1&query=7+Hankin+Street+Holon+Israel" target="_blank" rel="noopener noreferrer"><span data-location-directions></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5 5 19M5 7v12h12"/></svg></a>';
    return block;
  };
  const legal = document.createElement('footer');
  legal.className = 'site-legal';
  legal.innerHTML = '<span data-legal-copy></span><nav data-legal-nav><a href="accessibility.html" data-legal-accessibility></a><a href="privacy.html" data-legal-privacy></a><a href="https://www.facebook.com/printing_parts_3d/" target="_blank" rel="noopener noreferrer">Facebook</a><a href="https://www.instagram.com/printing_parts_3d/" target="_blank" rel="noopener noreferrer">Instagram</a></nav>';
  const main = document.querySelector('main');
  const finalCta = document.querySelector('.site-cta');
  if (finalCta) {
    const ending = document.createElement('div');
    ending.className = 'site-ending';
    finalCta.before(ending);
    ending.append(makeLocation(true), finalCta);
  }
  else if (main) main.after(makeLocation(true));
  // Keep the footer outside the main content, so it is announced as the page footer.
  const lastBlock = document.querySelector('.site-ending') || document.querySelector('.business-location-footer');
  if (main && lastBlock && main.contains(lastBlock)) main.after(legal);
  else lastBlock?.after(legal);
  // Screen readers read image descriptions and labels, so the English pages need them in English too.
  const englishAttributes = {
    'ניווט ראשי':'Main navigation', 'בחירת שפה':'Choose language', 'Printing Parts 3D — דף הבית':'Printing Parts 3D — Home',
    'נתונים מרכזיים':'Key figures', 'משפחות חומרים':'Material families', 'לקוחות שנותנים בנו אמון':'Clients who trust us',
    'השירותים שלנו':'Our services', 'השוואה בין FDM ל־MSLA':'FDM and MSLA compared', 'השהיית סרטון הרקע':'Pause background video',
    'הפעלת סרטון הרקע':'Play background video', 'פתיחת תפריט':'Open menu', 'סגירת תפריט':'Close menu',
    'לוגו לקוח':'Client logo', 'משרד הביטחון':'Israel Ministry of Defence', 'התעשייה האווירית (IAI)':'Israel Aerospace Industries (IAI)',
    'מבט מאחור על מהנדס בוחן חלק מודפס מול מודל תלת־ממדי ושרטוט':'Engineer reviewing a printed part against a 3D model and drawing',
    'שרטוט הנדסי של חלק לפני ייצור':'Engineering drawing of a part before production',
    'פגישת עבודה הנדסית עם לקוח סביב חלק מודפס ושרטוט':'Engineering meeting with a client over a printed part and drawing',
    'סריקה תלת־ממדית של חלק קיים בסדנה':'3D scanning an existing part in the workshop',
    'סקיצה ראשונית מהרעיון לחלק':'First sketch, from idea to part',
    'סדרת חלקים הנדסיים מודפסים על שולחן הייצור':'A batch of printed engineering parts on the production table',
    'סדרה של חלקים מודפסים זהים':'A series of identical printed parts',
    'מדפסת תלת־ממד מייצרת חלק תעשייתי':'3D printer producing an industrial part',
    'מבט צד־אחורי מעל כתפו של איש צוות מנוסה הבוחן חלק FDM מול מודל תלת־ממדי בסדנה':'Over-the-shoulder view of a team member checking an FDM part against a 3D model',
    'מבט מעבר לכתפו של איש צוות המשווה בין סליל Prusament לבקבוק רזין Anycubic':'Team member comparing a Prusament filament spool with an Anycubic resin bottle',
    'ייצור חלק הנדסי במדפסת תלת־ממד בסדנה':'Producing an engineering part on a 3D printer in the workshop',
    'ייצור חלק הנדסי בהדפסת תלת־ממד':'Producing an engineering part by 3D printing',
    'חלק מודפס בטכנולוגיית MSLA במבט חזיתי':'Front view of an MSLA-printed part',
    'חלק מודפס בטכנולוגיית FDM במבט חזיתי':'Front view of an FDM-printed part',
    'חלק מודפס בודד לצד סדרה של חלקים זהים':'A single printed part next to a series of identical parts',
    'חיתוך וחריטה בלייזר':'Laser cutting and engraving',
    'חיבור מעגל חשמלי בתוך רחפן הכולל חלקים מודפסים בתלת־ממד':'Wiring a circuit inside a drone with 3D-printed parts',
    'השוואת שתי איטרציות בפיתוח אב טיפוס':'Comparing two iterations of a prototype',
    'השוואת אבות טיפוס של חלק הנדסי מול סקיצה':'Comparing engineering prototypes against a sketch',
    'הדפסת MSLA בשרף':'MSLA resin printing', 'הדפסת FDM בחומרים תרמופלסטיים':'FDM printing in thermoplastics',
    'הדמיה של תושבת מודפסת למצלמת בדיקה בקו ייצור אוטומטי עם זרוע רובוטית':'Visualization of a printed inspection-camera mount on an automated line with a robotic arm',
    'הדמיה להמחשה — תעשיית המזון':'Illustrative visualization — food industry',
    'הדמיה להמחשה — תעשיות ביטחוניות':'Illustrative visualization — defense industries',
    'הדמיה להמחשה — תעופה ואווירונאוטיקה':'Illustrative visualization — aviation and aeronautics',
    'הדמיה להמחשה — רובוטיקה ורחפנים':'Illustrative visualization — robotics and drones',
    'הדמיה להמחשה — מדטק':'Illustrative visualization — medtech',
    'הדמיה להמחשה — חקלאות':'Illustrative visualization — agriculture',
    'הדמיה להמחשה — אלקטרוניקה וחומרה':'Illustrative visualization — electronics and hardware',
    'בחירת חומר ותהליך לפי השימוש':'Choosing material and process by use',
    'בחינת התכנון מול תהליך הייצור':'Reviewing the design against the production process',
    'בחינת אב טיפוס מודפס מול סקיצה':'Reviewing a printed prototype against a sketch',
    'בדיקת מידות של מכלול מודפס פונקציונלי באמצעות קליבר דיגיטלי':'Measuring a functional printed assembly with a digital caliper',
    'בדיקת מידות של חלק מודפס מול שרטוט הנדסי':'Measuring a printed part against an engineering drawing',
    'בדיקת החלק לפני תחילת הייצור':'Checking the part before production starts',
  };
  const hebrewToEnglish = Object.fromEntries(Object.entries(englishAttributes));
  const englishToHebrew = Object.fromEntries(Object.entries(englishAttributes).map(([he, en]) => [en, he]));
  const translateAttributes = (en) => {
    const map = en ? hebrewToEnglish : englishToHebrew;
    document.querySelectorAll('[alt], [aria-label]').forEach((element) => {
      ['alt', 'aria-label'].forEach((name) => {
        const value = element.getAttribute(name);
        if (value && map[value]) element.setAttribute(name, map[value]);
      });
    });
  };
  // Links that open a new tab say so, for people who can't see the tab open.
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (link.querySelector('.new-tab-note')) return;
    const note = document.createElement('span');
    note.className = 'sr-only new-tab-note';
    link.append(note);
  });
  const translate = () => {
    const en = document.documentElement.lang.startsWith('en') || document.body.classList.contains('lang-en');
    translateAttributes(en);
    document.querySelectorAll('.new-tab-note').forEach((n) => n.textContent = en ? ' (opens in a new tab)' : ' (נפתח בלשונית חדשה)');
    document.querySelectorAll('[data-location-title]').forEach(n => n.textContent = en ? 'Find us' : 'איפה אנחנו');
    document.querySelectorAll('[data-location-address]').forEach(n => n.textContent = en ? '7 Hankin Street, Holon, Israel' : 'רחוב חנקין 7, חולון');
    document.querySelectorAll('[data-location-directions]').forEach(n => n.textContent = en ? 'Get directions' : 'ניווט אלינו');
    legal.querySelector('[data-legal-copy]').textContent = `© ${new Date().getFullYear()} Printing Parts 3D. ${en ? 'All rights reserved' : 'כל הזכויות שמורות'}.`;
    legal.querySelector('[data-legal-nav]').setAttribute('aria-label', en ? 'Legal and social links' : 'קישורים משפטיים ורשתות');
    legal.querySelector('[data-legal-accessibility]').textContent = en ? 'Accessibility statement' : 'הצהרת נגישות';
    legal.querySelector('[data-legal-privacy]').textContent = en ? 'Privacy policy' : 'מדיניות פרטיות';
  };
  translate();
  new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  new MutationObserver(translate).observe(document.body, {attributes:true, attributeFilter:['class']});
});

// Desktop wheel inertia; preserve touch, keyboard and nested scrolling.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0, target = 0, previous = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0; };
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const tick = time => {
    const dt = previous ? Math.min(time - previous, 50) : 16;
    previous = time;
    target = Math.max(0, Math.min(target, maxScroll()));
    const distance = target - scrollY;
    if (Math.abs(distance) < .75) {
      window.scrollTo({top:target, behavior:'instant'});
      stop(); return;
    }
    window.scrollTo({top:scrollY + distance * (1 - Math.exp(-dt / 110)), behavior:'instant'});
    frame = requestAnimationFrame(tick);
  };
  document.addEventListener('wheel', event => {
    if (reduced.matches || !mouse.matches || event.ctrlKey || event.metaKey || event.shiftKey || !event.cancelable || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (!delta) return;
    for (let node = event.target instanceof Element ? event.target : null; node && node !== document.body; node = node.parentElement) {
      if (node.matches('input,textarea,select,[contenteditable="true"],dialog') || node.closest('.topbar nav')) { stop(); return; }
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight && ((delta > 0 && node.scrollTop + node.clientHeight < node.scrollHeight) || (delta < 0 && node.scrollTop > 0))) { stop(); return; }
    }
    event.preventDefault();
    if (!frame) target = scrollY;
    target = Math.max(0, Math.min(target + delta, maxScroll()));
    if (!frame) frame = requestAnimationFrame(tick);
  }, {passive:false});
  ['pointerdown','touchstart','keydown','pagehide'].forEach(type => addEventListener(type, stop, {passive:true}));
  document.addEventListener('click', stop, {passive:true});
  reduced.addEventListener('change', stop);
})();

// Branded shutter transition for ordinary internal page navigation.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'pp3d-page-reveal';
  let navigating = false;
  addEventListener('pageshow', () => {
    navigating = false;
    document.querySelectorAll('.page-reveal.is-closing').forEach(el => el.remove());
  });
  let destination;
  try { destination = sessionStorage.getItem(key); sessionStorage.removeItem(key); } catch (_) {}
  if (!reducedMotion.matches && destination === location.pathname) {
    const curtain = document.createElement('div');
    curtain.className = 'page-reveal';
    curtain.setAttribute('aria-hidden', 'true');
    document.body.append(curtain);
    setTimeout(() => curtain.remove(), 850);
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || !url.pathname.endsWith('.html')) return;
    if (navigating) { event.preventDefault(); return; }
    try { sessionStorage.setItem(key, url.pathname); } catch (_) {}
    event.preventDefault();
    navigating = true;
    const curtain = document.createElement('div');
    curtain.className = 'page-reveal is-closing';
    curtain.setAttribute('aria-hidden', 'true');
    document.body.append(curtain);
    setTimeout(() => location.assign(url.href), 620);
  });
})();
