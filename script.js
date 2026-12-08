/* ================================================
   AZLAN UL HAQUE — Portfolio JS
   Clean, accessible, performance-conscious
   ================================================ */

'use strict';

/* ─── Utility ───────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─── Scroll progress bar ───────────────────── */
const progressBar = $('#progressBar');
if (progressBar) {
    const updateProgress = () => {
        const scrolled = window.scrollY;
        const total = document.body.scrollHeight - window.innerHeight;
        if (total > 0) {
            progressBar.style.width = ((scrolled / total) * 100).toFixed(1) + '%';
        }
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
}

/* ─── Navbar scroll state ───────────────────── */
const navbar = $('#navbar');
if (navbar) {
    const toggleScrolled = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', toggleScrolled, { passive: true });
    toggleScrolled();
}

/* ─── Active nav link on scroll ─────────────── */
const navLinks = $$('.nav-link[data-section]');
const sections = $$('section[id]');

const updateActiveLink = () => {
    let current = '';
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '68', 10) + 20;

    sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - offset) {
            current = sec.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.section === current);
    });
};

window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

/* ─── Mobile menu ───────────────────────────── */
const hamburger = $('#hamburger');
const mobileMenu = $('#mobileMenu');

const openMenu = () => {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
};

const closeMenu = () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
};

if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.contains('open');
        isOpen ? closeMenu() : openMenu();
    });

    $$('.mobile-link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close on outside click
    document.addEventListener('click', e => {
        if (mobileMenu.classList.contains('open') &&
            !mobileMenu.contains(e.target) &&
            !hamburger.contains(e.target)) {
            closeMenu();
        }
    });

    // Close on Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
            closeMenu();
            hamburger.focus();
        }
    });
}

/* ─── Smooth scroll ─────────────────────────── */
$$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        const target = $(anchor.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '68', 10);
        const y = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: y, behavior: 'smooth' });
    });
});

/* ─── Fade-up animation on scroll ───────────── */
const fadeEls = $$('.fade-up');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
    fadeEls.forEach(el => el.classList.add('visible'));
} else {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(el => observer.observe(el));
}

/* ─── Skill bar animation ───────────────────── */
const skillsSection = $('#skills');
if (skillsSection) {
    let barsAnimated = false;
    const barsObserver = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && !barsAnimated) {
            barsAnimated = true;
            $$('.bar-fill').forEach(fill => {
                const target = fill.dataset.width;
                fill.style.width = '0';
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        fill.style.width = target;
                    }, 200);
                });
            });
            barsObserver.disconnect();
        }
    }, { threshold: 0.3 });
    barsObserver.observe(skillsSection);
}

/* ─── Typewriter effect ─────────────────────── */
const typeEl = $('#typewriter');
if (typeEl) {
    const phrases = [
        'full-stack MERN apps.',
        'AI-powered platforms.',
        'modern web experiences.',
        'scalable React frontends.',
        'real-world solutions.',
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let typing = true;
    let paused = false;

    const type = () => {
        if (prefersReducedMotion) {
            typeEl.textContent = phrases[0];
            return;
        }

        const current = phrases[phraseIndex];

        if (paused) {
            paused = false;
            typing = false;
            setTimeout(type, 40);
            return;
        }

        if (typing) {
            charIndex++;
            typeEl.textContent = current.slice(0, charIndex);
            if (charIndex === current.length) {
                paused = true;
                setTimeout(type, 1600);
                return;
            }
            setTimeout(type, 50 + Math.random() * 60);
        } else {
            charIndex--;
            typeEl.textContent = current.slice(0, charIndex);
            if (charIndex === 0) {
                typing = true;
                phraseIndex = (phraseIndex + 1) % phrases.length;
            }
            setTimeout(type, 25 + Math.random() * 30);
        }
    };

    type();
}

/* ─── Toast notification ────────────────────── */
const toast = $('#toast');
let toastTimer = null;

const showToast = (message, type = 'success') => {
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
};

/* ─── Contact form ──────────────────────────── */
const contactForm = $('#contactForm');
const submitBtn = $('#submitBtn');
const formStatus = $('#formStatus');

// Backend API URL — update this after deploying the backend
// For local dev: http://localhost:3001/api/contact
// For production: https://your-backend-domain.com/api/contact
const API_URL = window.CONTACT_API_URL || '/api/contact';

function setFieldError(fieldId, message) {
    const field = $('#' + fieldId);
    const error = $('#' + fieldId + '-error');
    if (field) field.classList.toggle('error', !!message);
    if (error) error.textContent = message || '';
}

function clearFieldErrors() {
    ['name', 'email', 'message'].forEach(id => setFieldError(id, ''));
}

function validateForm(data) {
    let valid = true;
    clearFieldErrors();

    if (!data.name || data.name.trim().length < 2) {
        setFieldError('name', 'Please enter your name (at least 2 characters).');
        valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email.trim())) {
        setFieldError('email', 'Please enter a valid email address.');
        valid = false;
    }

    if (!data.message || data.message.trim().length < 10) {
        setFieldError('message', 'Please enter a message (at least 10 characters).');
        valid = false;
    }

    return valid;
}

if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', async e => {
        e.preventDefault();

        const data = {
            name: $('#name').value,
            email: $('#email').value,
            subject: $('#subject').value,
            message: $('#message').value,
        };

        if (!validateForm(data)) return;

        // Loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        if (formStatus) { formStatus.className = 'form-status'; formStatus.textContent = ''; }

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await res.json();

            if (res.ok && result.success) {
                contactForm.reset();
                if (formStatus) {
                    formStatus.className = 'form-status success';
                    formStatus.textContent = '✓ Message sent! I\'ll get back to you soon.';
                }
                showToast('Message sent successfully!', 'success');
            } else {
                throw new Error(result.message || 'Something went wrong.');
            }
        } catch (err) {
            const msg = err.message.includes('Failed to fetch')
                ? 'Could not connect to server. You can email me directly at azlanulhaque9@gmail.com'
                : (err.message || 'Something went wrong. Please try again.');

            if (formStatus) {
                formStatus.className = 'form-status error';
                formStatus.textContent = '✗ ' + msg;
            }
            showToast('Failed to send message.', 'error');
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    });
}
