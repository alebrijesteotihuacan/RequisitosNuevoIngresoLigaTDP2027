/* ==========================================================================
   Alebrijes de Teotihuacan · Forces Básicas
   Comportamiento de la interfaz
   1. Revelado al hacer scroll
   2. Menú móvil (drawer)
   3. Estado activo de la navegación
   4. Copia de la CLABE
   5. Desplazamiento suave a secciones
   ========================================================================== */

(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------
       1. Revelado al hacer scroll
       ------------------------------------------------------------------ */
    var animated = document.querySelectorAll('.fade');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        animated.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        animated.forEach(function (el) { observer.observe(el); });
    }

    /* ------------------------------------------------------------------
       2. Menú móvil
       ------------------------------------------------------------------ */
    var hamburger = document.getElementById('hamburger');
    var drawer = document.getElementById('nav-links');
    var overlay = document.getElementById('nav-overlay');

    if (hamburger && drawer) {
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'nav-overlay';
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
        }

        var isOpen = false;
        var drawerQuery = window.matchMedia('(max-width: 860px)');

        /* El panel solo es 'inert' cuando está cerrado en modo cajón;
           en escritorio el menú es visible y debe ser operable. */
        function syncInert() {
            if (drawerQuery.matches && !isOpen) {
                drawer.setAttribute('inert', '');
            } else {
                drawer.removeAttribute('inert');
            }
        }

        function setMenu(open, deferInert) {
            isOpen = open;
            drawer.setAttribute('data-open', String(open));
            hamburger.setAttribute('aria-expanded', String(open));
            hamburger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
            overlay.setAttribute('data-open', String(open));
            document.body.classList.toggle('menu-open', open);

            /* Al cerrar desde un enlace, el inert se aplica despues del clic:
               aplicado durante el clic, cancelaria la navegacion. */
            if (deferInert) {
                window.setTimeout(syncInert, 0);
            } else {
                syncInert();
            }

            if (open) {
                var focusFirst = function () {
                    var first = drawer.querySelector('a, button');
                    if (first) { first.focus(); }
                };

                focusFirst();
                window.setTimeout(focusFirst, 60);
            }
        }

        syncInert();

        hamburger.addEventListener('click', function () { setMenu(!isOpen); });
        overlay.addEventListener('click', function () { setMenu(false); });

        drawer.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setMenu(false, true); });
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && isOpen) {
                setMenu(false);
                hamburger.focus();
            }

            /* Mantener el foco dentro del menú abierto */
            if (event.key === 'Tab' && isOpen) {
                var focusables = drawer.querySelectorAll('a[href], button:not([disabled])');
                if (!focusables.length) { return; }
                var first = focusables[0];
                var last = focusables[focusables.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 860 && isOpen) { setMenu(false); }
            syncInert();
        });

        if (typeof drawerQuery.addEventListener === 'function') {
            drawerQuery.addEventListener('change', syncInert);
        }
    }

    /* ------------------------------------------------------------------
       3. Estado activo de la navegación
       ------------------------------------------------------------------ */
    var path = window.location.pathname.split('/').pop();
    var current = (path || 'index.html').toLowerCase();

    document.querySelectorAll('.nav-link').forEach(function (link) {
        var href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (href && href === current) {
            link.setAttribute('aria-current', 'page');
        }
    });

    /* ------------------------------------------------------------------
       4. Copia de la CLABE
       ------------------------------------------------------------------ */
    function withTimeout(promise, ms) {
        return new Promise(function (resolve, reject) {
            var done = false;
            var timer = window.setTimeout(function () {
                if (!done) { done = true; reject(new Error('timeout')); }
            }, ms);

            promise.then(function (value) {
                if (!done) { done = true; window.clearTimeout(timer); resolve(value); }
            }, function (error) {
                if (!done) { done = true; window.clearTimeout(timer); reject(error); }
            });
        });
    }

    function legacyCopy(text) {
        var helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.top = '0';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        helper.setSelectionRange(0, helper.value.length);

        var ok = false;
        try { ok = document.execCommand('copy'); } catch (error) { ok = false; }

        document.body.removeChild(helper);
        return ok;
    }

    function copyWithClipboard(text) {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
            return Promise.reject(new Error('clipboard no disponible'));
        }
        return withTimeout(navigator.clipboard.writeText(text), 1500);
    }

    document.querySelectorAll('[data-copy]').forEach(function (button) {
        var label = button.querySelector('[data-copy-label]');
        var status = document.querySelector('[data-copy-status]');
        var idle = label ? label.textContent : 'Copiar';

        function announce(message, state) {
            button.setAttribute('data-state', state);
            if (label) { label.textContent = message; }
            if (status) { status.textContent = message === 'Copiar' ? '' : message; }
        }

        button.addEventListener('click', function () {
            var value = button.getAttribute('data-copy') || '';
            if (!value) { return; }

            announce('Copiando…', 'pending');

            copyWithClipboard(value).then(function () {
                announce('¡Copiado!', 'ok');
            }, function () {
                if (legacyCopy(value)) {
                    announce('¡Copiado!', 'ok');
                } else {
                    announce('Selecciona el número', 'error');
                }
            }).then(function () {
                window.setTimeout(function () {
                    button.removeAttribute('data-state');
                    if (label) { label.textContent = idle; }
                    if (status) { status.textContent = ''; }
                }, 2600);
            });
        });
    });

    /* ------------------------------------------------------------------
       5. Desplazamiento suave a secciones internas
       ------------------------------------------------------------------ */
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            var id = link.getAttribute('href');
            if (!id || id === '#') { return; }

            var target = document.querySelector(id);
            if (!target) { return; }

            event.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });

            /* Mover el foco para que el lector de pantalla siga la acción */
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });

            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, '', id);
            }
        });
    });
})();
