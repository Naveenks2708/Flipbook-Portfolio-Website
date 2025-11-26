const pageTurnBtn = document.querySelectorAll(".nextprev-btn");
const pages = Array.from(document.querySelectorAll(".book-page.page-right")).filter(p => p.id);
const contactMeBtn = document.querySelector(".btn.contact-me");
const backProfileButton = document.querySelector(".back-profile");
const coverRight = document.querySelector(".cover.cover-right");
const pageLeft = document.querySelector(".book-page.page-left");

const totalPages = pages.length;

const orderMap = {};
pages.forEach((p, i) => {
    orderMap[p.id] = i;
    p.style.zIndex = 10 + (totalPages - 1 - i); 
});


if (pageLeft) pageLeft.style.zIndex = 5; 

function setZIndexFor(id, flipped) {
    const el = document.getElementById(id);
    if (!el) {
        console.warn(`setZIndexFor: element with id '${id}' not found`);
        return;
    }

    const idx = orderMap[id] ?? 0;
    if (flipped) {
        el.style.zIndex = String(200 + idx);
        console.debug(`setZIndexFor: '${id}' flipped -> zIndex ${el.style.zIndex}`);
    } else {
        el.style.zIndex = String(10 + (totalPages - 1 - idx));
        console.debug(`setZIndexFor: '${id}' unflipped -> zIndex ${el.style.zIndex}`);
    }
}

pageTurnBtn.forEach((el) => {
    el.addEventListener("click", () => {
        const pageTurnId = el.getAttribute("data-page");
        if (!pageTurnId) return;
        const pageTurn = document.getElementById(pageTurnId);
        if (!pageTurn) return;

        const isTurned = pageTurn.classList.contains("turn");

        if (isTurned) {
            pageTurn.classList.remove("turn");
            setTimeout(() => {
                setZIndexFor(pageTurnId, false);
            }, 1100);

        } else {
                setZIndexFor(pageTurnId, true);
                pageTurn.classList.add("turn");
        }
    });
});

if (contactMeBtn) {
    function flipToPageId(pageId) {
        const targetIdx = orderMap[pageId];
        if (typeof targetIdx === "undefined") {
            console.warn(`flipToPageId: unknown page id '${pageId}'`);
            return;
        }

        pages.forEach((page, idx) => {
            if (idx < targetIdx) {
                setZIndexFor(page.id, true);
                setTimeout(() => page.classList.add("turn"), 30);
            } else {
                page.classList.remove("turn");
                setTimeout(() => setZIndexFor(page.id, false), 1100);
            }
        });
    }

    function getPageIdByPageNumber(pageNumber) {
        const spans = document.querySelectorAll('.number-page');
        for (const span of spans) {
            if (span.textContent && span.textContent.trim() === String(pageNumber)) {
                const page = span.closest('.book-page');
                if (page && page.id) return page.id;
            }
        }
        return null;
    }

    contactMeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const contactPageId = getPageIdByPageNumber(7) || 'turn-4';
        flipToPageId(contactPageId);
    });
}

if (backProfileButton) {
    backProfileButton.addEventListener("click", (e) => {
        e.preventDefault();
        pages.slice().reverse().forEach((page, idx) => {
            setTimeout(() => {
                page.classList.remove("turn");
                setTimeout(() => setZIndexFor(page.id, false), 1100);
            }, (idx + 1) * 120 + 100);
        });
    });
}

setTimeout(() => {
    if (coverRight) coverRight.classList.add("turn");
}, 2100);

setTimeout(() => {
    if (coverRight) coverRight.style.zIndex = -1;
}, 2800);

pages.forEach((p, index) => {
    setTimeout(() => {
        p.classList.remove("turn"); 
        setTimeout(() => {
            setZIndexFor(p.id, false); 
        }, 500);
    }, (index + 1) * 200 + 2100);
});

// Global helper: flip next (first unflipped) and flip prev (last flipped)
function flipNextPage() {
    for (let i = 0; i < pages.length; i++) {
        const pg = pages[i];
        if (!pg.classList.contains('turn')) {
            setZIndexFor(pg.id, true);
            pg.classList.add('turn');
            return;
        }
    }
}

function flipPrevPage() {
    for (let i = pages.length - 1; i >= 0; i--) {
        const pg = pages[i];
        if (pg.classList.contains('turn')) {
            pg.classList.remove('turn');
            setTimeout(() => setZIndexFor(pg.id, false), 1100);
            return;
        }
    }
}

