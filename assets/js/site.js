/* Lanovín – skripty veřejného webu */
(function () {
    'use strict';
    document.documentElement.classList.add('js');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Mobilní menu ---------- */
    const toggle = document.querySelector('[data-menu-toggle]');
    const nav = document.getElementById('menu');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(open));
        });
        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !toggle.contains(e.target) && nav.classList.contains('open')) {
                nav.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ---------- Odhalování při scrollu ---------- */
    const reveals = document.querySelectorAll('.reveal, .cellar-photo');
    if ('IntersectionObserver' in window && !reduced) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        reveals.forEach((el) => io.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('in'));
    }

    /* ---------- Hero: fotka se rozevře při scrollu, vína naskočí zespodu ----------
       Dokud je fotka zavřená, je stránka zamčená přes CSS (html.hero-locked).
       Díky tomu můžou být všechny posluchače pasivní a nic nebrzdí vykreslování. */
    const hero = document.querySelector('[data-hero]');
    if (hero) {
        const html = document.documentElement;
        const UNLOCK_AFTER = 480;   // ms – po této době se stránka zase posouvá
        let open = hero.classList.contains('is-open');
        let busy = false;
        let touchY = null;
        let timer = 0;

        const lock = (on) => html.classList.toggle('hero-locked', on);

        const openHero = () => {
            if (open) return;
            open = true;
            busy = true;
            hero.classList.add('is-open');
            clearTimeout(timer);
            timer = setTimeout(() => { busy = false; lock(false); }, reduced ? 0 : UNLOCK_AFTER);
        };

        const closeHero = () => {
            if (!open || busy || window.scrollY > 2) return;
            open = false;
            hero.classList.remove('is-open');
            lock(true);
        };

        if (open || reduced) {
            openHero();
            busy = false;
            lock(false);
        } else if (window.scrollY > 40) {
            hero.classList.add('is-open');
            open = true;
        } else {
            lock(true);
        }

        window.addEventListener('wheel', (e) => {
            if (!open) { openHero(); return; }
            if (!busy && e.deltaY < -8 && window.scrollY <= 0) closeHero();
        }, { passive: true });

        window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            if (touchY === null) return;
            const dy = touchY - e.touches[0].clientY;
            if (!open) { if (dy > 5) openHero(); return; }
            if (!busy && dy < -24 && window.scrollY <= 0) closeHero();
        }, { passive: true });

        window.addEventListener('keydown', (e) => {
            if (open) return;
            if (['ArrowDown', 'PageDown', ' ', 'End', 'Enter'].includes(e.key)) { e.preventDefault(); openHero(); }
        });

        hero.querySelector('[data-hero-open]')?.addEventListener('click', openHero);
        // Pojistka: kdyby se zamčení stránky někde zaseklo, odemkni ho při odchodu z úvodu
        window.addEventListener('pagehide', () => lock(false));
    }

    /* ---------- Počet lahví (+/−) ---------- */
    document.querySelectorAll('[data-qty]').forEach((box) => {
        const input = box.querySelector('input');
        const clamp = (v) => Math.max(Number(input.min || 0), Math.min(Number(input.max || 99), v));
        box.querySelector('[data-qty-minus]')?.addEventListener('click', () => { input.value = clamp((Number(input.value) || 0) - 1); input.dispatchEvent(new Event('change', { bubbles: true })); });
        box.querySelector('[data-qty-plus]')?.addEventListener('click', () => { input.value = clamp((Number(input.value) || 0) + 1); input.dispatchEvent(new Event('change', { bubbles: true })); });
    });
    // V košíku po změně množství rovnou přepočítat
    const cartForm = document.querySelector('.cart-grid');
    if (cartForm) {
        let t;
        cartForm.querySelectorAll('.qty input').forEach((i) => i.addEventListener('change', () => { clearTimeout(t); t = setTimeout(() => cartForm.requestSubmit(), 250); }));
    }

    /* ---------- Pokladna: doprava vs. osobní odběr ---------- */
    const shippingRadios = document.querySelectorAll('[data-shipping]');
    if (shippingRadios.length) {
        const address = document.querySelector('[data-address]');
        const costEl = document.querySelector('[data-shipping-cost]');
        const totalEl = document.querySelector('[data-total]');
        const subtotal = Number(totalEl?.dataset.subtotal || 0);
        const money = (n) => n.toLocaleString('cs-CZ') + ' Kč';
        const update = () => {
            const sel = document.querySelector('[data-shipping]:checked');
            const cost = Number(sel?.dataset.cost || 0);
            const pickup = sel?.value === 'pickup';
            if (address) {
                address.classList.toggle('hidden', pickup);
                address.querySelectorAll('input').forEach((i) => { i.required = !pickup; });
            }
            if (costEl) costEl.textContent = cost === 0 ? 'zdarma' : money(cost);
            if (totalEl) totalEl.textContent = money(subtotal + cost);
        };
        shippingRadios.forEach((r) => r.addEventListener('change', update));
        update();
    }

    /* ---------- Lightbox galerie ---------- */
    const links = Array.from(document.querySelectorAll('[data-lightbox]'));
    if (links.length) {
        const box = document.createElement('div');
        box.className = 'lightbox';
        box.hidden = true;
        box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Zavřít">×</button>'
            + '<button class="lightbox-nav prev" type="button" aria-label="Předchozí">‹</button>'
            + '<figure><img src="" alt=""><figcaption></figcaption></figure>'
            + '<button class="lightbox-nav next" type="button" aria-label="Další">›</button>';
        document.body.appendChild(box);
        const img = box.querySelector('img');
        const cap = box.querySelector('figcaption');
        let idx = 0;
        const show = (i) => {
            idx = (i + links.length) % links.length;
            img.src = links[idx].getAttribute('href');
            img.alt = links[idx].dataset.caption || '';
            cap.textContent = links[idx].dataset.caption || '';
            box.hidden = false;
            document.body.style.overflow = 'hidden';
        };
        const hide = () => { box.hidden = true; document.body.style.overflow = ''; };
        links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); show(i); }));
        box.querySelector('.lightbox-close').addEventListener('click', hide);
        box.querySelector('.prev').addEventListener('click', () => show(idx - 1));
        box.querySelector('.next').addEventListener('click', () => show(idx + 1));
        box.addEventListener('click', (e) => { if (e.target === box) hide(); });
        document.addEventListener('keydown', (e) => {
            if (box.hidden) return;
            if (e.key === 'Escape') hide();
            if (e.key === 'ArrowLeft') show(idx - 1);
            if (e.key === 'ArrowRight') show(idx + 1);
        });
    }
})();
