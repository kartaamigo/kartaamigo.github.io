/* personal-portfolio-concept/startup-loading.js */
(() => {
  function reveal(image) {
    if (!image.dataset.src) return;
    image.src = image.dataset.src;
    delete image.dataset.src;
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      document.querySelectorAll('img[data-src]').forEach(image => {
        if (image.closest('.folder-cards') || !image.getClientRects().length) return;
        const box = image.getBoundingClientRect();
        if (getComputedStyle(image).visibility !== 'hidden' && box.width > 0 && box.bottom > -300 && box.top < innerHeight + 500) reveal(image);
      });
    });
  }
  window.addEventListener('world-preview', schedule);
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  for (const eventName of ['pointerover', 'focusin']) document.addEventListener(eventName, event => {
    const folder = event.target.closest('.folder-item');
    if (folder) folder.querySelectorAll('img[data-src]').forEach(reveal);
  });
  schedule();
})();

;
/* personal-portfolio-concept/world-switcher.js */
(() => {
  const hero = document.querySelector('.hero');
  document.querySelector('.artwork-neutral')?.remove();
  document.querySelector('.header-worlds').innerHTML = '<button class="world-reset" type="button">Выбрать мир ↔</button>';
  const panel = document.createElement('div');
  panel.className = 'world-selector';
  panel.dataset.selection = 'neutral';
  panel.innerHTML = `<div class="selector-heading"><span>МАРИЯ МАТВЕЕВА / MULTIDISCIPLINARY DESIGNER</span><h2>Два мира. Один автор.</h2><p>Передвинь ползунок в сторону своего мира.</p></div><div class="world-slider"><div class="slider-light" aria-hidden="true"></div><span class="slider-label slider-label-art" aria-hidden="true"><b>SoulArt</b><small>ГРАФИКА · АЙДЕНТИКА</small></span><span class="slider-label slider-label-digital" aria-hidden="true"><b>Reform</b><small>ИДЕИ · ПРОЕКТЫ</small></span><span class="slider-orb" aria-hidden="true"><span>↔</span></span><input id="world-slider" type="range" min="-1" max="1" step="1" value="0" aria-label="Выбор мира: влево SoulArt, вправо Reform, по центру начальный экран" aria-valuetext="Начальный экран - выбери сторону" aria-controls="portfolio-content"></div><p class="selector-hint">← SOULART &nbsp;&nbsp; / &nbsp;&nbsp; REFORM →</p>`;
  hero.append(panel);
  const introductions = document.createElement('div');
  introductions.className = 'world-intros';
  introductions.innerHTML = `<section class="world-intro world-intro-art" id="soulart-intro"><span>01</span><h2>SoulArt <small>/ KRTY</small></h2><p>Иллюстрация. Айдентика.<br>Дизайн для брендов и проектов.</p></section><section class="world-intro world-intro-digital" id="reform-intro"><span>02</span><h2>RE: FORM <small>design · code · life</small></h2><p>Дизайн | Код | Удобство.<br>Идея, которая поможет.</p></section></div>`;
  panel.prepend(introductions);
  document.querySelector('.portfolio-content').id = 'portfolio-content';
  const slider = panel.querySelector('input');
  slider.setAttribute('aria-describedby', 'soulart-intro reform-intro');
  slider.addEventListener('pointerdown', () => { panel.dataset.focusMode = 'pointer'; });
  slider.addEventListener('keydown', () => { panel.dataset.focusMode = 'keyboard'; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') panel.dataset.focusMode = 'keyboard';
  });
  const values = { '-1': 'art', '0': 'neutral', '1': 'digital' };
  const descriptions = { art: 'SoulArt - визуальные истории', neutral: 'Начальный экран - выбери сторону', digital: 'Reform - цифровые проекты' };
  slider.addEventListener('input', () => {
    const selection = values[slider.value];
    panel.dataset.selection = selection;
    slider.setAttribute('aria-valuetext', descriptions[selection]);
    panel.querySelector('.slider-orb>span').textContent = selection === 'art' ? '✳' : selection === 'digital' ? '↗' : '↔';
  });
  slider.addEventListener('change', () => choose(values[slider.value]));
  addEventListener('world-preview', () => {
    const selection = document.body.dataset.world;
    panel.dataset.selection = selection;
    slider.value = selection === 'art' ? '-1' : selection === 'digital' ? '1' : '0';
    slider.setAttribute('aria-valuetext', descriptions[selection]);
    panel.querySelector('.slider-orb>span').textContent = selection === 'art' ? '✳' : selection === 'digital' ? '↗' : '↔';
  });
})();

;
/* personal-portfolio-concept/combined-controller.js */
const hero = document.querySelector('.hero');
const body = document.body;
const caption = document.getElementById('hero-caption');
const returnButton = document.querySelector('.world-center-return');
const portfolio = document.querySelector('.portfolio-content');
const names = { neutral: 'Два мира, один автор', art: 'SoulArt / KRTY', digital: 'RE: FORM' };
const captions = {
  neutral: 'Мария Матвеева. Графический дизайнер.<br>Включи SoulArt или Reform, чтобы начать.',
  art: 'Айдентика. Постеры. Обложки.<br>Графический дизайн и иллюстрация.',
  digital: 'Reform - один из моих проектов.<br>Пространство для собственных цифровых идей.'
};
let selectedWorld = 'neutral';
const sectionNames = { art: 'soulart', digital: 'reform', photography: 'photography' };
function rememberSection(world) {
  const url = new URL(location.href);
  if (sectionNames[world]) url.searchParams.set('section', sectionNames[world]);
  else url.searchParams.delete('section');
  history.replaceState({...history.state, portfolioWorld: world}, '', url);
}
function preview(world) {
  body.dataset.preview = world;
  caption.innerHTML = captions[world];
  const digitalFrame = document.querySelector('.digital-frame');
  digitalFrame.inert = world !== 'digital';
  if (world !== 'digital') document.getElementById('reform-dialog').hidden = true;
  window.dispatchEvent(new CustomEvent('world-preview', { detail: world }));
}
function choose(world, remember = true) {
  if (!Object.hasOwn(names, world)) return;
  selectedWorld = world;
  body.dataset.world = world;
  if (remember) rememberSection(world);
  portfolio.hidden = world === 'neutral';
  preview(world);
  document.querySelectorAll('[data-switch]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.switch === world));
  });
  returnButton.hidden = world === 'neutral';
  document.getElementById('world-status').textContent = 'Выбрано направление: ' + names[world];
  window.scrollTo({ top: 0, behavior: 'instant' });
}
document.querySelectorAll('[data-pick]').forEach(button => {
  button.removeAttribute('data-pick');
  button.tabIndex = -1;
  button.disabled = true;
});
document.querySelectorAll('[data-switch]').forEach(button => {
  button.addEventListener('click', () => {
    choose(selectedWorld === button.dataset.switch ? 'neutral' : button.dataset.switch);
    if (scrollY > hero.offsetTop) window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
  });
});
document.querySelector('.world-reset').addEventListener('click', () => choose('neutral'));
returnButton.addEventListener('click', () => choose('neutral'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const previous = selectedWorld;
    choose('neutral');
    if (previous !== 'neutral') document.getElementById('world-slider').focus({ preventScroll: true });
  }
});
document.querySelectorAll('header nav a,.hero .scroll-cue').forEach(link => {
  link.addEventListener('click', event => {
    const href = link.getAttribute('href');
    if (!href?.startsWith('#')) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    if (selectedWorld === 'neutral' || target.id === 'reform') choose(target.id === 'reform' ? 'digital' : 'art');
    requestAnimationFrame(() => target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
  });
});
hero.addEventListener('pointermove', event => {
  if (body.dataset.preview !== 'digital' || event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const bounds = hero.getBoundingClientRect();
  hero.style.setProperty('--motion-x', ((event.clientX - bounds.left) / bounds.width - .5) * 24 + 'px');
  hero.style.setProperty('--motion-y', ((event.clientY - bounds.top) / bounds.height - .5) * 16 + 'px');
});
hero.addEventListener('pointerleave', () => {
  hero.style.setProperty('--motion-x', '0px');
  hero.style.setProperty('--motion-y', '0px');
});
document.querySelector('.hero .small-note').innerHTML = 'Ползунок влево - SoulArt.<br>Вправо - Reform.';
// A fresh visit starts at home. Reloading restores this tab's selected world.
choose('neutral', false);
document.addEventListener('DOMContentLoaded', () => {
  const url = new URL(location.href);
  const section = url.searchParams.get('section');
  const world = Object.keys(sectionNames).find(world => sectionNames[world] === section);
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  let requested = false;
  try {
    const pending = JSON.parse(sessionStorage.getItem('portfolio-navigation') || 'null');
    sessionStorage.removeItem('portfolio-navigation');
    requested = pending?.pathname === url.pathname && pending?.section === section && Date.now() - pending.created < 30000;
  } catch {}
  const reloading = navigation === 'reload' && history.state?.portfolioWorld === world;
  choose(world && Object.hasOwn(names, world) && (reloading || requested) ? world : 'neutral');
}, { once: true });

window.addEventListener('pageshow', event => { if (event.persisted) choose('neutral'); });

;
/* personal-portfolio-concept/soulart-scroll.js */
(() => {
  const content = document.querySelector('.portfolio-content');
  if (!content) return;
  // Remove decorative glyphs from SoulArt; link arrows are provided by CSS.
  for (const area of [...content.children]) {
    if (area.matches('.photography-world,.reform-site')) continue;
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('script,style')) continue;
      node.nodeValue = node.nodeValue.replace(/[↗↘↙↖↑↓←→↔✳✧◈◎]/g, '');
    }
  }
  // Every text link gets its arrow from CSS, including the other worlds.
  for (const link of document.querySelectorAll('a:not(.wordmark)')) {
    const texts = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    let text;
    while ((text = texts.nextNode())) text.nodeValue = text.nodeValue.replace(/↗/g, '');
  }
  content.querySelector('[data-open-world]')?.addEventListener('click', event => {
    event.preventDefault();
    choose(event.currentTarget.dataset.openWorld);
  });
  const cards = [...content.querySelectorAll('.work-layout>.work')];
  const anchors = [];
  const types = ['САЙТ / КОНЦЕПТ', 'ПРИЛОЖЕНИЕ / КОНЦЕПТ', 'ВИЗУАЛЬНЫЙ ЭКСПЕРИМЕНТ'];
  cards.forEach((card, index) => {
    card.style.setProperty('--card-index', index);
    const anchor = document.createElement('div');
    anchor.className = 'art-stack-anchor';
    anchor.setAttribute('aria-hidden', 'true');
    card.before(anchor);
    anchors.push(anchor);
    const heading = document.createElement('div');
    heading.className = 'art-card-heading';
    const number = document.createElement('b');
    number.textContent = String(index + 1).padStart(2, '0');
    const label = document.createElement('span');
    label.append(number, 'SELECTED WORK');
    const type = document.createElement('span');
    type.className = 'card-type';
    type.textContent = card.dataset.projectType || types[index];
    heading.append(label, type);
    card.prepend(heading);
  });
  const title = document.createElement('span');
  title.className = 'art-section-word';
  title.textContent = 'ОБО МНЕ';
  title.setAttribute('aria-hidden', 'true');
  content.querySelector('.resume-title').append(title);
  const progress = document.createElement('div');
  progress.className = 'art-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const revealElements = [...content.querySelectorAll('.resume-intro-copy>*,.resume-details>.resume-block,.section-title,.create>.discipline,.reform .reform-heading,.reform-bottom,.contact h2,.contact-bottom')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
  }, { threshold: .08, rootMargin: '0px 0px -30px 0px' });
  revealElements.forEach((element, index) => {
    element.classList.add('art-reveal');
    element.style.setProperty('--reveal-delay', (index % 3) * 55 + 'ms');
    observer.observe(element);
  });
  const header = document.querySelector('body>header');
  const portrait = content.querySelector('.portrait');
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = null;
  function update() {
    frame = null;
    const enabled = document.body.dataset.world === 'art';
    if (!enabled) return;
    const headerHeight = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--art-header-height', headerHeight + 'px');
    const scrollRange = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--art-page-progress', Math.max(0, Math.min(1, scrollRange > 0 ? scrollY / scrollRange : 0)));
    const desktop = innerWidth > 800 && !reducedMotion.matches;
    cards.forEach((card, index) => {
      let amount = 0;
      if (desktop && anchors[index + 1]) {
        const distance = anchors[index + 1].getBoundingClientRect().top - headerHeight - 20 - (index + 1) * 15;
        amount = Math.max(0, Math.min(1, 1 - distance / (innerHeight * .75)));
      }
      card.style.setProperty('--stack-scale', (1 - amount * .055).toFixed(4));
      card.style.setProperty('--stack-brightness', (1 - amount * .22).toFixed(4));
    });
    if (desktop) {
      const distance = content.querySelector('.resume-about').getBoundingClientRect().top;
      portrait.style.setProperty('--portrait-shift', Math.max(-14, Math.min(14, -distance * .025)) + 'px');
    } else portrait.style.setProperty('--portrait-shift', '0px');
  }
  function schedule() {
    if (frame === null) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('world-preview', schedule);
  reducedMotion.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(header);
  new ResizeObserver(schedule).observe(content);
  schedule();
})();

