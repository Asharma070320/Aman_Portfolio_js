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
