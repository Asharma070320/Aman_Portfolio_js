// Cursor spotlight
const spotlight = document.querySelector('.spotlight');
if (spotlight && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
        spotlight.style.setProperty('--x', e.clientX + 'px');
        spotlight.style.setProperty('--y', e.clientY + 'px');
    });
}

// Mobile menu
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const setMenu = (open) => {
    mobileMenu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuToggle.innerHTML = open ? "<i class='bx bx-x'></i>" : "<i class='bx bx-menu'></i>";
};
if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) setMenu(false); });
}

// Highlight active section in sidebar nav
const navLinks = document.querySelectorAll('.nav__link');
const sections = document.querySelectorAll('main section[id]');
const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
            });
        }
    });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach((section) => navObserver.observe(section));

// Fade-in on scroll
const revealEls = document.querySelectorAll('.card, .metrics, .archive, .skills__row, .recognition, .form');
const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
revealEls.forEach((el) => {
    el.classList.add('reveal');
    revealObserver.observe(el);
});

// Contact form (EmailJS)
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');
if (form && window.emailjs) {
    emailjs.init('-W0zj-A41DWptettN');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        statusEl.textContent = 'Sending...';
        emailjs.sendForm('service_q41uk45', 'template_cjtxlv9', form)
            .then(() => {
                statusEl.textContent = 'Thanks! Your message has been sent.';
                form.reset();
            })
            .catch(() => {
                statusEl.textContent = 'Something went wrong. Please email me directly.';
            });
    });
}

/* ===================== Motion & polish ===================== */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Background ambience + scroll progress bar
const ambience = document.createElement('div');
ambience.className = 'ambience';
ambience.setAttribute('aria-hidden', 'true');
ambience.innerHTML = '<span class="blob blob--a"></span><span class="blob blob--b"></span><span class="grid-bg"></span>';
document.body.prepend(ambience);

const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.appendChild(progress);
const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Staggered intro for the sidebar
const introEls = document.querySelectorAll('.avatar, .name, .role, .tagline, .status, .nav li, .sidebar__footer .socials a, .sidebar__footer .btn, #about .section__label, #about > p');
introEls.forEach((el, i) => {
    el.classList.add('intro');
    el.style.setProperty('--d', (i * 70) + 'ms');
});
requestAnimationFrame(() => document.body.classList.add('is-loaded'));

// Rotating role with typewriter effect
const roleEl = document.querySelector('.role');
const roles = ['Frontend Engineer', 'React.js & Next.js Developer', 'Performance-Focused UI Engineer'];
if (roleEl && !reduceMotion) {
    roleEl.innerHTML = '<span class="role__text">' + roles[0] + '</span><span class="role__caret" aria-hidden="true"></span>';
    roleEl.setAttribute('aria-label', roles[0]);
    const textEl = roleEl.querySelector('.role__text');
    let r = 0;
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    (async function cycle() {
        await sleep(2600);
        while (true) {
            for (let n = roles[r].length; n >= 0; n--) { textEl.textContent = roles[r].slice(0, n); await sleep(28); }
            r = (r + 1) % roles.length;
            await sleep(250);
            for (let n = 1; n <= roles[r].length; n++) { textEl.textContent = roles[r].slice(0, n); await sleep(55); }
            await sleep(r === 0 ? 3200 : 2200);
        }
    })();
}

// Count-up metrics when they come into view
const animateCount = (el) => {
    const raw = el.textContent.trim();
    const m = raw.match(/^([^\d]*)([\d,]+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseInt(num.replace(/,/g, ''), 10);
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = pre + Math.round(target * eased).toLocaleString('en-US') + post;
        if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
};
const metricObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.metric__value').forEach((v, i) => setTimeout(() => animateCount(v), i * 120));
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.4 });
if (!reduceMotion) document.querySelectorAll('.metrics').forEach((m) => metricObserver.observe(m));

// Section labels draw a line when the section enters view
const labelObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('in-view'); });
}, { threshold: 0.15 });
document.querySelectorAll('main section').forEach((s) => labelObserver.observe(s));

// Stagger tags inside each block
document.querySelectorAll('.tags').forEach((list) => {
    list.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
});

// Cursor-following glow on cards
if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.card, .metric, .recognition').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });
}