;
/* dual-world/reform-scene.js */
(() => {
  const scene = document.querySelector('.reform-playground');
  if (!scene) return;
  const dialog = scene.querySelector('[role="tooltip"]');
  const props = [...scene.querySelectorAll('.reform-prop')];
  let active = null;
  let pinned = null;
  let typingTimer;
  const paragraph=dialog.querySelector('p');
  const typed=document.createElement('span');
  typed.className='dialog-typed';
  typed.setAttribute('aria-hidden','true');
  paragraph.replaceChildren(typed);
  function type(message){
    clearTimeout(typingTimer);
    paragraph.dataset.full=message;
    paragraph.setAttribute('aria-label',message);
    typed.textContent='';
    dialog.classList.remove('is-typing');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){typed.textContent=message;return}
    dialog.classList.add('is-typing');
    const letters=Array.from(message);let index=0;
    function next(){
      typed.textContent+=letters[index++];
      if(index<letters.length)typingTimer=setTimeout(next,/[.!?]/.test(letters[index-1])?90:22);
      else dialog.classList.remove('is-typing');
    }
    next();
  }
  function show(button) {
    const fresh=active!==button||dialog.hidden;
    active = button;
    props.forEach(prop => prop.setAttribute('aria-expanded', String(prop === button)));
    if(fresh)type(button.dataset.message);
    dialog.hidden = false;
    if (matchMedia('(min-width:681px)').matches) {
      const left = parseFloat(getComputedStyle(button).left) / scene.clientWidth * 100;
      dialog.style.left = `${Math.max(2, Math.min(68, left + 10))}%`;
      dialog.style.top = `${Math.min(56, Math.max(18, parseFloat(getComputedStyle(button).top) / scene.clientHeight * 100 + 14))}%`;
    } else {
      dialog.style.removeProperty('left');
      dialog.style.removeProperty('top');
    }
  }
  function hide() {
    clearTimeout(typingTimer);
    dialog.classList.remove('is-typing');
    active = null;
    dialog.hidden = true;
    props.forEach(prop => prop.setAttribute('aria-expanded', 'false'));
  }
  props.forEach(button => {
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch' && !pinned) show(button); });
    button.addEventListener('pointerleave', () => { if (!pinned && document.activeElement !== button) hide(); });
    button.addEventListener('focus', () => { if (!pinned) show(button); });
    button.addEventListener('blur', () => { if (!pinned) hide(); });
    button.addEventListener('click', () => {
      if (pinned === button) { pinned = null; hide(); }
      else { pinned = button; show(button); }
    });
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.reform-prop')) { pinned = null; hide(); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { pinned = null; hide(); }
  });
  window.addEventListener('resize', () => { if (active) show(active); });
  window.addEventListener('world-preview',()=>{if(document.body.dataset.preview!=='digital'){pinned=null;hide()}});
  new IntersectionObserver(([entry]) => {
    scene.classList.toggle('scene-paused', !entry.isIntersecting);
    if (!entry.isIntersecting) { pinned = null; hide(); }
  }).observe(scene);
})();

;
/* personal-portfolio-concept/folder-worlds.js */
(() => {
  const hero = document.querySelector('.hero');
  const sourceIntros = document.querySelectorAll('.world-intro');
  const projects = {
    art: [
      { image: '../dual-world/assets/profile/brandbook.jpg', name: 'Brand Book GxSoul/KRTY' },
      { image: '../dual-world/assets/profile/xfit.jpg', name: 'XFit Rebranding' },
      { image: '../dual-world/assets/profile/journal.jpg', name: 'Journal' }
    ],
    digital: [
      { image: 'assets/blaze-activity.jpg', name: 'BLAZE / Активность' },
      { image: 'assets/blaze-widgets.jpg', name: 'BLAZE / Виджеты' },
      { image: 'assets/reform-life-month.png', name: 'RE: FORM LIFE / Планер' }
    ]
  };
  const choices = document.createElement('div');
  choices.className = 'folder-choices';
  choices.setAttribute('aria-label', 'Папки проектов SoulArt и Reform');
  let touchMode = false;
  const items = [];
  for (const [index, world] of ['art', 'digital'].entries()) {
    const name = world === 'art' ? 'SoulArt' : 'Reform';
    const item = document.createElement('div');
    item.className = 'folder-item folder-' + world;
    item.dataset.open = 'false';
    const trigger = document.createElement('button');
    trigger.className = 'folder-launch';
    trigger.type = 'button';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'folder-details-' + world);
    trigger.setAttribute('aria-label', 'Показать работы ' + name);
    trigger.innerHTML = `<span class="folder-back" aria-hidden="true"></span><span class="folder-cards" aria-hidden="true">${projects[world].map((project, cardIndex) => `<span class="folder-card" style="--card:${cardIndex}"><img data-src="${project.image}" alt="" loading="lazy" decoding="async"><span>${project.name}</span></span>`).join('')}</span><span class="folder-front"><span class="folder-number">0${index + 1} / SELECTED WORK</span><span class="folder-name">${name}</span><span class="folder-mark" aria-hidden="true">↗</span><span class="folder-caption">${world === 'art' ? 'ГРАФИКА · АЙДЕНТИКА' : 'ЦИФРОВЫЕ ПРОЕКТЫ'}</span></span>`;
    const info = document.createElement('div');
    const action = document.createElement('span');
    action.className = 'folder-action';
    action.setAttribute('aria-hidden', 'true');
    action.innerHTML = 'Открыть папку <span>' + (world === 'art' ? '←' : '→') + '</span>';
    trigger.querySelector('.folder-mark').textContent = world === 'art' ? '↖' : '↗';
    trigger.querySelector('.folder-front').append(action);
    trigger.setAttribute('aria-label', 'Открыть ' + name + ' - посмотреть работы');
    info.className = 'folder-info';
    info.id = 'folder-details-' + world;
    info.inert = true;
    const description = sourceIntros[index].querySelector('p').cloneNode(true);
    const list = document.createElement('span');
    list.className = 'folder-project-list';
    list.textContent = world === 'digital' ? 'BLAZE · RE: FORM LIFE' : projects[world].map(project => project.name).join(' · ');
    const enter = document.createElement('button');
    enter.type = 'button';
    enter.className = 'folder-enter';
    enter.textContent = 'Открыть ' + name + ' ↗';
    enter.addEventListener('click', () => {
      setOpen(false);
      choose(world);
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    });
    info.append(description, list, enter);
    item.append(trigger, info);
    function setOpen(open) {
      item.dataset.open = String(open);
      trigger.setAttribute('aria-expanded', String(open));
      info.inert = !open;
    }
    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') {
        touchMode = false;
        setOpen(true);
      }
    });
    item.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && !touchMode && !item.contains(document.activeElement)) setOpen(false);
    });
    item.addEventListener('focusin', () => { if (!touchMode) setOpen(true); });
    item.addEventListener('focusout', event => {
      if (!item.contains(event.relatedTarget) && !item.matches(':hover')) setOpen(false);
    });
    trigger.addEventListener('pointerdown', event => { touchMode = event.pointerType === 'touch'; });
    trigger.addEventListener('click', () => {
      setOpen(false);
      choose(world);
      document.querySelector('.world-reset').focus({ preventScroll: true });
    });
    items.push({ item, setOpen });
    choices.append(item);
  }
  hero.append(choices);
  const selector = document.querySelector('.world-selector');
  selector.hidden = true;
  selector.inert = true;
  selector.setAttribute('aria-hidden', 'true');
  document.querySelector('.world-reset').textContent = 'К папкам ↔';
  document.querySelector('.hero .small-note').innerHTML = 'Наведи на папку.<br>На телефоне - нажми.';
  function updateCaption() {
    if (document.body.dataset.world === 'neutral') {
      document.getElementById('hero-caption').innerHTML = 'Матвеева Мария. Мультидисциплинарный дизайнер.<br>Открой папку SoulArt, Reform или же нажми на камеру, чтобы посмотреть работы.';
    }
  }
  updateCaption();
  document.addEventListener('keydown', event => {
    const world = document.body.dataset.world;
    if (event.key === 'Escape' && world !== 'neutral') {
      requestAnimationFrame(() => choices.querySelector('.folder-' + world + ' .folder-launch')?.focus({ preventScroll: true }));
    }
  }, true);
  document.addEventListener('pointerdown', event => {
    items.forEach(({ item, setOpen }) => { if (!item.contains(event.target)) setOpen(false); });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') items.forEach(({ setOpen }) => setOpen(false));
  });
  addEventListener('world-preview', () => {
    items.forEach(({ setOpen }) => setOpen(false));
    updateCaption();
  });
})();

