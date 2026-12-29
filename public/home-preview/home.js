/* LiLi M.D. Home, design preview. Nothing here is sent anywhere. */
(() => {
  const byId = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isOn = (button) => button.getAttribute('aria-pressed') === 'true';
  const setOn = (button, on) => button.setAttribute('aria-pressed', String(on));
  const buttonsIn = (id) => [...byId(id).querySelectorAll('button')];
  const words = (node) => node.textContent.trim().replace(/\s+/g, ' ');

  /* 1. The bay. It starts choppy, and settles to a slow swell as LiLi's needle drops into the green. */
  const bay = byId('bay');
  const pen = bay.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const colour = (name) => css.getPropertyValue(name).trim();
  /* rest: where the wave sits (0 top, 1 bottom). swell: its height. length: waves across a laptop. */
  const LAYERS = [
    { fill: colour('--sage-mid'), rest: 0.3, swell: 0.13, length: 1.3, speed: 0.34, from: 0 },
    { fill: colour('--sage-deep'), rest: 0.46, swell: 0.12, length: 1.7, speed: -0.42, from: 2 },
    { fill: colour('--teal'), rest: 0.62, swell: 0.1, length: 1.2, speed: 0.5, from: 4 },
    { fill: colour('--white'), rest: 0.84, swell: 0.08, length: 1.5, speed: -0.36, from: 1 },
  ];
  let wide = 0;
  let tall = 0;
  const size = () => {
    const sharp = Math.min(devicePixelRatio || 1, 2);
    wide = bay.clientWidth;
    tall = bay.clientHeight;
    bay.width = wide * sharp;
    bay.height = tall * sharp;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  };
  const draw = (seconds) => {
    const pressure = calm ? 0 : Math.exp(-Math.max(0, seconds - 0.8) / 1.1);
    pen.clearRect(0, 0, wide, tall);
    for (const layer of LAYERS) {
      const turns = (Math.PI * 2 * layer.length) / Math.max(wide, 760);
      const move = seconds * layer.speed + layer.from;
      pen.beginPath();
      pen.moveTo(0, tall);
      for (let x = 0; x <= wide + 6; x += 6) {
        const swell = Math.sin(x * turns + move) + 0.35 * Math.sin(x * turns * 2.1 - move * 1.3);
        const chop = Math.sin(x * turns * 3.6 + seconds * 4 + layer.from) * Math.sin(x * turns * 1.4 - seconds * 1.6);
        pen.lineTo(x, tall * (layer.rest + layer.swell * (0.72 * swell + pressure * 1.5 * chop)));
      }
      pen.lineTo(wide + 6, tall);
      pen.fillStyle = layer.fill;
      pen.fill();
    }
  };
  size();
  draw(0);
  let began = 0;
  let seen = true;
  const frame = (now) => {
    began ||= now;
    draw((now - began) / 1000);
    if (seen) requestAnimationFrame(frame);
  };
  if (!calm) {
    let running = false;
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !running) requestAnimationFrame(frame);
      running = seen;
    }).observe(bay);
  }
  addEventListener('resize', () => {
    if (bay.clientWidth === wide && bay.clientHeight === tall) return;
    size();
    if (calm) draw(0);
  });
  setTimeout(() => byId('needle').style.setProperty('--turn', '0deg'), calm ? 0 : 900);

  /* 2. The menu, on phones and tablets. */
  const menu = byId('menu');
  const links = byId('links');
  const openMenu = (open) => {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    openMenu(false);
    menu.focus();
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('header')) openMenu(false);
  });

  /* 3. Each tap takes something off the plate, and LiLi calms down with you. */
  const SAYS = ['That’s a lot to carry.', 'One down.', 'Feel that?', 'Keep going.', 'You can breathe.', 'Look at that needle.', 'Almost there.', 'One more.', 'That’s the idea.'];
  const FACE = [0, 0, 1, 1, 2, 2, 3, 3, 4]; /* which picture, for how many are off the plate */
  const MOOD = ['red and overwhelmed', 'orange and worried', 'yellow and calmer', 'green and smiling', 'green and dancing'];
  const plate = buttonsIn('press');
  const faces = [...byId('faces').children];
  const showPlate = () => {
    const off = plate.filter(isOn).map((button) => words(button.querySelector('b')));
    const face = FACE[off.length];
    faces.forEach((img, i) => img.classList.toggle('on', i === face));
    byId('faces').setAttribute('aria-label', `LiLi, ${MOOD[face]}. She calms down as you tap.`);
    byId('dialsay').textContent = SAYS[off.length];
    byId('told').hidden = !off.length;
    byId('told').textContent = off.length ? `You want off your plate: ${off.join(', ').toLowerCase()}.` : '';
  };
  plate.forEach((button) => button.addEventListener('click', () => { setOn(button, !isOn(button)); showPlate(); }));

  /* 4. The happy dance, once, when LiLi comes into view. */
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    entry.target.classList.add('go');
  }, { threshold: 0.5 }).observe(byId('dancer'));

  /* 5. The form. */
  const roles = buttonsIn('role');
  const setRole = (role) => {
    roles.forEach((button) => setOn(button, button.dataset.role === role));
    const again = role === 'again'; /* no practice to name yet */
    byId('practicebox').hidden = again;
    byId('cpractice').required = !again;
    byId('jointitle').textContent = again ? 'Let’s talk about a practice of your own' : 'Let’s talk';
    byId('sendstatus').textContent = '';
  };
  roles.forEach((button) => button.addEventListener('click', () => setRole(button.dataset.role)));
  document.querySelectorAll('[data-role-link]').forEach((link) => link.addEventListener('click', () => setRole(link.dataset.roleLink)));
  buttonsIn('providers').forEach((button, _, all) => button.addEventListener('click', () => all.forEach((one) => setOn(one, one === button))));
  buttonsIn('when').forEach((button) => button.addEventListener('click', () => setOn(button, !isOn(button))));

  const hasLetters = (text) => /\p{L}/u.test(text);
  const CHECKS = [
    ['cname', hasLetters, 'Please tell us your name.'],
    ['cpractice', hasLetters, 'Please tell us the name of your practice.'],
    ['cphone', (text) => text.replace(/\D/g, '').length >= 10, 'Please give us a phone number with the area code.'],
    ['cemail', (text) => /^\S+@\S+\.\S+$/.test(text.trim()), 'Please give us your email.'],
    ['cplace', hasLetters, 'Please tell us your city and state.'],
  ];
  const form = byId('chair');
  form.addEventListener('input', (event) => event.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = byId('sendstatus');
    if (!roles.some(isOn)) {
      status.textContent = 'Please tell us which one you are, at the top of the form.';
      roles[0].focus();
      return;
    }
    const missed = CHECKS.filter(([id, passes]) => byId(id).required && !passes(byId(id).value));
    CHECKS.forEach(([id]) => byId(id).removeAttribute('aria-invalid'));
    missed.forEach(([id]) => byId(id).setAttribute('aria-invalid', 'true'));
    if (missed.length) {
      status.textContent = missed[0][2];
      byId(missed[0][0]).focus();
      return;
    }
    const make = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
    const parts = byId('cname').value.trim().split(',')[0].split(/\s+/);
    const hello = /^dr\.?$/i.test(parts[0]) && parts[1] ? `Dr. ${parts.at(-1)}` : parts[0];
    const heading = make('h2', '', `You’re in, ${hello}.`);
    heading.tabIndex = -1;
    byId('thanks').replaceChildren(
      heading,
      make('p', 'small', 'This is a private preview, so nothing was sent.'),
      make('p', 'lead', 'We’ll reach out to set up a time to meet. That’s when we’ll introduce ourselves, and we’re looking forward to it.'),
    );
    byId('joinbox').hidden = true;
    byId('thanks').hidden = false;
    byId('joinlili').classList.add('go');
    heading.focus({ preventScroll: true });
    byId('join').scrollIntoView();
  });

  /* 6. The other pages come after this one is approved. */
  let timer;
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href*=".html"]');
    if (!link) return;
    event.preventDefault();
    openMenu(false);
    byId('toast').textContent = 'This is only the Home page. The other pages come next.';
    clearTimeout(timer);
    timer = setTimeout(() => { byId('toast').textContent = ''; }, 3000);
  });
})();
