/* ==========================================================================
   Alebrijes de Oaxaca · Comportamiento de interfaz
   - Animaciones al hacer scroll
   - Menú móvil
   - Estado activo de navegación
   - Copia de datos bancarios (CLABE)
   - Indicador de desplazamiento
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ------------------------------------------------------------------
       Animaciones al hacer scroll
       ------------------------------------------------------------------ */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in, .fade-in-up');
    if (prefersReducedMotion) {
        animatedElements.forEach(el => el.classList.add('visible'));
    } else {
        animatedElements.forEach(el => observer.observe(el));
    }

    /* ------------------------------------------------------------------
       Menú móvil
       ------------------------------------------------------------------ */
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    if (hamburger && navLinks) {
        const overlay = document.createElement('div');
        overlay.className = 'nav-overlay';
        document.body.appendChild(overlay);

        const toggleMenu = (open) => {
            const willOpen = typeof open === 'boolean' ? open : !navLinks.classList.contains('open');
            hamburger.classList.toggle('active', willOpen);
            navLinks.classList.toggle('open', willOpen);
            overlay.classList.toggle('open', willOpen);
            document.body.classList.toggle('menu-open', willOpen);
            hamburger.setAttribute('aria-expanded', String(willOpen));
            hamburger.setAttribute('aria-label', willOpen ? 'Cerrar menú' : 'Abrir menú');
        };

        hamburger.addEventListener('click', () => toggleMenu());
        overlay.addEventListener('click', () => toggleMenu(false));

        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => toggleMenu(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                toggleMenu(false);
                hamburger.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 860 && navLinks.classList.contains('open')) {
                toggleMenu(false);
            }
        });
    }

    /* ------------------------------------------------------------------
       Estado activo de navegación (según la página actual)
       ------------------------------------------------------------------ */
    const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = (link.getAttribute('href') || '').toLowerCase();
        if (href === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    /* ------------------------------------------------------------------
       Copia de datos bancarios
       ------------------------------------------------------------------ */
    const showCopiedState = (button) => {
        const label = button.querySelector('[data-copy-label]');
        const previous = label ? label.textContent : null;
        button.classList.add('copied');
        if (label) label.textContent = '¡Copiado!';
        window.setTimeout(() => {
            button.classList.remove('copied');
            if (label && previous !== null) label.textContent = previous;
        }, 2500);
    };

    document.querySelectorAll('[data-copy]').forEach(button => {
        button.addEventListener('click', async () => {
            const value = button.getAttribute('data-copy') || '';
            try {
                await navigator.clipboard.writeText(value);
            } catch (error) {
                const helper = document.createElement('textarea');
                helper.value = value;
                helper.setAttribute('readonly', '');
                helper.style.position = 'fixed';
                helper.style.opacity = '0';
                document.body.appendChild(helper);
                helper.select();
                document.execCommand('copy');
                document.body.removeChild(helper);
            }
            showCopiedState(button);
        });
    });

    /* ------------------------------------------------------------------
       Indicador de desplazamiento
       ------------------------------------------------------------------ */
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const hero = document.querySelector('.hero');
            const target = document.querySelector('main section') || document.getElementById('main');
            if (hero && target && hero.contains(target)) {
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            } else if (target) {
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        });
    }
});