;
/* personal-portfolio-concept/reform-projects.js */
(() => {
  const projects = [
    {
      name: 'BLAZE',
      icon: 'B',
      color: '#b5ff24',
      features: ['Виджеты и заметки', 'Активность и статистика времени', 'Рабочие дни и цель месяца'],
      description: 'Рабочее пространство с виджетами, заметками, активностью и рабочими днями.',
      screens: [
        { image: 'assets/blaze-widgets.jpg', label: 'Виджеты и настройка заметки' },
        { image: 'assets/blaze-activity.jpg', label: 'Активность и статистика времени' },
        { image: 'assets/blaze-workdays.jpg', label: 'Рабочие дни и цель месяца' }
      ]
    },
    {
      name: 'RE: FORM LIFE',
      icon: 'R:',
      color: '#6680ff',
      features: ['Месячный планер', 'Задачи и личные дела', 'Интерфейс планирования'],
      description: 'Планирование задач и личных дел: месячный планер и интерфейс приложения.',
      screens: [
        { image: 'assets/reform-life-month.png', label: 'Месячный планер' },
        { image: 'assets/reform-life-screen.svg', label: 'Макет интерфейса' }
      ]
    }
  ];
  const gallery = document.createElement('div');
  gallery.className = 'digital-projects';
  gallery.innerHTML = projects.map((project, projectIndex) => `<article class="digital-project"><div class="digital-project-header"><span>0${projectIndex + 1} / ДИЗАЙН ИНТЕРФЕЙСА</span><h3>${project.name}</h3><p>${project.description}</p></div><div class="digital-project-screens">${project.screens.map((screen, screenIndex) => `<button type="button" data-project="${projectIndex}" data-screen="${screenIndex}" aria-label="Увеличить: ${project.name} - ${screen.label}"><img src="${screen.image}" alt="${project.name}: ${screen.label}" loading="lazy"><span>${screen.label}<b aria-hidden="true">↗</b></span></button>`).join('')}</div></article>`).join('');
  document.getElementById('projects').append(gallery);
  const drawer = document.createElement('div');
  drawer.className = 'reform-drawer';
  drawer.innerHTML = '<div class="reform-drawer-heading"><span>REFORM / МОИ ПРОЕКТЫ</span><h3>Идеи в одном ящике.</h3><p>Наведи на приложение и выбери, какое открыть.</p></div><div class="reform-drawer-cabinet"><div class="reform-drawer-tray">' + projects.map((project, index) => `<button type="button" class="reform-app" data-app="${index}" style="--app-color:${project.color}" aria-expanded="false" aria-controls="reform-detail-${index}"><span class="reform-app-icon" aria-hidden="true">${project.icon}</span><strong>${project.name}</strong><small>Открыть проект ↗</small></button>`).join('') + '</div><div class="reform-drawer-front" aria-hidden="true"><span></span></div></div>';
  gallery.before(drawer);
  gallery.querySelectorAll('.digital-project').forEach((article, index) => {
    article.hidden = true;
    article.id = `reform-detail-${index}`;
    const heading = article.querySelector('h3');
    heading.tabIndex = -1;
    const info = document.createElement('div');
    info.className = 'reform-project-info';
    info.innerHTML = `<span>АВТОРСКИЙ ПРОЕКТ / ДИЗАЙН ИНТЕРФЕЙСА</span><h4>Что внутри</h4><ul>${projects[index].features.map(feature => `<li>${feature}</li>`).join('')}</ul><p>Ниже - макеты проекта. Нажми на экран, чтобы рассмотреть его крупнее.</p><button type="button" class="reform-back">← К приложениям</button>`;
    article.querySelector('.digital-project-header').after(info);
    info.querySelector('button').addEventListener('click', () => {
      article.hidden = true;
      drawer.querySelector(`[data-app="${index}"]`).setAttribute('aria-expanded', 'false');
      drawer.scrollIntoView({ block: 'center', behavior: 'instant' });
      drawer.querySelector(`[data-app="${index}"]`).focus({ preventScroll: true });
    });
  });
  drawer.addEventListener('click', event => {
    const trigger = event.target.closest('[data-app]');
    if (!trigger) return;
    const selected = Number(trigger.dataset.app);
    drawer.querySelectorAll('[data-app]').forEach(button => button.setAttribute('aria-expanded', String(button === trigger)));
    gallery.querySelectorAll('.digital-project').forEach((article, index) => { article.hidden = index !== selected; });
    const article = gallery.querySelectorAll('.digital-project')[selected];
    article.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    article.querySelector('h3').focus({ preventScroll: true });
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'project-lightbox';
  dialog.setAttribute('aria-labelledby', 'project-lightbox-title');
  dialog.innerHTML = '<div class="project-lightbox-bar"><h2 id="project-lightbox-title"></h2><button type="button" class="project-lightbox-close" aria-label="Закрыть макет">✕</button></div><div class="project-lightbox-image"><img alt=""></div><div class="project-lightbox-controls"><button type="button" class="project-lightbox-prev" aria-label="Предыдущий экран">←</button><span aria-live="polite"></span><button type="button" class="project-lightbox-next" aria-label="Следующий экран">→</button></div>';
  document.body.append(dialog);
  let projectIndex = 0;
  let screenIndex = 0;
  function render() {
    const project = projects[projectIndex];
    const screen = project.screens[screenIndex];
    dialog.querySelector('h2').textContent = project.name + ' / ' + screen.label;
    const image = dialog.querySelector('img');
    image.src = screen.image;
    image.alt = project.name + ': ' + screen.label;
    dialog.querySelector('.project-lightbox-controls span').textContent = (screenIndex + 1) + ' / ' + project.screens.length;
  }
  function step(direction) {
    screenIndex = (screenIndex + direction + projects[projectIndex].screens.length) % projects[projectIndex].screens.length;
    render();
  }
  gallery.addEventListener('click', event => {
    const trigger = event.target.closest('button[data-project]');
    if (!trigger) return;
    projectIndex = Number(trigger.dataset.project);
    screenIndex = Number(trigger.dataset.screen);
    render();
    dialog.showModal();
  });
  dialog.querySelector('.project-lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.project-lightbox-prev').addEventListener('click', () => step(-1));
  dialog.querySelector('.project-lightbox-next').addEventListener('click', () => step(1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      dialog.close();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopImmediatePropagation();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }, true);
})();

;
/* personal-portfolio-concept/studio-center.js */
(() => {
  const compact = document.body.dataset.studio === 'compact';
  const stage = document.createElement('div');
  stage.className = 'studio-center';
  stage.innerHTML = `<img class="studio-base" src="${compact ? 'assets/meditating-designer-720.webp' : 'assets/studio-center.png'}" srcset="${compact ? 'assets/meditating-designer-720.webp 720w, assets/meditating-designer-1440.webp 1440w' : ''}" sizes="(max-width:800px) 82vw, (min-width:1675px) 720px, 43vw" fetchpriority="high" decoding="async" alt="Моё творческое пространство: монитор с зайцем, графический планшет, скетчбук и музыкальные инструменты"><img class="studio-icon studio-ps" src="assets/studio-photoshop${compact ? '-trim' : ''}.png" alt="" aria-hidden="true"><img class="studio-icon studio-ai" src="assets/studio-illustrator${compact ? '-trim' : ''}.png" alt="" aria-hidden="true"><img class="studio-icon studio-pr" src="assets/studio-premiere${compact ? '-trim' : ''}.png" alt="" aria-hidden="true"><span class="studio-screen" aria-hidden="true"></span><button type="button" class="studio-hat" aria-label="Приветствие Марии - нажми на шапку" aria-expanded="false" aria-controls="studio-greeting"></button><div class="studio-greeting" id="studio-greeting" role="dialog" aria-label="Приветствие Марии" hidden><button type="button" class="studio-greeting-close" aria-label="Закрыть приветствие">×</button><span>МАРИЯ / ПРИВЕТ! ✳</span><p>Привет! Рада, что ты заглянул.</p><p>Здесь можно узнать меня как дизайнера и человека, который превращает идеи в реальные проекты.</p><small>Выбери SoulArt или Reform - и давай знакомиться.</small></div>`;
  document.querySelector('.hero').append(stage);
  if (document.body.dataset.studio === 'compact') {

    stage.querySelector('.studio-base').alt = 'Медитирующий дизайнер в наушниках среди иконок творческих программ, камеры и графического планшета';

  }
  const hat = stage.querySelector('.studio-hat');
  const greeting = stage.querySelector('.studio-greeting');
  let closeTimer;
  let hideTimer;
  let revealFrame;
  greeting.inert = true;
  function fitGreeting() {
    const headerBottom = document.querySelector('body>header').getBoundingClientRect().bottom;
    const minimumTop = Math.max(20, headerBottom + 20);
    const bottom = stage.getBoundingClientRect().top + greeting.offsetTop + greeting.offsetHeight;
    const fit = Math.min(1, Math.max(.55, (bottom - minimumTop) / greeting.offsetHeight));
    greeting.style.setProperty('--greeting-fit', fit.toFixed(4));
  }
  function show(open) {
    clearTimeout(closeTimer);
    clearTimeout(hideTimer);
    cancelAnimationFrame(revealFrame);
    hat.setAttribute('aria-expanded', String(open));
    greeting.inert = !open;
    if (open) {
      if (greeting.hidden) {
        greeting.hidden = false;
      }
      fitGreeting();
      revealFrame = requestAnimationFrame(() => greeting.classList.add('is-open'));
    } else {
      greeting.classList.remove('is-open');
      hideTimer = setTimeout(() => { greeting.hidden = true; }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 320);
    }
  }
  function delayClose() {
    closeTimer = setTimeout(() => {
      if (!greeting.matches(':hover') && !greeting.contains(document.activeElement) && document.activeElement !== hat) show(false);
    }, 250);
  }
  hat.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(true); });
  hat.addEventListener('pointerleave', delayClose);
  hat.addEventListener('focus', () => show(true));
  hat.addEventListener('click', () => show(true));
  greeting.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  greeting.addEventListener('pointerleave', delayClose);
  stage.addEventListener('focusout', delayClose);
  greeting.querySelector('button').addEventListener('click', () => show(false));
  document.addEventListener('pointerdown', event => { if (!stage.contains(event.target)) show(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !greeting.hidden) {
      event.stopImmediatePropagation();
      show(false);
    }
  }, true);
  addEventListener('world-preview', () => show(false));
  addEventListener('resize', () => { if (!greeting.hidden) fitGreeting(); });
})();

(() => {
 const stage=document.querySelector('.studio-center');
 const hero=document.querySelector('.hero');
 const allowed=matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
 if(!stage||!hero)return;
 hero.addEventListener('pointermove',event=>{
  if(!allowed.matches||document.body.dataset.world!=='neutral')return;
  const box=hero.getBoundingClientRect();
  stage.style.setProperty('--designer-x',((event.clientX-box.left)/box.width*2-1)*9+'px');
  stage.style.setProperty('--designer-y',((event.clientY-box.top)/box.height*2-1)*6+'px');
 },{passive:true});
 function reset(){stage.style.removeProperty('--designer-x');stage.style.removeProperty('--designer-y');}
 hero.addEventListener('pointerleave',reset);
 allowed.addEventListener('change',reset);
})();

