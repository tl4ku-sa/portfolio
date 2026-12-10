// js/main.js — scrolls, navigation, dialogs, Classic view, contact form
document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (id) => document.getElementById(id);

    const scrollOverlay = $('scrollOverlay');
    const scrollStage = $('scrollStage');
    const activeScrollLabel = $('activeScrollLabel');
    const closeScrollBtn = $('closeScrollBtn');
    const homeMapBtn = $('homeMapBtn');
    const recenterBtn = $('recenterBtn');
    const mobileNavBtn = $('mobileNavBtn');
    const mobileNavDrawer = $('mobileNavDrawer');
    const mapCanvas = $('worldMapCanvas');
    const mapHint = $('mapHudHint');
    const header = document.querySelector('header');
    const panels = Array.from(document.querySelectorAll('.scroll-content-panel'));
    const pills = Array.from(document.querySelectorAll('.loc-pill'));
    const navPills = pills.filter((p) => header && header.contains(p));
    const classicBtns = Array.from(document.querySelectorAll('.classic-toggle'));

    const VALID = panels.map((p) => p.getAttribute('data-panel'));
    const CLOSE_LABEL = closeScrollBtn ? closeScrollBtn.textContent : '';
    const labels = {
        about: 'SCROLL 01 // LEAF OUTPOST & DOSSIER',
        education: 'SCROLL 02 // ACADEMY TIMELINE',
        skills: 'SCROLL 03 // CHAKRA DOJO MATRIX',
        awards: 'SCROLL 04 // HALL OF HONOURS',
        projects: 'SCROLL 05 // COMPLETED MISSIONS',
        contact: 'SCROLL 06 // SUMMONING SHRINE'
    };

    const map = () => window.ShinobiMap || null;
    let openId = null;       // id of the scroll currently open (map mode)
    let classic = false;     // Classic view (all sections, no map)
    let lastTrigger = null;  // element to give focus back to when a scroll closes

    /* ───────────── focus helpers ───────────── */
    function rememberTrigger() {
        const el = document.activeElement;
        lastTrigger = el && el !== document.body && el.tagName !== 'CANVAS' ? el : null;
    }
    function restoreTrigger() {
        const el = lastTrigger;
        lastTrigger = null;
        // only refocus if the trigger is actually rendered (header pills are display:none below the lg breakpoint)
        if (el && document.contains(el) && el.getClientRects().length > 0) el.focus({ preventScroll: true });
    }
    function markCurrent(id) {
        navPills.forEach((p) => {
            if (id && p.getAttribute('data-loc') === id) p.setAttribute('aria-current', 'true');
            else p.removeAttribute('aria-current');
        });
    }

    /* ───────────── URL hash (deep links + Back button) ───────────── */
    const hashId = () => {
        try { return decodeURIComponent(window.location.hash.slice(1)); } catch (e) { return ''; }
    };
    function setHash(id, replace) {
        if (hashId() === id) return;
        window.history[replace ? 'replaceState' : 'pushState']({ scroll: id }, '', '#' + id);
    }
    function clearHash() {
        const id = hashId();
        if (!VALID.includes(id) && id !== 'classic') return;
        if (window.history.state && window.history.state.scroll) window.history.back();
        else window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    /* ───────────── scrolls (map mode) ───────────── */
    function openScroll(id, { fromHistory = false } = {}) {
        if (!scrollOverlay || !scrollStage || !VALID.includes(id)) return;
        if (classic) { scrollToPanel(id); return; }

        const wasOpen = !scrollOverlay.classList.contains('hidden');
        if (!wasOpen) rememberTrigger();

        panels.forEach((panel) => {
            panel.classList.toggle('hidden', panel.getAttribute('data-panel') !== id);
        });
        if (activeScrollLabel) activeScrollLabel.textContent = labels[id] || 'SHINOBI SCROLL';
        markCurrent(id);

        scrollOverlay.classList.remove('hidden');
        scrollOverlay.scrollTop = 0;
        openId = id;
        if (map() && map().setIdle) map().setIdle(true);   // the map sits under a panel: render it at a low frame rate

        if (!prefersReducedMotion) {
            scrollStage.classList.remove('scroll-panel-active');
            void scrollStage.offsetWidth;
            scrollStage.classList.add('scroll-panel-active');

            window.clearTimeout(scrollStage._timer);
            scrollStage._timer = window.setTimeout(() => {
                scrollStage.classList.remove('scroll-panel-active');
            }, 780);
        }

        if (!fromHistory) setHash(id, wasOpen);
        scrollStage.focus({ preventScroll: true });
    }

    window.openLocationScroll = function (id) {
        if (!VALID.includes(id)) return;
        closeMobileNav(false);
        if (classic) { scrollToPanel(id); return; }

        const m = map();
        if (m && !prefersReducedMotion && openId !== id) {
            if (m.setIdle) m.setIdle(false);   // smooth camera flight, even if a scroll is already open
            m.focusLocation(id, () => openScroll(id));
        } else {
            openScroll(id);
        }
    };

    function closeScroll({ fromHistory = false } = {}) {
        if (classic) { exitClassic({ fromHistory }); return; }
        if (!scrollOverlay || scrollOverlay.classList.contains('hidden')) return;

        scrollOverlay.classList.add('hidden');
        openId = null;
        markCurrent(null);
        const m = map();
        if (m) {
            if (m.setIdle) m.setIdle(false);
            m.resetView();
        }
        if (!fromHistory) clearHash();
        restoreTrigger();
    }

    function goHome() {
        if (classic || openId) closeScroll();
        else if (map()) map().resetView();
    }

    /* ───────────── Classic view: everything on one page, no map ───────────── */
    const VIEW_KEY = 'shinobi_view';
    const readViewPref = () => { try { return window.localStorage.getItem(VIEW_KEY); } catch (e) { return null; } };
    const saveViewPref = (v) => { try { window.localStorage.setItem(VIEW_KEY, v); } catch (e) { /* ignore */ } };

    function scrollToPanel(id) {
        const panel = panels.find((p) => p.getAttribute('data-panel') === id);
        if (!panel) return;
        panel.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        markCurrent(id);
    }

    function enterClassic({ targetId = null, fromHistory = false } = {}) {
        if (!scrollOverlay) return;
        if (classic) { if (targetId) scrollToPanel(targetId); return; }

        const wasOpen = !scrollOverlay.classList.contains('hidden');
        if (!wasOpen) rememberTrigger();
        classic = true;
        openId = null;
        document.body.classList.add('classic-mode');
        panels.forEach((p) => p.classList.remove('hidden'));
        if (activeScrollLabel) activeScrollLabel.textContent = 'CLASSIC VIEW // FULL PORTFOLIO';
        if (closeScrollBtn) closeScrollBtn.textContent = 'Back to Map ✕';
        scrollOverlay.classList.remove('hidden');
        scrollOverlay.scrollTop = 0;
        scrollOverlay.setAttribute('role', 'region');
        if (mapCanvas) mapCanvas.classList.add('hidden');
        if (mapHint) mapHint.classList.add('hidden');
        if (map() && map().pause) map().pause();   // nothing to draw: stop the map completely
        classicBtns.forEach((b) => { b.textContent = 'Map view'; b.setAttribute('aria-pressed', 'true'); });
        markCurrent(null);
        saveViewPref('classic');
        if (!fromHistory) setHash('classic', wasOpen);

        if (targetId) scrollToPanel(targetId);
        else if (scrollStage) scrollStage.focus({ preventScroll: true });
    }

    function exitClassic({ fromHistory = false } = {}) {
        if (!classic) return;
        classic = false;
        document.body.classList.remove('classic-mode');
        panels.forEach((p) => p.classList.add('hidden'));
        scrollOverlay.classList.add('hidden');
        scrollOverlay.setAttribute('role', 'dialog');
        if (closeScrollBtn) closeScrollBtn.textContent = CLOSE_LABEL;
        if (mapCanvas) mapCanvas.classList.remove('hidden');
        if (mapHint) mapHint.classList.remove('hidden');
        classicBtns.forEach((b) => { b.textContent = 'Classic view'; b.setAttribute('aria-pressed', 'false'); });
        const m = map();
        if (m) {
            if (m.resume) m.resume();
            if (m.setIdle) m.setIdle(false);
            m.resetView();
        }
        saveViewPref('map');
        if (!fromHistory) clearHash();
        restoreTrigger();
    }

    classicBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            closeMobileNav(false);
            if (classic) exitClassic();
            else enterClassic({ targetId: openId });
        });
    });

    /* ───────────── events: navigation ───────────── */
    pills.forEach((btn) => {
        btn.addEventListener('click', () => {
            const locId = btn.getAttribute('data-loc');
            if (locId) window.openLocationScroll(locId);
        });
    });

    if (closeScrollBtn) closeScrollBtn.addEventListener('click', () => closeScroll());
    if (homeMapBtn) homeMapBtn.addEventListener('click', goHome);
    if (recenterBtn) recenterBtn.addEventListener('click', goHome);

    if (scrollOverlay) {
        scrollOverlay.addEventListener('click', (e) => {
            if (e.target === scrollOverlay && !classic) closeScroll();
        });
    }

    function closeMobileNav(returnFocus) {
        if (!mobileNavDrawer) return;
        mobileNavDrawer.classList.add('hidden');
        if (mobileNavBtn) {
            mobileNavBtn.setAttribute('aria-expanded', 'false');
            if (returnFocus) mobileNavBtn.focus();
        }
    }
    if (mobileNavBtn && mobileNavDrawer) {
        mobileNavBtn.addEventListener('click', () => {
            const nowHidden = mobileNavDrawer.classList.toggle('hidden');
            mobileNavBtn.setAttribute('aria-expanded', String(!nowHidden));
        });
    }

    // the "Drag to pan…" hint fades after the first touch of the map
    if (mapCanvas && mapHint) {
        mapCanvas.addEventListener('pointerdown', () => { mapHint.style.opacity = '0'; }, { once: true });
    }

    // Back / Forward buttons
    function applyHash() {
        const id = hashId();
        if (id === 'classic') {
            enterClassic({ fromHistory: true });
        } else if (VALID.includes(id)) {
            if (classic) exitClassic({ fromHistory: true });
            if (map() && map().jumpTo) map().jumpTo(id);
            openScroll(id, { fromHistory: true });
        } else if (classic) {
            exitClassic({ fromHistory: true });
        } else if (openId) {
            closeScroll({ fromHistory: true });
        }
    }
    window.addEventListener('popstate', applyHash);

    /* ───────────── project filters + mission modal ───────────── */
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const projectCards = Array.from(document.querySelectorAll('.project-card'));

    filterButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');

            filterButtons.forEach((b) => {
                b.classList.remove('active', 'bg-orange-500/15', 'text-orange-400', 'border-orange-500/40');
                b.classList.add('bg-slate-900', 'text-slate-400', 'border-slate-800');
                b.setAttribute('aria-pressed', 'false');
            });

            btn.classList.remove('bg-slate-900', 'text-slate-400', 'border-slate-800');
            btn.classList.add('active', 'bg-orange-500/15', 'text-orange-400', 'border-orange-500/40');
            btn.setAttribute('aria-pressed', 'true');

            projectCards.forEach((card) => {
                card.classList.toggle('hidden', filter !== 'all' && !card.classList.contains(filter));
            });
        });
    });

    const modal = $('missionModal');
    const closeModalBtn = $('closeModalBtn');
    const modalTitle = $('modalTitle');
    const modalRank = $('modalRank');
    const modalBrief = $('modalBrief');
    const modalStack = $('modalStack');
    const backgroundEls = [header, scrollOverlay, mapHint, mapCanvas].filter(Boolean);
    let modalTrigger = null;

    const isModalOpen = () => !!modal && !modal.classList.contains('hidden');
    const setBackgroundInert = (v) => backgroundEls.forEach((el) => { try { el.inert = v; } catch (e) { /* ignore */ } });

    function openModal(card) {
        if (!modal) return;
        modalTrigger = card;
        modalTitle.textContent = card.getAttribute('data-title') || '';
        modalRank.textContent = card.getAttribute('data-rank') || '';
        modalBrief.textContent = card.getAttribute('data-brief') || '';
        modalStack.textContent = card.getAttribute('data-stack') || '';
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setBackgroundInert(true);
        if (closeModalBtn) closeModalBtn.focus();
    }
    function hideModal() {
        if (!isModalOpen()) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        setBackgroundInert(false);
        const el = modalTrigger;
        modalTrigger = null;
        if (el && document.contains(el)) el.focus({ preventScroll: true });
    }

    // project cards are clickable <div>s: make them real buttons for keyboard + screen-reader users
    projectCards.forEach((card) => {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-haspopup', 'dialog');
        card.addEventListener('click', (e) => { e.stopPropagation(); openModal(card); });
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
        });
    });

    if (closeModalBtn) closeModalBtn.addEventListener('click', hideModal);
    if (modal) {
        modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });
        // keep Tab inside the dialog
        modal.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;
            const items = Array.from(modal.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'))
                .filter((el) => !el.disabled);
            if (!items.length) { e.preventDefault(); return; }
            const first = items[0], last = items[items.length - 1];
            if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
            else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (isModalOpen()) hideModal();
        else if (mobileNavDrawer && !mobileNavDrawer.classList.contains('hidden')) closeMobileNav(true);
        else if (openId && !classic) closeScroll();
    });

   /* ───────────── contact form (JSON AJAX + Copy Email fallback) ───────────── */
    const form = $('contactForm');
    const formStatus = $('formStatus');
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const copyEmailBtn = $('copyEmailBtn');

    function setStatus(state, text) {
        if (!formStatus) return;
        if (!state) { formStatus.removeAttribute('data-state'); formStatus.textContent = ''; return; }
        formStatus.setAttribute('data-state', state);
        formStatus.textContent = text;
    }

    if (form && window.fetch) {
        form.addEventListener('submit', async (e) => {
            let url;
            try { url = new URL(form.action); } catch (err) { return; }
            if (url.hostname !== 'formsubmit.co') return;
            if (!url.pathname.startsWith('/ajax/')) url.pathname = '/ajax' + url.pathname;

            e.preventDefault();

            const fd = new FormData(form);
            if (fd.get('_honey')) return; // silently drop bot submissions

            const name = String(fd.get('name') || '').trim();
            const email = String(fd.get('email') || '').trim();
            const message = String(fd.get('message') || '').trim();

            setStatus('sending', 'Summoning messenger hawk…');
            if (submitBtn) submitBtn.disabled = true;

            const controller = new AbortController();
            const timer = window.setTimeout(() => controller.abort(), 15000);
            try {
                const res = await fetch(url.toString(), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        _replyto: email,
                        message,
                        _subject: fd.get('_subject') || 'New scroll from the portfolio',
                        _template: fd.get('_template') || 'table',
                        _captcha: fd.get('_captcha') || 'false'
                    }),
                    signal: controller.signal
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && String(data.success) === 'true') {
                    form.reset();
                    setStatus('success', 'Scroll dispatched! Thanks for reaching out — I will reply soon.');
                } else {
                    const reason = typeof data.message === 'string' && data.message.trim()
                        ? ` (${data.message.trim()})`
                        : '';
                    setStatus('error', `Scroll could not be delivered${reason}. You can copy my email below instead.`);
                }
            } catch (err) {
                const isTimeout = err && err.name === 'AbortError';
                setStatus('error', isTimeout
                    ? 'Request timed out. Please try again or copy my email below.'
                    : 'Network problem: your scroll was not sent. Please try again or copy my email below.');
            } finally {
                window.clearTimeout(timer);
                if (submitBtn) submitBtn.disabled = false;
            }
        });

        form.addEventListener('input', () => {
            if (formStatus && formStatus.getAttribute('data-state') !== 'sending') setStatus(null);
        });
    }

    if (copyEmailBtn) {
        const defaultCopyLabel = copyEmailBtn.textContent;
        copyEmailBtn.addEventListener('click', async () => {
            const addr = copyEmailBtn.getAttribute('data-email') || 'tl4kusa@gmail.com';
            try {
                await navigator.clipboard.writeText(addr);
                copyEmailBtn.textContent = 'Copied ✓';
            } catch (err) {
                copyEmailBtn.textContent = addr;
            }
            window.setTimeout(() => { copyEmailBtn.textContent = defaultCopyLabel; }, 2200);
        });
    }

    /* ───────────── first load: deep link or remembered Classic view ───────────── */
    const initial = hashId();
    if (initial === 'classic') {
        if (map() && map().skipIntro) map().skipIntro();
        enterClassic({ fromHistory: true });
    } else if (VALID.includes(initial)) {
        if (map() && map().skipIntro) map().skipIntro();
        if (map() && map().jumpTo) map().jumpTo(initial);
        openScroll(initial, { fromHistory: true });
    } else if (readViewPref() === 'classic') {
        if (map() && map().skipIntro) map().skipIntro();
        enterClassic({ fromHistory: true });
    }
});
