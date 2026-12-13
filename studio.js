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
const whatsappBase = document.querySelector('#studio-whatsapp').href;
const whatsappLink = (message) => `${whatsappBase}?text=${encodeURIComponent(message)}`;
const briefForm = document.querySelector('#whatsapp-brief');
const briefServices = [...briefForm.querySelectorAll('input[name="service"]')];
const briefMessage = document.querySelector('#brief-message');
const sendBrief = document.querySelector('#send-whatsapp-brief');

function updateBrief() {
    const details = new FormData(briefForm);
    const notes = details.get('details').trim();
    const lines = [
        'Hi *Hyper Studios*! I’d like to start a project.',
        '',
        `• *Name/Brand:* ${details.get('brand').trim() || 'Not specified'}`,
        `• *Services:* ${details.getAll('service').join(', ') || 'General inquiry'}`,
        `• *Budget:* ${details.get('budget')}`,
        `• *Timeline:* ${details.get('timeline')}`,
        `• *Region:* ${details.get('region')}`
    ];
    if (notes) lines.push(`• *Details:* ${notes}`);
    const message = lines.join('\n');
    briefMessage.textContent = message;
    sendBrief.href = whatsappLink(message);
}

briefForm.addEventListener('input', updateBrief);
briefForm.addEventListener('change', updateBrief);
briefForm.addEventListener('submit', (event) => event.preventDefault());
updateBrief();
briefForm.hidden = false;

document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
        serviceSelect.value = link.dataset.service;
        const service = briefServices.find((option) => option.value === link.dataset.service);
        if (service) service.checked = true;
        updateBrief();
    });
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

const filters = document.querySelector('.portfolio-filters');
const filterButtons = [...filters.querySelectorAll('button')];
const projects = [...document.querySelectorAll('#portfolio-grid .project')];

function filterProjects(category) {
    filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    projects.forEach((project) => { project.hidden = category !== 'all' && project.dataset.category !== category; });
}

filterButtons.forEach((button) => button.addEventListener('click', () => filterProjects(button.dataset.filter)));
filters.hidden = false;

document.querySelectorAll('.hologram').forEach((link) => {
    link.addEventListener('click', () => filterProjects('all'));
});
window.addEventListener('hashchange', () => {
    if (projects.some((project) => project.hidden && `#${project.id}` === window.location.hash)) filterProjects('all');
});

const projectDialog = document.querySelector('.project-dialog');
const projectMedia = document.querySelector('#project-preview-media');
let activePreview;

if (typeof projectDialog.showModal === 'function') {
    projects.forEach((project) => {
        const trigger = project.querySelector('.project-preview');
        trigger.hidden = false;
        trigger.addEventListener('click', () => {
            const title = project.querySelector('h3').textContent;
            const category = filterButtons.find((button) => button.dataset.filter === project.dataset.category);
            document.querySelector('#project-preview-category').textContent = category.textContent;
            document.querySelector('#project-preview-title').textContent = title;
            document.querySelector('#project-preview-description').textContent = project.dataset.description;
            document.querySelector('#project-preview-whatsapp').href = whatsappLink(`Hi Hyper Studios! I saw “${title}” in your portfolio and would like to discuss something similar.`);

            if (project.dataset.video) {
                const video = document.createElement('video');
                video.src = project.dataset.video;
                video.controls = true;
                video.playsInline = true;
                video.setAttribute('aria-label', 'Silent Hyper Studios showreel');
                projectMedia.replaceChildren(video);
            } else {
                projectMedia.replaceChildren(project.querySelector('.project-art').cloneNode(true));
            }

            activePreview = trigger;
            projectDialog.showModal();
        });
    });
    projectDialog.addEventListener('click', (event) => {
        if (event.target === projectDialog) projectDialog.close();
    });
    projectDialog.addEventListener('close', () => {
        projectMedia.querySelector('video')?.pause();
        projectMedia.replaceChildren();
        activePreview?.focus({ preventScroll: true });
    });
}

const reel = document.querySelector('.studio-reel-dialog');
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