;
/* personal-portfolio-concept/photography-world.js */
(() => {
  const previewDimensions = {"vdnh-6310": [320, 213], "vdnh-6327": [320, 213], "vdnh-6336": [320, 480], "vdnh-6342": [320, 480], "vdnh-6344": [320, 497], "vdnh-6346": [320, 213], "vdnh-6351": [320, 238], "porsche": [320, 441], "flower": [320, 213], "flowers": [320, 213], "dolgo-6704": [320, 480], "dolgo-6706": [320, 212], "dolgo-6708": [320, 480], "dolgo-6709": [320, 480], "dolgo-6711": [320, 480], "dolgo-6715": [320, 480], "dolgo-6717-v2": [320, 458], "dolgo-6717": [320, 458], "dolgo-6720": [320, 480], "dolgo-6732": [320, 480], "dolgo-6751": [320, 480], "dolgo-6752": [320, 480]};
  const displayWidths = {"dolgo-6704-thumb":[533,533],"dolgo-6704":[854,1280],"dolgo-6706-thumb":[800,800],"dolgo-6706":[1280,1920],"dolgo-6708-thumb":[533,533],"dolgo-6708":[854,1280],"dolgo-6709-thumb":[533,533],"dolgo-6709":[854,1280],"dolgo-6711-thumb":[533,533],"dolgo-6711":[853,1279],"dolgo-6715-thumb":[533,533],"dolgo-6715":[854,1280],"dolgo-6717-thumb":[559,559],"dolgo-6717-v2-thumb":[559,559],"dolgo-6717-v2":[895,1342],"dolgo-6717":[895,1342],"dolgo-6720-thumb":[533,533],"dolgo-6720":[854,1280],"dolgo-6732-thumb":[533,533],"dolgo-6732":[854,1280],"dolgo-6751-thumb":[533,533],"dolgo-6751":[854,1280],"dolgo-6752-thumb":[533,533],"dolgo-6752":[854,1280],"flower-thumb":[800,800],"flower":[1280,1920],"flowers-thumb":[800,800],"flowers":[1280,1920],"porsche-thumb":[580,580],"porsche":[929,1393],"vdnh-6310-thumb":[800,800],"vdnh-6310":[1280,1920],"vdnh-6327-thumb":[800,800],"vdnh-6327":[1280,1920],"vdnh-6336-thumb":[533,533],"vdnh-6336":[854,1280],"vdnh-6342-thumb":[533,533],"vdnh-6342":[854,1280],"vdnh-6344-thumb":[516,516],"vdnh-6344":[824,1237],"vdnh-6346-thumb":[800,800],"vdnh-6346":[1280,1920],"vdnh-6351-thumb":[800,800],"vdnh-6351":[1280,1920]};
  const previewObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      image.srcset = image.dataset.photoSrcset;
      image.src = image.dataset.photoSrc;
      delete image.dataset.photoSrc;
      delete image.dataset.photoSrcset;
      previewObserver.unobserve(image);
    }
  }, {rootMargin: '180px'}) : null;
  function observePreviews(container) {
    for (const image of container.querySelectorAll('img[data-photo-src]')) {
      if (previewObserver) previewObserver.observe(image);
      else { image.srcset = image.dataset.photoSrcset; image.src = image.dataset.photoSrc; }
    }
  }
  function previewImage(file, description, sizes) {
    const [width,height]=previewDimensions[file];
    return `<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-photo-src="assets/photography/${file}-preview-320.webp" data-photo-srcset="assets/photography/${file}-preview-320.webp 320w, assets/photography/${file}-preview-640.webp 640w" sizes="${sizes}" width="${width}" height="${height}" alt="${description}" loading="lazy" decoding="async">`;
  }
  names.photography = '#Картавый / Фотография';
  captions.photography = 'Портреты и съёмка мероприятий.<br>Мария Матвеева - фотограф.';
  const section = document.createElement('section');
  section.className = 'photography-world';
  section.id = 'photography';
  section.innerHTML = `<nav class="photo-navigation" aria-label="Навигация фотопортфолио"><a href="#photo-works">Работы</a><a href="#photo-about">Обо мне</a><a href="#photo-contacts">Контакты</a></nav><div class="photo-hero"><div class="photo-hero-copy"><span class="tiny">#КАРТАВЫЙ / ФОТОГРАФИЯ</span><h2 tabindex="-1">Мария Матвеева<br><em>- фотограф.</em></h2><p>Снимаю улицы, людей и жизнь своего колледжа. Замечаю моменты, которые легко пропустить.</p><a class="photography-contact" href="#photo-works">Посмотреть работы ↓</a></div></div><div class="photo-works" id="photo-works"><div class="photo-categories" role="group" aria-label="Категории фотографий"><button type="button" data-photo-category="street" aria-pressed="true" aria-controls="photo-street">Стрит-фотография</button><button type="button" data-photo-category="college" aria-pressed="false" aria-controls="photo-college">Жизнь колледжа</button></div><div id="photo-street"><p class="photography-pending">Подборки фотографий.</p></div><div id="photo-college" hidden><h3>Жизнь колледжа</h3><p>Мероприятия, репортажи и студенческие будни.</p><p>Фотографии этой категории появятся здесь позже.</p></div></div><div class="photography-intro photo-about" id="photo-about"><div class="photography-symbol-frame"><img class="photography-symbol" src="assets/header-hat-photography-110.webp" alt="" aria-hidden="true" width="256" height="256" loading="lazy" decoding="async"></div><div><h3>Обо мне</h3><p>Я фотограф, снимаю два года. Больше всего люблю стрит-фотографию - гуляю и ловлю живые моменты.</p><p>Ещё работаю в колледже фотографом: снимаю людей, портреты, мероприятия, всякие студенческие события. Так что умею и поймать случайный кадр, и нормально поработать с человеком, и не растеряться, когда вокруг шумно и всё быстро.</p></div></div><div class="photo-contact-section" id="photo-contacts"><span class="tiny">ДАВАЙ ОБЩАТЬСЯ</span><h3>Есть идея для съёмки?</h3><p>Хотите предложить съёмку или обсудить мои фотографии? Напишите мне.</p><a class="photography-contact" href="https://t.me/designeramigo" target="_blank" rel="noopener">Написать в Telegram</a></div><div class="photo-footer">© 2026 Мария Матвеева / #Картавый <a href="https://t.me/designeramigo" target="_blank" rel="noopener">Telegram</a></div>`;
  document.querySelector('.portfolio-content').prepend(section);
  section.querySelector('.photo-hero').after(section.querySelector('#photo-about'));
  section.querySelectorAll('.photo-navigation a,.photo-hero-copy a').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (link.getAttribute('href') === '#photo-works') openAlbum(0);
      else section.querySelector(link.getAttribute('href')).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    });
  });
  section.querySelectorAll('[data-photo-category]').forEach(button => {
    button.addEventListener('click', () => {
      const street = button.dataset.photoCategory === 'street';
      section.querySelector('#photo-street').hidden = !street;
      section.querySelector('#photo-college').hidden = street;
      section.querySelectorAll('[data-photo-category]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
    });
  });
  const photos = [
    ['vdnh-6310', 'Высотное здание под облаками', 'houses'],
    ['vdnh-6327', 'Солнечный сад', 'nature'],
    ['vdnh-6336', 'Геометрия городских фасадов', 'houses'],
    ['vdnh-6342', 'Здание на фоне голубого неба', 'houses'],
    ['vdnh-6344', 'Бетонный фасад и лестницы', 'houses'],
    ['vdnh-6346', 'Облака над деревьями', 'nature'],
    ['vdnh-6351', 'Человек с рюкзаком на прогулке', 'people'],
    ['porsche', 'Porsche в тени деревьев', 'transport'],
    ['flower', 'Белые цветы крупным планом', 'nature'],
    ['flowers', 'Розовые и белые цветы', 'nature'],
    ['dolgo-6704', 'Высотный жилой дом в солнечном свете', 'houses'],
    ['dolgo-6706', 'Дом с жёлтыми деталями фасада', 'houses'],
    ['dolgo-6708', 'Жилой дом за деревьями', 'houses'],
    ['dolgo-6709', 'Дом среди осенней листвы', 'houses'],
    ['dolgo-6711', 'Городской дом и пешеходный переход', 'houses'],
    ['dolgo-6715', 'Электричка у осеннего леса', 'transport'],
    ['dolgo-6717-v2', 'Проезжающий поезд - обработка 2.0', 'edits'],
    ['dolgo-6717', 'Проезжающий поезд - зернистая обработка', 'edits'],
    ['dolgo-6720', 'Современные жилые корпуса', 'houses'],
    ['dolgo-6732', 'Дорожка среди высоких деревьев', 'nature'],
    ['dolgo-6751', 'Лесная аллея с фонарями', 'nature'],
    ['dolgo-6752', 'Прогулка по лесной аллее', 'nature']
  ];
  const albums = [
    { id: 'houses', name: 'Дома и архитектура', cover: 'dolgo-6704' },
    { id: 'nature', name: 'Природа и прогулки', cover: 'dolgo-6751' },
    { id: 'transport', name: 'Транспорт', cover: 'dolgo-6715' },
    { id: 'people', name: 'Люди', cover: 'vdnh-6351' },
    { id: 'edits', name: 'Необычные обработки', cover: 'dolgo-6717-v2' }
  ].map(album => ({ ...album, photos: photos.filter(photo => photo[2] === album.id) }));
  const gallery = document.createElement('div');
  gallery.className = 'photography-gallery';
  gallery.hidden = true;
  gallery.innerHTML = '<div class="photo-albums-heading"><button type="button" class="photo-overview-return">Все подборки</button><h3></h3><p></p></div><div class="photo-album-tabs" aria-label="Подборки"></div><div class="photo-masonry"></div>';
  gallery.querySelector('.photo-album-tabs').innerHTML = albums.map((album,index) => `<button type="button" data-select-album="${index}">${album.name}</button>`).join('');
  section.querySelector('.photography-pending').replaceWith(gallery);
  const hero = section.querySelector('.photo-hero');
  hero.innerHTML = `<div class="photo-mosaic">${photos.map(([file,description,category],index) => `<button type="button" data-preview-album="${albums.findIndex(album=>album.id===category)}" aria-label="Открыть подборку: ${albums.find(album=>album.id===category).name}">${previewImage(file,description,index%7===1 ? '(max-width:480px) 33vw, (max-width:1100px) 50vw, 33vw' : '(max-width:480px) 33vw, (max-width:1100px) 25vw, 16vw')}<span>${albums.find(album=>album.id===category).name}<b>Смотреть подборку ↗</b></span></button>`).join('')}</div><div class="photo-hero-copy"><span class="tiny">#КАРТАВЫЙ ФОТОГРАФ</span><h2 tabindex="-1">Мария Матвеева</h2><p>Стрит-фотография, люди и события.</p><small>Нажми на снимок, чтобы открыть похожие фотографии.</small></div>`;
  observePreviews(hero);
  function openAlbum(index, scroll = true) {
    albumIndex = index;
    const album = albums[index];
    gallery.hidden = false;
    section.querySelector('#photo-street').hidden = false;
    section.querySelector('#photo-college').hidden = true;
    section.querySelectorAll('[data-photo-category]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.photoCategory==='street')));
    gallery.querySelector('h3').textContent = album.name;
    gallery.querySelector('.photo-albums-heading p').textContent = `${album.photos.length} фото. Нажми на снимок, чтобы посмотреть его крупнее.`;
    gallery.querySelectorAll('[data-select-album]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.selectAlbum)===index)));
    if (previewObserver) gallery.querySelectorAll('img[data-photo-src]').forEach(image => previewObserver.unobserve(image));
    gallery.querySelector('.photo-masonry').innerHTML = album.photos.map(([file,description],photo)=>`<button type="button" data-photo="${photo}" aria-label="Посмотреть: ${description}">${previewImage(file,description,'(max-width:800px) 45vw, (max-width:1100px) 30vw, 22vw')}</button>`).join('');
    observePreviews(gallery);
    if(scroll)gallery.scrollIntoView({block:'start',behavior:'instant'});
  }
  hero.querySelectorAll('[data-preview-album]').forEach(button=>{
    button.addEventListener('click',()=>openAlbum(Number(button.dataset.previewAlbum)));
  });
  gallery.querySelector('.photo-overview-return').addEventListener('click',()=>{
    openAlbum(0, false);
    hero.scrollIntoView({block:'start',behavior:'instant'});
    hero.querySelector('[data-preview-album]').focus({preventScroll:true});
  });
  gallery.querySelector('.photo-album-tabs').addEventListener('click',event=>{
    const button=event.target.closest('[data-select-album]');
    if(button)openAlbum(Number(button.dataset.selectAlbum));
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'photography-lightbox';
  dialog.setAttribute('aria-label', 'Просмотр фотографий #Картавый');
  dialog.innerHTML = '<h3 class="photo-album-title" id="photo-album-title"></h3><button type="button" class="photo-close" aria-label="Закрыть фото">✕</button><img alt="" draggable="false"><div class="photo-controls"><button type="button" class="photo-prev" aria-label="Предыдущее фото">←</button><span aria-live="polite"></span><button type="button" class="photo-next" aria-label="Следующее фото">→</button></div>';
  dialog.setAttribute('aria-labelledby', 'photo-album-title');
  document.body.append(dialog);
  let photoIndex = 0;
  let albumIndex = 0;
  function renderPhoto() {
    const album = albums[albumIndex];
    const [file, description] = album.photos[photoIndex];
    dialog.querySelector('.photo-album-title').textContent = album.name;
    const image = dialog.querySelector('img');
    image.fetchPriority = 'high';
    const widths = displayWidths[file];
    const [previewWidth, previewHeight] = previewDimensions[file];
    image.sizes = `${Math.ceil(Math.min(1068, innerWidth * .94 - 32, innerHeight * .72 * previewWidth / previewHeight))}px`;
    const thumbnail = gallery.querySelector(`[data-photo="${photoIndex}"] img`)?.currentSrc;
    image.style.backgroundImage = `url("${thumbnail && !thumbnail.startsWith('data:') ? thumbnail : `assets/photography/${file}-preview-320.webp`}")`;
    image.srcset = `assets/photography/${file}-display-1280.webp ${widths[0]}w, assets/photography/${file}-display-1920.webp ${widths[1]}w`;
    image.src = `assets/photography/${file}-display-1280.webp`;
    dialog.querySelector('img').alt = description;
    dialog.querySelector('.photo-controls span').textContent = `${photoIndex + 1} / ${album.photos.length}`;
    dialog.querySelector('.photo-prev').disabled = album.photos.length < 2;
    dialog.querySelector('.photo-next').disabled = album.photos.length < 2;
  }
  let prefetchedImage;
  dialog.querySelector('img').addEventListener('load', () => {
    if (!dialog.open || navigator.connection?.saveData || /(^|-)2g/.test(navigator.connection?.effectiveType || '')) return;
    const album = albums[albumIndex];
    if (album.photos.length < 2) return;
    const [nextFile] = album.photos[(photoIndex + 1) % album.photos.length];
    const widths = displayWidths[nextFile];
    prefetchedImage = new Image();
    const [nextWidth, nextHeight] = previewDimensions[nextFile];
    prefetchedImage.sizes = `${Math.ceil(Math.min(1068, innerWidth * .94 - 32, innerHeight * .72 * nextWidth / nextHeight))}px`;
    prefetchedImage.srcset = `assets/photography/${nextFile}-display-1280.webp ${widths[0]}w, assets/photography/${nextFile}-display-1920.webp ${widths[1]}w`;
    prefetchedImage.src = `assets/photography/${nextFile}-display-1280.webp`;
  });
  function stepPhoto(direction) {
    const count = albums[albumIndex].photos.length;
    photoIndex = (photoIndex + direction + count) % count;
    renderPhoto();
  }
  gallery.addEventListener('click', event => {
    const button = event.target.closest('[data-photo]');
    if (!button) return;
    photoIndex = Number(button.dataset.photo);
    renderPhoto();
    dialog.showModal();
  });
  dialog.querySelector('.photo-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.photo-prev').addEventListener('click', () => stepPhoto(-1));
  dialog.querySelector('.photo-next').addEventListener('click', () => stepPhoto(1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  let swipeStart = null;
  dialog.querySelector('img').addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    swipeStart = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  });
  dialog.querySelector('img').addEventListener('pointerup', event => {
    if (!swipeStart) return;
    const horizontal = event.clientX - swipeStart.x;
    const vertical = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(horizontal) > 40 && Math.abs(horizontal) > Math.abs(vertical)) stepPhoto(horizontal < 0 ? 1 : -1);
  });
  dialog.querySelector('img').addEventListener('pointercancel', () => { swipeStart = null; });
  document.addEventListener('keydown', event => {
    if (!dialog.open || !['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.key === 'Escape') dialog.close();
    else stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }, true);
  function openPhotography() {
    choose('photography');
    window.scrollTo({ top: 0, behavior: 'instant' });
    const heading=section.querySelector('#photo-about h3');
    heading.tabIndex=-1;
    heading.focus({ preventScroll: true });
  }
  window.addEventListener('world-preview',event=>{
    if(event.detail!=='photography')return;
    openAlbum(0, false);
    requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
  });
  const camera = document.createElement('button');
  camera.type = 'button';
  camera.className = 'studio-camera';
  camera.setAttribute('aria-label', 'Открыть фотографии #Картавый');
  camera.innerHTML = '<span>Смотреть фото <b aria-hidden="true">↗</b></span>';
  const stage = document.querySelector('.studio-center');
  const glow = document.createElement('span');
  glow.className = 'studio-camera-glow';
  glow.setAttribute('aria-hidden', 'true');
  stage.prepend(glow);
  stage.append(camera);
  camera.addEventListener('click', openPhotography);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.dataset.world === 'photography') {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        camera.focus({ preventScroll: true });
      });
    }
  }, true);
})();

