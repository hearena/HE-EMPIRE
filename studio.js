const header = document.querySelector('.header');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navigation.classList.toggle('is-open', open);
}

header.classList.add('enhanced');
menu.hidden = false;
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
    if (!event.target.closest('a') || menu.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    document.querySelector(event.target.closest('a').hash)?.querySelector('h2')?.focus({ preventScroll: true });
});
header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    menu.focus();
});

const form = document.querySelector('#project-form');
const serviceSelect = document.querySelector('#project-service');
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = submitButton.querySelector('span');
const formStatus = form.querySelector('.form-status');

document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => { serviceSelect.value = link.dataset.service; });
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    submitLabel.textContent = 'Sending…';
    formStatus.textContent = '';

    try {
        const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(new FormData(form))
        });
        if (!response.ok) throw new Error('Submission rejected');
        form.reset();
        formStatus.textContent = 'Thanks! Your project brief has been sent.';
    } catch {
        formStatus.textContent = 'We couldn’t send your brief. Your details are still here — please try again.';
    } finally {
        submitButton.disabled = false;
        submitLabel.textContent = 'Send project brief';
    }
});

const reel = document.querySelector('.reel-dialog');
const reelTrigger = document.querySelector('.reel-trigger');
const reelVideo = reel.querySelector('video');

reelTrigger.addEventListener('click', (event) => {
    if (typeof reel.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!reelVideo.src) reelVideo.src = reelTrigger.href;
    reel.showModal();
    reelVideo.play().catch(() => {});
});
reel.addEventListener('click', (event) => {
    if (event.target === reel) reel.close();
});
reel.addEventListener('cancel', () => reelVideo.pause());
reel.addEventListener('close', () => {
    reelVideo.pause();
    if (reelVideo.readyState) reelVideo.currentTime = 0;
    reelTrigger.focus({ preventScroll: true });
});

const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (any-hover: hover) and (any-pointer: fine)');
const glow = document.querySelector('.cursor-glow');
document.addEventListener('pointermove', (event) => {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    glow.style.setProperty('--cursor-x', `${event.clientX}px`);
    glow.style.setProperty('--cursor-y', `${event.clientY}px`);
    glow.classList.add('is-active');
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-active'));

document.querySelectorAll('.service').forEach((card) => {
    let bounds;
    card.addEventListener('pointerenter', () => { bounds = card.getBoundingClientRect(); });
    card.addEventListener('pointermove', (event) => {
        if (!motion.matches || event.pointerType !== 'mouse' || !bounds) return;
        const horizontal = (event.clientX - bounds.left) / bounds.width;
        const vertical = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty('--foil-x', `${horizontal * 100}%`);
        card.style.setProperty('--foil-y', `${vertical * 100}%`);
        card.style.setProperty('--tilt-x', `${(0.5 - vertical) * 10}deg`);
        card.style.setProperty('--tilt-y', `${(horizontal - 0.5) * 10}deg`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
        for (const property of ['--foil-x', '--foil-y', '--tilt-x', '--tilt-y']) card.style.removeProperty(property);
    });
});
