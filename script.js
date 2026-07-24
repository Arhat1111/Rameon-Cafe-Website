const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

window.addEventListener('load', () => {
  setTimeout(() => $('.loader')?.classList.add('hidden'), 450);
});

$('#year').textContent = new Date().getFullYear();

const header = $('.site-header');
const progress = $('.scroll-progress span');
const parallaxItems = $$('[data-speed]');

function updateScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

  if (innerWidth > 760 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    parallaxItems.forEach((item) => {
      const speed = Number(item.dataset.speed || 0);
      const rect = item.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - innerHeight / 2) * speed;
      item.style.translate = `0 ${offset}px`;
    });
  }
}
addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

const toggle = $('.menu-toggle');
const mobileMenu = $('.mobile-menu');
function closeMenu() {
  toggle.classList.remove('active');
  toggle.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open');
}
toggle.addEventListener('click', () => {
  const open = !mobileMenu.classList.contains('open');
  toggle.classList.toggle('active', open);
  toggle.setAttribute('aria-expanded', String(open));
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('menu-open', open);
});
$$('.mobile-menu a').forEach((link) => link.addEventListener('click', closeMenu));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.setProperty('--delay', `${entry.target.dataset.delay || 0}ms`);
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => observer.observe(el));

const cursor = $('.cursor-glow');
if (matchMedia('(pointer:fine)').matches) {
  addEventListener('mousemove', (event) => {
    cursor.style.opacity = '1';
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });
}

$$('.magnetic').forEach((el) => {
  el.addEventListener('mousemove', (event) => {
    if (innerWidth < 900) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate(${x * .12}px, ${y * .14}px)`;
  });
  el.addEventListener('mouseleave', () => { el.style.transform = ''; });
});

$$('.tilt-card').forEach((card) => {
  card.addEventListener('mousemove', (event) => {
    if (innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const rx = ((event.clientY - rect.top) / rect.height - .5) * -5;
    const ry = ((event.clientX - rect.left) / rect.width - .5) * 5;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});


// Interactive bowl builder
const builderState = {
  noodle: 'Classic',
  color: '#f4c35b',
  spice: 2,
  toppings: ['Corn', 'Cheese']
};

function renderBowl() {
  $('.preview-broth').style.background = builderState.color;
  const toppingKey = {
    Corn: 'corn', Cheese: 'cheese', Mushroom: 'mushroom', Greens: 'greens', Tofu: 'tofu', Nori: 'nori'
  };
  Object.entries(toppingKey).forEach(([name, cls]) => {
    $(`.top.${cls}`).classList.toggle('visible', builderState.toppings.includes(name));
  });
  const adjective = builderState.spice >= 5 ? 'chaos' : builderState.spice >= 4 ? 'blaze' : builderState.spice >= 3 ? 'kick' : 'glow';
  $('#bowlName').textContent = `${builderState.noodle} ${adjective} bowl`;
  $('#bowlSummary').textContent = `${builderState.noodle} noodles · Spice ${builderState.spice}/5 · ${builderState.toppings.length ? builderState.toppings.join(' + ') : 'No toppings'}`;
  $('#previewBowl').style.transform = `rotate(${(builderState.spice - 3) * .7}deg)`;

  const spiceWords = ['MELLOW', 'CHILL', 'BRAVE', 'BOLD', 'UNHINGED'];
  const spiceReadout = $('#spiceReadout');
  const spiceWord = $('#spiceWord');
  const range = $('#spiceRange');
  if (spiceReadout) spiceReadout.textContent = String(builderState.spice).padStart(2, '0');
  if (spiceWord) spiceWord.textContent = spiceWords[builderState.spice - 1];
  if (range) {
    const progress = ((builderState.spice - 1) / 4) * 100;
    range.style.background = `linear-gradient(90deg, var(--pink) 0 ${progress}%, rgba(255,255,255,.16) ${progress}% 100%)`;
  }

  const recipeNumber = $('#recipeNumber');
  if (recipeNumber) {
    const seed = builderState.noodle.length * 97 + builderState.spice * 131 + builderState.toppings.join('').length * 17;
    recipeNumber.textContent = String(seed % 10000).padStart(4, '0');
  }
}

$$('[data-step="noodle"] .option').forEach((button) => {
  button.addEventListener('click', () => {
    $$('[data-step="noodle"] .option').forEach((b) => b.classList.remove('active'));
    button.classList.add('active');
    builderState.noodle = button.dataset.value;
    builderState.color = button.dataset.color;
    renderBowl();
  });
});

$('#spiceRange').addEventListener('input', (event) => {
  builderState.spice = Number(event.target.value);
  renderBowl();
});

$$('.topping').forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.dataset.value;
    button.classList.toggle('active');
    if (builderState.toppings.includes(value)) {
      builderState.toppings = builderState.toppings.filter((item) => item !== value);
    } else {
      builderState.toppings.push(value);
    }
    renderBowl();
  });
});
renderBowl();

// Menu filtering
$$('.menu-filters button').forEach((button) => {
  button.addEventListener('click', () => {
    $$('.menu-filters button').forEach((b) => b.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    $$('.menu-card').forEach((card) => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !visible);
    });
  });
});

// Small cursor-driven movement for the hero bowl
const heroArt = $('.hero-art');
const heroBowl = $('#heroBowl');
heroArt?.addEventListener('mousemove', (event) => {
  if (innerWidth < 900) return;
  const rect = heroArt.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  heroBowl.style.transform = `translate(${x * 13}px, ${y * 10}px) rotate(${x * 2}deg)`;
});
heroArt?.addEventListener('mouseleave', () => { heroBowl.style.transform = ''; });


// Random bowl generator
$('#surpriseMe')?.addEventListener('click', () => {
  const noodleOptions = $$('[data-step="noodle"] .option');
  const randomNoodle = noodleOptions[Math.floor(Math.random() * noodleOptions.length)];
  randomNoodle?.click();

  const spice = Math.floor(Math.random() * 5) + 1;
  const spiceRange = $('#spiceRange');
  if (spiceRange) {
    spiceRange.value = String(spice);
    spiceRange.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const toppingButtons = $$('.topping');
  const desired = new Set(
    [...toppingButtons]
      .sort(() => Math.random() - .5)
      .slice(0, Math.floor(Math.random() * 3) + 2)
      .map((button) => button.dataset.value)
  );
  toppingButtons.forEach((button) => {
    const shouldBeActive = desired.has(button.dataset.value);
    const isActive = button.classList.contains('active');
    if (shouldBeActive !== isActive) button.click();
  });

  const preview = $('.builder-preview');
  preview?.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-1deg) scale(.99)' }, { transform: 'rotate(1deg) scale(1.01)' }, { transform: 'rotate(0deg)' }],
    { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
});

// Small live-camera counter detail
let recSeconds = 12;
setInterval(() => {
  recSeconds = recSeconds >= 59 ? 0 : recSeconds + 1;
  const counter = $('#recSeconds');
  if (counter) counter.textContent = String(recSeconds).padStart(2, '0');
}, 1000);