;
/* personal-portfolio-concept/reform-layout.js */
(() => {
  const section = document.createElement('section');
  section.className = 'reform-site';
  section.setAttribute('aria-label', 'Reform - портфолио Марии Матвеевой');
  const frame = document.createElement('iframe');
  function loadReform() {
    if (!frame.getAttribute('src')) frame.src = 'reform-space/index.html?v=bilingual-95&lang=' + (document.documentElement.lang || 'ru');
  }
  frame.setAttribute('scrolling', 'no');
  frame.title = 'Reform: обо мне, проекты и контакты';
  section.append(frame);
  document.querySelector('.portfolio-content').prepend(section);
  function cleanOuterLabels(){
    document.querySelector('.world-reset').textContent='К папкам';
    for(const area of document.querySelectorAll('body>header,.choice-digital')){
      const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);let node;
      while(node=walker.nextNode())node.nodeValue=node.nodeValue.replace(/[↗↘↙↖↑↓←→↔]/g,'').trimEnd();
    }
  }
  cleanOuterLabels();
  window.addEventListener('world-preview',cleanOuterLabels);

  function syncViewport() {
    const bounds = frame.getBoundingClientRect();
    frame.contentWindow?.postMessage({type:'reform-viewport',top:Math.max(0,document.querySelector('body>header').getBoundingClientRect().height-bounds.top),height:Math.max(200,innerHeight-Math.max(document.querySelector('body>header').getBoundingClientRect().height,bounds.top))},location.origin);
  }
  window.addEventListener('scroll',syncViewport,{passive:true});
  window.addEventListener('resize',syncViewport);
  frame.addEventListener('load',syncViewport);
  window.addEventListener('message',event => {
    if(event.source!==frame.contentWindow || event.origin!==location.origin) return;
    if(event.data?.type==='reform-height' && Number.isFinite(event.data.height)) {
      frame.style.height=Math.ceil(Math.max(600,Math.min(100000,event.data.height)))+'px';
      syncViewport();
    }
    if(event.data?.type==='reform-scroll' && Number.isFinite(event.data.top)) {
      window.scrollTo({top:scrollY+frame.getBoundingClientRect().top+event.data.top-document.querySelector('body>header').getBoundingClientRect().height-12,behavior:'instant'});
      syncViewport();
    }
  });

  function open(sectionName = 'home') {
    loadReform();
    section.scrollIntoView({block:'start', behavior:'instant'});
    const navigate = () => frame.contentWindow.postMessage({type:'reform-navigate', section:sectionName}, location.origin);
    if (frame.contentDocument?.readyState === 'complete' && frame.contentDocument.URL.includes('reform-space/')) navigate();
    else frame.addEventListener('load', navigate, {once:true});
  }
  window.addEventListener('world-preview', event => {
    if (event.detail === 'digital') loadReform();
    if (event.detail === document.body.dataset.world) requestAnimationFrame(() => window.scrollTo({top:0,behavior:'instant'}));
  });
  document.querySelectorAll('header nav a').forEach(link => {
    link.addEventListener('click', event => {
      if(link.hasAttribute('data-header-contact')){
        event.preventDefault();event.stopImmediatePropagation();
        location.href=link.href;
        return;
      }
      if(link.dataset.headerWorld || link.hasAttribute('data-header-contact')){
        event.preventDefault();event.stopImmediatePropagation();
        if(link.dataset.headerWorld){
          const world=link.dataset.headerWorld;choose(world);
          requestAnimationFrame(()=>{
            window.scrollTo({top:0,behavior:'instant'});
          });
        }else{
          const world=document.body.dataset.world;
          if(world==='digital')open('contact');
          else if(world==='photography')document.querySelector('#photo-contacts')?.scrollIntoView({block:'start',behavior:'instant'});
          else{if(world==='neutral')choose('art');requestAnimationFrame(()=>document.querySelector('#contacts')?.scrollIntoView({block:'start',behavior:'instant'}));}
        }
        return;
      }
      if (document.body.dataset.world !== 'digital' && link.hash !== '#reform') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (document.body.dataset.world !== 'digital') choose('digital');
      const destination = {'#about':'home', '#projects':'projects', '#reform':'space', '#contacts':'contact'}[link.hash];
      requestAnimationFrame(() => open(destination || 'home'));
    }, true);
  });
  history.scrollRestoration = 'manual';
  window.scrollTo({top:0,behavior:'instant'});
})();