(() => {
    const form = document.getElementById('contact-form');
    const responseBox = document.getElementById('contact-response');
    if (!form) return;
    if (responseBox) responseBox.innerHTML = '';

    form.addEventListener('input', () => {
        responseBox.innerHTML = '';
    });

    // EmailJS config (read once at page load)
    const emailService = form.dataset.emailService || '';
    const emailTemplate = form.dataset.emailTemplate || '';
    const emailPublic = form.dataset.emailPublic || '';
    const isEmailJSConfigured = (emailService && !emailService.includes('your_service_id')) && (emailTemplate && !emailTemplate.includes('your_template_id')) && (emailPublic && !emailPublic.includes('your_public_key'));

    // Update UI indicator for EmailJS state
    const indicator = document.getElementById('emailjs-indicator');
    if (indicator) {
        indicator.textContent = isEmailJSConfigured ? '●' : '○';
        indicator.classList.toggle('emailjs-enabled', isEmailJSConfigured);
        indicator.classList.toggle('emailjs-disabled', !isEmailJSConfigured);
        indicator.title = isEmailJSConfigured ? 'EmailJS configured — direct send enabled' : 'EmailJS not configured — will open your email client';
    }

    // Try init EmailJS now (once) if configured
    if (isEmailJSConfigured && window.emailjs && typeof window.emailjs.init === 'function') {
        try {
            window.emailjs.init(emailPublic);
            console.debug('EmailJS: initialized');
        } catch (err) {
            console.error('EmailJS init error:', err);
        }
    }

        const mailtoSendBtn = document.getElementById('mailto-send');
        if (!mailtoSendBtn) return;
        form.addEventListener('submit', (ev) => ev.preventDefault());

        mailtoSendBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const nameField = form.querySelector('input[name="name"]');
            const emailField = form.querySelector('input[name="email"]');
            const subjectField = form.querySelector('input[name="_subject"]');
            const messageField = form.querySelector('textarea[name="message"]');

            const name = nameField?.value?.trim() || '';
            const email = emailField?.value?.trim() || '';
            const subject = (subjectField?.value?.trim()) || 'Contact from Portfolio Site';
            const message = messageField?.value?.trim() || '';

            if (!name && !email && !message) {
                if (responseBox) responseBox.innerHTML = '<p class="error">Please enter a message, or at least your name or email before sending.</p>';
                return;
            }

            const mailtoTo = form.dataset.mailto || 'naveenks.sqlite@gmail.com';
            const mailSubject = encodeURIComponent(subject);
            const mailBodyParts = [];
            if (name) mailBodyParts.push(`Name: ${name}`);
            if (email) mailBodyParts.push(`Email: ${email}`);
            if (message) mailBodyParts.push(`\n${message}`);
            const mailBody = encodeURIComponent(mailBodyParts.join('\n'));
            // EmailJS configuration has been read at startup

            // if EmailJS is configured, prefer direct send, but require a valid email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (isEmailJSConfigured && window.emailjs && typeof window.emailjs.send === 'function') {
                if (!email) {
                    if (responseBox) responseBox.innerHTML = '<p class="error">Please provide an email address to send directly via EmailJS; otherwise the mail client will be opened.</p>';
                    return;
                }
                if (!emailRegex.test(email)) {
                    if (responseBox) responseBox.innerHTML = '<p class="error">Please provide a valid email address (e.g. name@example.com) to use direct send.</p>';
                    return;
                }
                try {
                    if (responseBox) responseBox.innerHTML = '<p>Sending...</p>';
                    window.emailjs.init(emailPublic);
                    const templateParams = {
                        from_name: name,
                        from_email: email,
                        message: message,
                    };
                    const sendResult = await window.emailjs.send(emailService, emailTemplate, templateParams);
                    if (responseBox) responseBox.innerHTML = '<p class="success">Thanks — your message has been sent!</p>';
                    form.reset();
                } catch (err) {
                    console.error('EmailJS send error:', err);
                    if (responseBox) responseBox.innerHTML = '<p class="error">Could not send message via EmailJS. Falling back to opening your email client.</p>';
                    const mailtoLink = `mailto:${mailtoTo}?subject=${mailSubject}&body=${mailBody}`;
                    const newWindow = window.open(mailtoLink, '_blank');
                    if (!newWindow) {
                        const a = document.createElement('a');
                        a.href = mailtoLink;
                        a.style.display = 'none';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                    }
                }
            } else {
                const mailtoLink = `mailto:${mailtoTo}?subject=${mailSubject}&body=${mailBody}`;
                const newWindow = window.open(mailtoLink, '_blank');
                if (!newWindow) {
                    const a = document.createElement('a');
                    a.href = mailtoLink;
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                }
                if (responseBox) responseBox.innerHTML = '<p class="success">Opening your email client...</p>';
            }
        });

        form.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' && ev.target && ev.target.tagName !== 'TEXTAREA') {
                ev.preventDefault();
                mailtoSendBtn.click();
            }
        });
    })();

// Keyboard navigation: use left/right arrow keys to flip/unflip pages
(() => {
    function isTypingInField(e) {
        const tgt = e.target;
        if (!tgt) return false;
        const tag = tgt.tagName && tgt.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea') return true;
        if (tgt.isContentEditable) return true;
        return false;
    }

    function flipNext() { flipNextPage(); }
    function flipPrev() { flipPrevPage(); }

    document.addEventListener('keydown', (e) => {
        if (isTypingInField(e)) return; // don't capture typing
        if (e.key === 'ArrowRight') {
            flipNext();
        } else if (e.key === 'ArrowLeft') {
            flipPrev();
        }
    });
})();

// Swipe support for touch devices (mobile): left = next, right = previous
(() => {
    const wrapper = document.querySelector('.wrapper');
    if (!wrapper) return;

    let startX = 0;
    let startY = 0;

    function onTouchStart(e) {
        // ignore if user started in an input/textarea/contenteditable
        const tgt = e.target;
        if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.isContentEditable)) return;
        if (e.touches && e.touches.length === 1) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }
    }

    function onTouchEnd(e) {
        const touch = (e.changedTouches && e.changedTouches[0]) || e;
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return; // not a horizontal swipe
        if (window.matchMedia && !window.matchMedia('(max-width: 768px)').matches) return; // only on small screens

        if (dx < 0) {
            // swipe left -> next page
            flipNextPage();
        } else if (dx > 0) {
            // swipe right -> previous page
            flipPrevPage();
        }
    }

    wrapper.addEventListener('touchstart', onTouchStart, {passive: true});
    wrapper.addEventListener('touchend', onTouchEnd, {passive: true});
})();