;
/* personal-portfolio-concept/portfolio-i18n.js */
(() => {
  const dictionary = {"МАТВЕЕВА МАРИЯ": "MARIA MATVEEVA", "МАРИЯ МАТВЕЕВА": "MARIA MATVEEVA", "МАРИЯ МАТВЕЕВА / MULTIDISCIPLINARY DESIGNER": "MARIA MATVEEVA / MULTIDISCIPLINARY DESIGNER", "Мария Матвеева": "Maria Matveeva", "Матвеева Мария.": "Maria Matveeva.", "Мария": "Maria", "Матвеева": "Matveeva", "Мультидисциплинарный дизайнер": "Multidisciplinary designer", "Графический дизайнер": "Graphic designer", "Графический дизайн.": "Graphic design.", "#Картавый Фотограф": "#Kartavy Photographer", "#КАРТАВЫЙ ФОТОГРАФ": "#KARTAVY PHOTOGRAPHER", "#КАРТАВЫЙ / ФОТОГРАФИЯ": "#KARTAVY / PHOTOGRAPHY", "#Картавый / Фотография": "#Kartavy / Photography", "#Картавый": "#Kartavy", "Дизайн": "Design", "Приложения": "Apps", "Фотографии": "Photography", "Контакты": "Contact", "Связаться со мной": "Get in touch", "Разделы портфолио": "Portfolio sections", "Разделы Reform": "Reform sections", "К папкам": "Back to folders", "К папкам ↔": "Back to folders", "Оба мира": "Both worlds", "Выбор мира": "Choose a world", "Выбрать мир ↔": "Choose a world", "Выбрать мир": "Choose a world", "Выбери направление": "Choose a direction", "Выбор мира: влево SoulArt, вправо Reform, по центру начальный экран": "Choose a world: SoulArt on the left, Reform on the right, home in the centre", "Выбрано направление:": "Selected section:", "Два мира, один автор": "Two worlds, one creator", "Два мира. Один автор.": "Two worlds. One creator.", "Передвинь ползунок в сторону своего мира.": "Move the slider to choose a world.", "Начальный экран - выбери сторону": "Home - choose a side", "SoulArt - визуальные истории": "SoulArt - visual stories", "Reform - цифровые проекты": "Reform - digital projects", "Иллюстрация. Айдентика.": "Illustration. Brand identity.", "Дизайн для брендов и проектов.": "Design for brands and projects.", "Айдентика. Постеры. Обложки.": "Brand identity. Posters. Covers.", "Графический дизайн и иллюстрация.": "Graphic design and illustration.", "В мир творчества ↙": "Explore SoulArt", "В мир творчества": "Explore SoulArt", "Дизайн | Код | Удобство.": "Design | Code | Usability.", "Идея, которая поможет.": "Ideas that make a difference.", "В рабочее пространство ↘": "Explore Reform", "В рабочее пространство": "Explore Reform", "Превращаю идеи в визуальные истории.": "I turn ideas into visual stories.", "И даю им жизнь.": "And bring them to life.", "Reform - один из моих проектов.": "Reform is one of my projects.", "Пространство для собственных цифровых идей.": "A space for my digital ideas.", "Включи SoulArt или Reform, чтобы начать.": "Open SoulArt or Reform to get started.", "Открой папку SoulArt, Reform или же нажми на камеру, чтобы посмотреть работы.": "Open SoulArt or Reform, or tap the camera to explore my work.", "Наведи на папку.": "Hover over a folder.", "На телефоне - нажми.": "On a phone, tap it.", "Ползунок влево - SoulArt.": "Move left for SoulArt.", "Вправо - Reform.": "Move right for Reform.", "Наведи - почувствуй.": "Hover to explore.", "Нажми - выбери.": "Tap to choose.", "ГРАФИКА · АЙДЕНТИКА": "GRAPHICS · BRAND IDENTITY", "ЦИФРОВЫЕ ПРОЕКТЫ": "DIGITAL PROJECTS", "ИДЕИ · ПРОЕКТЫ": "IDEAS · PROJECTS", "Папки проектов SoulArt и Reform": "SoulArt and Reform project folders", "Папки проектов": "Project folders", "Открыть папку": "Open folder", "Открыть фотографии #Картавый": "Open #Kartavy photography", "Розовый заяц SoulArt": "Pink SoulArt rabbit", "Синий заяц RE: FORM на чёрной платформе": "Blue RE: FORM rabbit on a black platform", "Наведи на деталь или нажми ✦": "Hover over a detail or tap", "Наведи на деталь или нажми": "Hover over a detail or tap", "Приветствие Марии - нажми на шапку": "Maria's greeting - tap the hat", "Приветствие Марии": "Maria's greeting", "Закрыть приветствие": "Close greeting", "МАРИЯ / ПРИВЕТ! ✳": "MARIA / HELLO!", "МАРИЯ / ПРИВЕТ!": "MARIA / HELLO!", "Привет! Рада, что ты заглянул.": "Hi! Glad you stopped by.", "Здесь можно узнать меня как дизайнера и человека, который превращает идеи в реальные проекты.": "Get to know me as a designer and someone who turns ideas into real projects.", "Выбери SoulArt или Reform - и давай знакомиться.": "Choose SoulArt or Reform to explore my work.", "Моё творческое пространство: монитор с зайцем, графический планшет, скетчбук и музыкальные инструменты": "My creative workspace: a monitor with a rabbit, a drawing tablet, a sketchbook and musical instruments", "Творческий стол Марии: монитор с зайцем, синяя шапка, наушники, гитара, скетчбук, графический планшет, геймпады и фотоаппарат Canon EOS": "Maria's creative desk: a monitor with a rabbit, a blue hat, headphones, a guitar, a sketchbook, a drawing tablet, game controllers and a Canon EOS camera", "01 / ОБО МНЕ - ПЕРЕД ТЕМ, КАК СМОТРЕТЬ РАБОТЫ": "01 / ABOUT ME", "ОБО МНЕ": "ABOUT ME", "Обо мне": "About me", "Иллюстрированный портрет Марии из резюме": "Illustrated portrait of Maria", "Стиль уже со мной.": "My style is taking shape.", "Опыт приходит.": "Experience keeps growing.", "С 2022 года занимаюсь графическим дизайном. За это время освоила композицию, типографику, цветовую гармонию и работу со стилем. Понимаю, как визуал должен решать задачу, и всегда ищу в каждом элементе смысл.": "I have been working in graphic design since 2022. I have developed skills in composition, typography, colour harmony and visual style. I focus on how design solves a problem and look for purpose in every detail.", "Работала над учебными и личными проектами: айдентика, постеры, обложки, контент для соцсетей. Постоянно слежу за трендами, развиваю навыки. Открыта к реальным проектам, чтобы расти как специалист и создавать качественный продукт.": "My academic and personal projects include brand identity, posters, covers and social media content. I keep learning and following design trends. I am open to new projects where I can grow and create thoughtful work.", "Резюме целиком ↗": "View full CV", "Резюме целиком": "View full CV", "Обсудить проект ↗": "Discuss a project", "Обсудить проект": "Discuss a project", "Образование": "Education", "Опыт": "Experience", "Навыки": "Skills", "В работе": "How I work", "Инструменты": "Tools", "Языки": "Languages", "2025-2026 / КОЛЛЕДЖ": "2025-2026 / COLLEGE", "С 2026 / КОЛЛЕДЖ": "SINCE 2026 / COLLEGE", "Графический дизайн": "Graphic design", "Композиция, типографика, цвет, айдентика, digital-дизайн. Практика и современные подходы.": "Composition, typography, colour, brand identity and digital design. Practical work and current approaches.", "Собственные проекты": "Personal projects", "Разработка айдентики и логотипов": "Brand identity and logo design", "Дизайн постеров и баннеров": "Poster and banner design", "Дизайн карточек товаров для сайта.": "Product card design for websites.", "Съёмка мероприятий и портретов.": "Event and portrait photography.", "Композиция и иерархия": "Composition and hierarchy", "Типографика": "Typography", "Цветокоррекция и гармония": "Colour correction and harmony", "Работа с референсами и мудбордами": "Working with references and mood boards", "Креативное мышление": "Creative thinking", "Внимание к деталям": "Attention to detail", "Работа с критикой и гибкость": "Openness to feedback and flexibility", "Тайм-менеджмент и ответственность": "Time management and responsibility", "Быстрая обучаемость": "Quick learning", "Шкалы владения русским и английским языками": "Russian and English proficiency levels", "НАШИ МЕЧТЫ РЕАЛЬНЫ. ДЕЛАТЬ. ПРОБОВАТЬ. ОБРАБАТЫВАТЬ.": "OUR DREAMS ARE REAL. CREATE. TRY. REFINE.", "02 / ИЗБРАННЫЕ ПРОЕКТЫ": "02 / SELECTED PROJECTS", "Мои": "My", "работы.": "work.", "ВЁРСТКА ЖУРНАЛА / BEHANCE": "MAGAZINE LAYOUT / BEHANCE", "ПРИЛОЖЕНИЕ / UI/UX / BEHANCE": "APP / UI/UX / BEHANCE", "РЕБРЕНДИНГ / АЙДЕНТИКА / BEHANCE": "REBRANDING / BRAND IDENTITY / BEHANCE", "БРЕНДБУК / АЙДЕНТИКА / BEHANCE": "BRAND BOOK / BRAND IDENTITY / BEHANCE", "САЙТ / UI/UX / BEHANCE": "WEBSITE / UI/UX / BEHANCE", "ПОСТЕР / ГРАФИЧЕСКИЙ ДИЗАЙН / BEHANCE": "POSTER / GRAPHIC DESIGN / BEHANCE", "ВЁРСТКА ЖУРНАЛА": "MAGAZINE LAYOUT", "РЕБРЕНДИНГ / АЙДЕНТИКА": "REBRANDING / BRAND IDENTITY", "БРЕНДБУК / АЙДЕНТИКА": "BRAND BOOK / BRAND IDENTITY", "ПОСТЕР / ГРАФИЧЕСКИЙ ДИЗАЙН": "POSTER / GRAPHIC DESIGN", "Открыть Journal на Behance": "Open Journal on Behance", "Открыть RE:FORM LIFE на Behance": "Open RE:FORM LIFE on Behance", "Открыть XFit на Behance": "Open XFit on Behance", "Открыть Брендбук GxSoul/KRTY на Behance": "Open GxSoul/KRTY Brand Book on Behance", "Открыть Сайт-портфолио на Behance": "Open Portfolio Website on Behance", "Открыть Постер Flower на Behance": "Open Flower Poster on Behance", "Journal - вёрстка журнала": "Journal - magazine layout", "RE:FORM LIFE - приложение / ui/ux": "RE:FORM LIFE - app / UI/UX", "XFit - ребрендинг / айдентика": "XFit - rebranding / brand identity", "Брендбук GxSoul/KRTY": "GxSoul/KRTY Brand Book", "Сайт-портфолио": "Portfolio Website", "Постер Flower": "Flower Poster", "Дизайн и полная вёрстка журнала.": "Magazine design and full layout.", "Демо проекта для планирования жизни и повседневных задач.": "A demo project for life planning and everyday tasks.", "Ребрендинг XFit: логотип и визуальный стиль.": "XFit rebranding: logo and visual identity.", "Логотип, фирменный стиль и оформление брендбука.": "Logo, visual identity and brand book design.", "Дизайн сайта для презентации своих работ.": "Website design to showcase my work.", "Постер с типографикой и коллажем.": "A poster combining typography and collage.", "Предыдущая работа": "Previous work", "Следующая работа": "Next work", "03 / ЧТО Я СОЗДАЮ": "03 / WHAT I CREATE", "Айдентику": "Brand identity", "Постеры и обложки": "Posters and covers", "Вёрстку журналов и книг": "Magazine and book layouts", "Digital-дизайн": "Digital design", "Фотографию": "Photography", "Логотипы, стиль и визуальные системы": "Logos, visual identity and design systems", "Создание постеров и обложек для книг и журналов": "Posters and covers for books and magazines", "Типографика, оформление страниц и подготовка к печати": "Typography, page layout and print preparation", "Создание сайтов, UI/UX-дизайн, карточки товаров и контент для соцсетей": "Websites, UI/UX design, product cards and social media content", "Стрит-фотография, люди и события.": "Street photography, people and events.", "04 / ОДИН ИЗ МОИХ ПРОЕКТОВ": "04 / ONE OF MY PROJECTS", "Воплощаю свои дизайны в жизнь,": "I bring my designs to life,", "чтобы они приносили не только красоту,": "combining visual appeal", "но и пользу людям.": "with practical value.", "Посмотрите подробнее о моём проекте Reform.": "Explore my Reform project in more detail.", "05 / НОВЫЕ ИДЕИ НАЧИНАЮТСЯ С РАЗГОВОРА": "05 / NEW IDEAS START WITH A CONVERSATION", "НУ ЧТО,": "SHALL WE", "СОЗДАДИМ": "CREATE", "ЧТО-НИБУДЬ": "SOMETHING", "Давай начнём с одного сообщения.": "Let's start with a message.", "Проект, вопрос или просто «привет».": "A project, a question or just a hello.", "Почта ↗": "Email", "Почта": "Email", "НЕ ПО ШАБЛОНУ. ПО-НАСТОЯЩЕМУ.": "ORIGINAL DESIGN. REAL WORK.", "НАВЕРХ ↑": "BACK TO TOP", "НАВЕРХ": "BACK TO TOP", "© 2026 Мария Матвеева": "© 2026 Maria Matveeva", "КОНТАКТЫ": "CONTACT", "Напишите мне.": "Get in touch.", "Обсудим проект, съёмку или ваш вопрос.": "Let's discuss a project, a photoshoot or your question.", "На главную": "Home", "Контакты, портфолио и профили": "Contact details, portfolio and profiles", "Открыть чат": "Open chat", "Портфолио и профили": "Portfolio and profiles", "Мои проекты и код": "My projects and code", "Портфолио и работы": "Portfolio and work", "Мои подборки и изображения": "My collections and images", "Сообщение на сайте": "Send a message", "Оставьте свою почту, чтобы я могла ответить.": "Leave your email address so I can reply.", "Имя": "Name", "Ваша почта": "Your email", "Сообщение": "Message", "Отправить сообщение": "Send message", "Отправляю...": "Sending...", "Отправка сообщения...": "Sending your message...", "Сообщение отправлено. Спасибо!": "Message sent. Thank you!", "Приём сообщений ещё не активирован. Пока напишите мне через почту, Telegram или WhatsApp.": "The message form is not active yet. Please contact me by email, Telegram or WhatsApp.", "Сервис отправки не ответил вовремя. Статус отправки неизвестен. Вы можете написать через почту, Telegram или WhatsApp.": "The service took too long to respond. Delivery status is unknown. You can contact me by email, Telegram or WhatsApp.", "Не удалось подтвердить отправку. Вы можете написать через почту, Telegram или WhatsApp.": "Sending could not be confirmed. You can contact me by email, Telegram or WhatsApp.", "Для формы включите JavaScript или напишите через почту, Telegram или WhatsApp.": "Enable JavaScript to use the form, or contact me by email, Telegram or WhatsApp.", "Страницы сайта": "Website pages", "Мария Матвеева - эксперимент с папками": "Maria Matveeva - Portfolio", "Портреты и съёмка мероприятий.": "Portrait and event photography.", "Мария Матвеева - фотограф.": "Maria Matveeva - photographer.", "Навигация фотопортфолио": "Photography navigation", "Работы": "Work", "- фотограф.": "- photographer.", "Снимаю улицы, людей и жизнь своего колледжа. Замечаю моменты, которые легко пропустить.": "I photograph streets, people and college life, capturing moments that are easy to miss.", "Посмотреть работы ↓": "View my work", "Посмотреть работы": "View my work", "Категории фотографий": "Photography categories", "Стрит-фотография": "Street photography", "Жизнь колледжа": "College life", "Подборки фотографий.": "Photo collections.", "Мероприятия, репортажи и студенческие будни.": "Events, reportage and everyday student life.", "Фотографии этой категории появятся здесь позже.": "Photos in this category will be added later.", "Я фотограф, снимаю два года. Больше всего люблю стрит-фотографию - гуляю и ловлю живые моменты.": "I have been photographing for two years. Street photography is my favourite: walking around and capturing life as it happens.", "Ещё работаю в колледже фотографом: снимаю людей, портреты, мероприятия, всякие студенческие события. Так что умею и поймать случайный кадр, и нормально поработать с человеком, и не растеряться, когда вокруг шумно и всё быстро.": "I also work as a college photographer, covering portraits, events and student activities. I am comfortable capturing spontaneous moments, working with people and keeping up with busy events.", "ДАВАЙ ОБЩАТЬСЯ": "LET'S TALK", "Есть идея для съёмки?": "Have a photoshoot in mind?", "Хотите предложить съёмку или обсудить мои фотографии? Напишите мне.": "Want to arrange a shoot or discuss my photography? Get in touch.", "Написать в Telegram": "Message me on Telegram", "Дома и архитектура": "Buildings and architecture", "Природа и прогулки": "Nature and walks", "Транспорт": "Transport", "Люди": "People", "Необычные обработки": "Creative edits", "Высотное здание под облаками": "A high-rise beneath the clouds", "Солнечный сад": "A sunlit garden", "Геометрия городских фасадов": "Geometry of urban facades", "Здание на фоне голубого неба": "A building against a blue sky", "Бетонный фасад и лестницы": "A concrete facade and stairs", "Облака над деревьями": "Clouds above the trees", "Человек с рюкзаком на прогулке": "A person walking with a backpack", "Porsche в тени деревьев": "A Porsche in the shade", "Белые цветы крупным планом": "White flowers close up", "Розовые и белые цветы": "Pink and white flowers", "Высотный жилой дом в солнечном свете": "A sunlit residential high-rise", "Дом с жёлтыми деталями фасада": "A building with yellow facade details", "Жилой дом за деревьями": "A residential building behind trees", "Дом среди осенней листвы": "A building among autumn leaves", "Городской дом и пешеходный переход": "An urban building and a pedestrian crossing", "Лесная аллея с фонарями": "A woodland path with lamps", "Прогулка по лесной аллее": "A walk along a woodland path", "Электричка у осеннего леса": "A train beside an autumn forest", "Дорожка среди высоких деревьев": "A path among tall trees", "Современные жилые корпуса": "Modern residential buildings", "Проезжающий поезд - зернистая обработка": "A passing train - grainy edit", "Проезжающий поезд - обработка 2.0": "A passing train - edit 2.0", "Подборки": "Collections", "Все подборки": "All collections", "Смотреть подборку ↗": "View collection", "Смотреть подборку": "View collection", "Нажми на снимок, чтобы открыть похожие фотографии.": "Tap a photo to explore similar images.", "Нажми на снимок, чтобы посмотреть его крупнее.": "Tap a photo to enlarge it.", "фото.": "photos.", "Просмотр фотографий #Картавый": "#Kartavy photo viewer", "Предыдущее фото": "Previous photo", "Следующее фото": "Next photo", "Закрыть фото": "Close photo", "Смотреть фото": "View photos", "Посмотреть:": "View:", "Открыть подборку:": "Open collection:", "Посмотрите": "Explore", "Reform - портфолио Марии Матвеевой": "Reform - Maria Matveeva's portfolio", "Reform: обо мне, проекты и контакты": "Reform: about, projects and contact", "RE:FORM - проекты Марии Матвеевой": "RE:FORM - Maria Matveeva's projects", "Reform - начало": "Reform - home", "ПРОЕКТЫ МАРИИ МАТВЕЕВОЙ": "PROJECTS BY MARIA MATVEEVA", "Обзор": "Overview", "О Reform": "About Reform", "Проекты": "Projects", "Процесс": "Process", "Здесь собраны мои приложения и макеты интерфейсов.": "My apps and interface designs in one place.", "REFORM / МОИ ПРОЕКТЫ": "REFORM / MY PROJECTS", "МОЙ ПРОЕКТ": "MY PROJECT", "Дизайн и приложения": "Design and apps", "Мои цифровые проекты.": "My digital projects.", "О работе": "My approach", "Разрабатываю интерфейсы.": "I design interfaces.", "Разработка": "Development", "Использую ИИ для работы с кодом.": "I use AI to help with code.", "Проверка": "Testing", "Исправляю ошибки и улучшаю удобство.": "I fix issues and improve usability.", "Больше о проектах": "More about the projects", "На GitHub": "On GitHub", "Все контакты": "All contact details", "Напишите мне удобным способом или оставьте сообщение на сайте.": "Contact me however you prefer, or leave a message on the website.", "Быстрые разделы": "Quick navigation", "Закрыть проект": "Close project", "Приложение для планирования с ассистентом EVE.": "A planning app with the EVE assistant.", "Существующий макет интерфейса проекта.": "The project's current interface design.", "Месячный планер Reform Life крупным планом": "Reform Life monthly planner close up", "Виджеты для рабочего стола": "Desktop widgets", "Личные виджеты": "Personal widgets", "Виджеты и заметки на рабочем столе.": "Widgets and notes on your desktop.", "Время и фокус": "Time and focus", "Таймер и статистика рабочего времени.": "Timer and work time statistics.", "Рабочие дни": "Workdays", "Учёт активности, рабочих дней и цели месяца.": "Activity, workdays and monthly goals.", "Рассмотреть ↗": "View design", "Рассмотреть": "View", "О проекте": "About the project", "О": "About", "МАКЕТ": "DESIGN", "Нажми, чтобы рассмотреть макет": "Tap to view the design of", "крупнее.": "in detail.", "Дизайн интерфейса. Прототип для Windows в разработке.": "Interface design. A Windows prototype is in development.", "ДЛЯ ЖИЗНИ": "LIFE PLANNING", "РАБОЧИЙ РИТМ": "WORK ROUTINE", "01 / ДЛЯ ЖИЗНИ": "01 / LIFE PLANNING", "02 / РАБОЧИЙ РИТМ": "02 / WORK ROUTINE", "Мои проекты": "My projects", "ДЕМО-ВЕРСИЯ · ДИЗАЙН ИНТЕРФЕЙСА": "DEMO · INTERFACE DESIGN", "WINDOWS · ПРОТОТИП В РАЗРАБОТКЕ": "WINDOWS · PROTOTYPE IN DEVELOPMENT", "Планирование задач и личных дел: месячный планер и интерфейс приложения.": "Task and personal planning: a monthly planner and app interface.", "Рабочее пространство с виджетами, заметками, активностью и рабочими днями.": "A workspace with widgets, notes, activity tracking and workdays.", "Задачи, привычки и месячный планер с ассистентом EVE.": "Tasks, habits and a monthly planner with the EVE assistant.", "RE:FORM LIFE - проект приложения для задач, привычек и месячного планирования с ассистентом EVE.": "RE:FORM LIFE is an app project for tasks, habits and monthly planning with the EVE assistant.", "Проект приложения для Windows: виджеты, заметки, таймер и учёт рабочих дней. Здесь показан дизайн интерфейса. Прототип находится в разработке.": "A Windows app project with widgets, notes, a timer and workday tracking. This is the interface design; the prototype is in development.", "Больше проектов на GitHub ↗": "More projects on GitHub", "Больше проектов на GitHub": "More projects on GitHub", "Открыть проект ↗": "Open project", "Открыть проект": "Open project", "Работа на Behance ↗": "View on Behance", "Работа на Behance": "View on Behance", "Проект на GitHub ↗": "View on GitHub", "Проект на GitHub": "View on GitHub", "Следующая идея": "Next idea", "Здесь есть место для нового": "Room for something new", "А что, если попробовать? Добавим ещё одну идею.": "What if we tried something new? One more idea to explore.", "О RE:FORM LIFE": "About RE:FORM LIFE", "Планирование жизни в одном пространстве - с задачами, привычками и ассистентом EVE.": "Life planning in one place, with tasks, habits and the EVE assistant.", "Задачи и личные дела": "Tasks and personal plans", "Задачи и события на месяц.": "Monthly tasks and events.", "Планы · привычки · EVE": "Plans · habits · EVE", "Ассистент EVE": "EVE assistant", "ИИ-ассистент, предусмотренный в проекте.": "An AI assistant planned for the project.", "Интерфейс планирования": "Planning interface", "Месячный планер": "Monthly planner", "RE:FORM LIFE / МЕСЯЧНЫЙ ПЛАНЕР": "RE:FORM LIFE / MONTHLY PLANNER", "Полный экран месячного планера Reform Life": "Full Reform Life monthly planner screen", "Макет месячного планера RE:FORM LIFE": "RE:FORM LIFE monthly planner design", "Ниже - макеты проекта. Нажми на экран, чтобы рассмотреть его крупнее.": "Explore the project designs below. Tap a screen to enlarge it.", "Мои проекты.": "My projects.", "От дизайна к приложению": "From design to app", "Я разрабатываю дизайн и использую ИИ для написания кода и поиска ошибок.": "I design the interfaces and use AI to help write code and find bugs.", "Выбираю задачу.": "I choose a problem.", "Продумываю интерфейс и делаю дизайн.": "I plan the interface and create the design.", "Описываю ИИ задачу, проверяю предложенный код и тестирую результат.": "I describe the task to AI, review the proposed code and test the result.", "Проверяю результат.": "I check the result.", "Выбираю повседневную задачу и ищу способ решать её удобнее.": "I choose an everyday problem and look for a better way to solve it.", "Собираю референсы, строю каркас интерфейса и разрабатываю дизайн.": "I gather references, build wireframes and develop the design.", "Подробно описываю задачу ИИ и с его помощью создаю работающее приложение.": "I describe the task in detail and use AI to help build a working app.", "Проверяю приложение, исправляю ошибки и делаю его удобнее для людей.": "I test the app, fix issues and make it easier to use.", "Как я работаю": "How I work", "Этапы создания": "Creation process", "Идея": "Idea", "Задача и дизайн": "Problem and design", "Код и исправления": "Code and fixes", "Обновление": "Refinement", "Человек + ИИ": "Human + AI", "ИИ помогает с кодом": "AI helps with code", "Требования к интерфейсу": "Interface requirements", "Понятная навигация": "Clear navigation", "Нужные функции легко найти.": "Features are easy to find.", "Удобство": "Usability", "Действия понятны и не требуют лишних шагов.": "Actions are clear and require no unnecessary steps.", "Оформление": "Visual design", "Единый стиль кнопок, экранов и текста.": "Consistent buttons, screens and typography.", "Польза": "Practical value", "Приложение помогает решить конкретную задачу.": "The app helps solve a specific problem.", "Вопросы и ответы": "Questions and answers", "Reform - это команда?": "Is Reform a team?", "Нет. Это мои проекты. Я занимаюсь дизайном и использую ИИ при разработке.": "No. These are my personal projects. I handle the design and use AI to help with development.", "Какие проекты здесь представлены?": "Which projects are featured here?", "RE:FORM LIFE для планирования и Blaze для виджетов рабочего стола.": "RE:FORM LIFE for planning, and Blaze for desktop widgets.", "Какую роль играет ИИ?": "What role does AI play?", "ИИ помогает писать код и искать ошибки. Дизайн и проверку результата я делаю сама.": "AI helps write code and find bugs. I handle the design and review the results myself.", "Где можно узнать больше или задать вопрос?": "Where can I learn more or ask a question?", "Другие проекты можно посмотреть на": "Find more projects on", ". Написать мне можно в": ". You can message me on", "Назад": "Back", "Далее": "Next", "Закрыть": "Close", "Предыдущий экран": "Previous screen", "Следующий экран": "Next screen", "ДИЗАЙН ИНТЕРФЕЙСА": "INTERFACE DESIGN", "АВТОРСКИЙ ПРОЕКТ / ДИЗАЙН ИНТЕРФЕЙСА": "PERSONAL PROJECT / INTERFACE DESIGN", "RE: FORM LIFE / Планер": "RE: FORM LIFE / Planner", "BLAZE / Виджеты": "BLAZE / Widgets", "BLAZE / Активность": "BLAZE / Activity", "Создание карточек и визуальных материалов.": "Cards and visual materials.", "Планы и привычки": "Plans and habits", "Виджеты · заметки · фокус": "Widgets · notes · focus", "Логотип RE:FORM LIFE и синий кролик": "RE:FORM LIFE logo and blue rabbit", "Макет интерфейса": "Interface design", "Обложка и макет": "Cover and design", "Виджеты и заметки": "Widgets and notes", "Авторский дизайн-концепт Blaze, не снимок текущей сборки": "Blaze design concept, not a screenshot of the current build", "Активность и статистика времени": "Activity and time statistics", "Рабочие дни и цель месяца": "Workdays and monthly goals", "Авторский макет рабочего пространства Blaze": "Blaze workspace design", "Открыть папку Blaze": "Open Blaze folder", "Выбрать папку Blaze": "Choose Blaze folder", "Открыть папку RE:FORM LIFE": "Open RE:FORM LIFE folder", "Увеличить экран RE:FORM LIFE": "Enlarge RE:FORM LIFE screen", "Увеличить:": "Enlarge:", "Работа с ИИ": "Working with AI", "ИИ-АССИСТЕНТЫ": "AI ASSISTANTS", "Помогают написать код.": "Help write code.", "Помогают найти и исправить ошибки.": "Help find and fix bugs.", "Выполняют повторяющиеся задачи.": "Handle repetitive tasks.", "Задачи": "Tasks", "Нахожу задачу в повседневной жизни и думаю, как сделать её проще.": "I find an everyday task and think about how to make it easier.", "Продумываю действия пользователя, рисую экраны и проверяю их в работе.": "I plan user actions, design screens and test how they work.", "Проверяю результат и исправляю то, что мешает пользоваться приложением.": "I review the result and fix anything that gets in the way.", "Приложение / Концепт": "App / Concept", "Написать": "Get in touch", "Дизайн интерфейса · 2026": "Interface design · 2026", "Открыть": "Open", "Закрыть макет": "Close design", "Мои работы": "My work", "ОБЗОР": "OVERVIEW", "На связи": "Get in touch", "ПРИЛОЖЕНИЕ / КОНЦЕПТ": "APP / CONCEPT", "САЙТ / КОНЦЕПТ": "WEBSITE / CONCEPT", "МОЯ РАБОТА": "MY WORK", "ВИЗУАЛЬНЫЙ ЭКСПЕРИМЕНТ": "VISUAL EXPERIMENT", "РЕАЛИЗАЦИЯ": "IMPLEMENTATION", "ЗАДАЧА": "PROBLEM", "Идеи в одном ящике.": "Ideas in one drawer.", "Большие проекты начинаются с маленькой идеи.": "Big projects start with a small idea.", "Начинаю с задачи, разрабатываю интерфейс и затем перехожу к коду.": "I start with the problem, design the interface and then move to code.", "Планирование и учёт личных дел.": "Personal planning and tracking.", "Планирование задач и привычек": "Task and habit planning", "Практическая польза": "Practical value", "Как это будет работать": "How it works", "Что внутри": "What's inside", "Что нужно упростить": "What needs to be simpler", "Принципы": "Principles", "Философия": "Philosophy", "Пространство": "Workspace", "Дизайн и разработка": "Design and development", "Код + ИИ": "Code + AI", "Один человек + ИИ. Направление и решения - мои.": "One person + AI. I set the direction and make the decisions.", "Виджеты, заметки, таймер фокуса и учёт активности.": "Widgets, notes, a focus timer and activity tracking.", "Виджеты и настройка заметки": "Widgets and note settings", "Отдельные детали складываются в единый интерфейс. Нажми, чтобы рассмотреть макет.": "Individual details form a unified interface. Tap to explore the design.", "Поэтапная разработка": "Step-by-step development", "Этот экран показывает визуальную часть проекта. Путь от идеи к продукту продолжается через проверку сценариев, работу с кодом и уточнение деталей.": "This screen shows the project's visual design. The path from idea to product continues with testing user flows, coding and refining details.", "Синий кролик Reform с крестиками вместо глаз": "Blue Reform rabbit with crosses for eyes", "Наведи на приложение и выбери, какое открыть.": "Hover over an app and choose one to open.", "← К приложениям": "Back to apps", "К приложениям": "Back to apps", "↩ Вернуться в центр": "Back to the centre", "Вернуться в центр": "Back to the centre", "Портреты и съёмка мероприятий": "Portrait and event photography", "Фотограф": "Photographer", "Показать работы": "View work", "- посмотреть работы": "- view work", "ПРИЛОЖЕНИЕ / UI/UX": "APP / UI/UX", "САЙТ / UI/UX": "WEBSITE / UI/UX", "ДИЗАЙНЕР": "DESIGNER", "Создаю приложения для планирования и повседневных задач.": "I create apps for planning and everyday tasks.", "Проект приложения для задач, привычек и месячного планирования с ассистентом EVE.": "An app project for tasks, habits and monthly planning with the EVE assistant.", "ПОРТФОЛИО": "PORTFOLIO", "Увеличить": "Enlarge", "Дизайн + код. От эскиза до живого интерфейса.": "Design + code. From sketch to working interface.", "Немного экспериментов, много собственного характера.": "A little experimentation, a lot of character.", "Из свободной идеи - в форму, смысл и работающий продукт.": "From an idea to form, purpose and a working product.", "Ошибки - часть процесса. Пробую, исправляю, создаю.": "Mistakes are part of the process. I try, refine and create.", "Немного смелости - и идея обретает свой характер.": "A little courage gives an idea its own character.", "Дизайн с характером. Скучные решения здесь не задерживаются.": "Design with character. No room for bland solutions.", "Привет! Ты на стороне RE: FORM. Здесь идеи оживают.": "Welcome to RE: FORM. This is where ideas take shape.", "Привет! Мария Матвеева.": "Hi! I am Maria Matveeva.", "Открыть подборку": "Open collection", "Контакты | Мария Матвеева": "Contact | Maria Matveeva", "Есть связь! Давай превратим твою идею в проект.": "Let's turn your idea into a project.", "От первой мысли до продукта - один непрерывный процесс.": "From the first idea to the product, one continuous process.", "Kartaamigo | Мария Матвеева - дизайнер и фотограф": "Kartaamigo | Maria Matveeva - Designer and Photographer", "Контакты Kartaamigo | Мария Матвеева": "Contact Kartaamigo | Maria Matveeva", "Оформление каналов": "Channel design", "Превью для YouTube, шапки, аватарки и оформление соцсетей": "YouTube thumbnails, channel banners, avatars and social media graphics"};
  const url = new URL(location.href);
  let saved = 'ru';
  try { saved = localStorage.getItem('portfolio-language') || 'ru'; } catch {}
  const language = url.searchParams.get('lang') === 'en' ? 'en' : url.searchParams.get('lang') === 'ru' ? 'ru' : url.pathname.endsWith('.en.html') ? 'en' : saved;
  try { localStorage.setItem('portfolio-language', language); } catch {}
  document.documentElement.lang = language;
  const fragments = Object.keys(dictionary).filter(key => key.length >= 4).sort((a, b) => b.length - a.length);
  function t(value) {
    if (language !== 'en' || !/[А-Яа-яЁё]/.test(value)) return value;
    const trimmed = value.trim();
    if (Object.hasOwn(dictionary, trimmed)) return value.replace(trimmed, dictionary[trimmed]);
    let result = value;
    for (const key of fragments) if (result.includes(key)) result = result.split(key).join(dictionary[key]);
    result = result.replace(/(^|\s)О (?=[A-Z])/g, '$1About ');
    return result;
  }
  function rememberNavigation(destination) {
    const next = new URL(destination, location.href);
    const section = next.searchParams.get('section');
    if (next.origin === location.origin && section) {
      try { sessionStorage.setItem('portfolio-navigation', JSON.stringify({pathname:next.pathname, section, created:Date.now()})); } catch {}
    }
  }
  window.portfolioI18n = { language, t, rememberNavigation };
  const excluded = 'script,style,textarea,input,[contenteditable],.language-switch';
  function translate(root) {
    if (language !== 'en') return;
    if (root.nodeType === Node.TEXT_NODE) {
      if (root.parentElement && !root.parentElement.closest(excluded)) {
        const next = t(root.nodeValue);
        if (next !== root.nodeValue) root.nodeValue = next;
      }
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(excluded)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while (node = walker.nextNode()) translate(node);
    for (const element of [root, ...root.querySelectorAll('[aria-label],[alt],[title],[placeholder]')]) {
      if (element.closest('script,style,.language-switch')) continue;
      for (const attr of ['aria-label', 'alt', 'title', 'placeholder']) {
        const value = element.getAttribute(attr);
        if (value) {
          const next = t(value);
          if (next !== value) element.setAttribute(attr, next);
        }
      }
    }
  }
  const embedded = window.parent !== window;
  if (!embedded) {
    const header = document.querySelector('body > header');
    if (header) {
      const switcher = document.createElement('nav');
      switcher.className = 'language-switch';
      switcher.setAttribute('aria-label', language === 'en' ? 'Website language' : 'Язык сайта');
      for (const code of ['ru', 'en']) {
        const link = document.createElement('a');
        const destination = new URL(location.href);
        if (destination.pathname.endsWith('.en.html')) destination.pathname = destination.pathname.replace(/\.en\.html$/, '.html');
        destination.searchParams.set('lang', code);
        link.href = destination.href;
        link.lang = code;
        link.hreflang = code;
        link.textContent = code.toUpperCase();
        if (code === language) link.setAttribute('aria-current', 'true');
        link.addEventListener('click', event => { const current = new URL(location.href); if (current.pathname.endsWith('.en.html')) current.pathname = current.pathname.replace(/\.en\.html$/, '.html'); current.searchParams.set('lang', code); link.href = current.href; if (!event.ctrlKey && !event.metaKey && !event.shiftKey) rememberNavigation(current.href); try { localStorage.setItem('portfolio-language', code); } catch {} });
        switcher.append(link);
      }
      header.append(switcher);
    }
  }
  // Preserve language when moving between pages and when opening Reform.
  function localDestination(value) {
    if (!value || value.startsWith('#')) return value;
    const destination = new URL(value, document.baseURI);
    if (destination.origin !== location.origin || !destination.pathname.endsWith('.html')) return value;
    destination.searchParams.set('lang', language);
    return destination.href;
  }
  function updateLinks(root) {
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const elements = [...root.querySelectorAll('a[href],iframe[src]')];
    if (root.matches('a[href],iframe[src]')) elements.push(root);
    for (const element of elements) {
      if (element.closest('.language-switch')) continue;
      const attr = element.tagName === 'IFRAME' ? 'src' : 'href';
      const value = element.getAttribute(attr);
      const next = localDestination(value);
      if (next !== value) element.setAttribute(attr, next);
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.closest('.language-switch')) return;
    const value = link.getAttribute('href');
    const next = localDestination(value);
    if (next !== value) link.setAttribute('href', next);
    if (next && !next.startsWith('#') && link.target !== '_blank' && !event.ctrlKey && !event.metaKey && !event.shiftKey) rememberNavigation(next);
  }, true);
  translate(document.body);
  document.title = t(document.title);
  updateLinks(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') translate(record.target);
      else if (record.type === 'attributes') {
        if (record.attributeName === 'src' && record.target.tagName === 'IFRAME') updateLinks(record.target);
        else translate(record.target);
      } else {
        for (const node of record.addedNodes) { translate(node); updateLinks(node); }
      }
    }
  }).observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['alt','title','aria-label','placeholder','src']});
})();

;
/* personal-portfolio-concept/section-favicon.js */
(() => {
  const assetBase = new URL('assets/', document.currentScript.src);
  const validWorlds = new Set(['neutral', 'art', 'digital', 'photography']);
  let previousWorld;
  const update = () => {
    const requested = document.body.dataset.world || (location.pathname.includes('/reform-space/') ? 'digital' : 'neutral');
    const world = validWorlds.has(requested) ? requested : 'neutral';
    if (world === previousWorld) return;
    previousWorld = world;
    const href = new URL(`tab-hat-${world}-110.png`, assetBase).href;
    const icons = document.head.querySelectorAll('link[rel="icon"]');
    for (const icon of icons) {
      icon.type = 'image/png';
      icon.sizes = '96x96';
      icon.href = href;
    }
  };
  update();
  new MutationObserver(update).observe(document.body, {attributes: true, attributeFilter: ['data-world']});
})();

;