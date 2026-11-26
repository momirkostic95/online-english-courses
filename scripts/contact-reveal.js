// Skriveni kontakt podaci: telefon i email nisu u HTML-u u čitljivom obliku
// (base64 obrnutog stringa u data-v), pa ih jednostavni botovi ne mogu pokupiti.
// Klik na bilo koji skriveni kontakt otkriva SVA pojavljivanja odjednom.
document.addEventListener('DOMContentLoaded', function () {

    function decode(value) {
        return atob(value).split('').reverse().join('');
    }

    function formatPhone(phone) {
        // +381638243438 -> +381 63 824 3438
        const m = phone.match(/^(\+\d{3})(\d{2})(\d{3})(\d+)$/);
        return m ? m.slice(1).join(' ') : phone;
    }

    function buildElement(btn) {
        const kind = btn.dataset.kind;
        const value = decode(btn.dataset.v);
        const label = kind === 'phone' ? formatPhone(value) : value;

        let el;
        if (btn.dataset.render === 'link') {
            el = document.createElement('a');
            el.href = (kind === 'phone' ? 'tel:' : 'mailto:') + value;
        } else {
            el = document.createElement('span');
            el.tabIndex = -1; // da bi mogao da primi fokus posle otkrivanja
        }
        el.textContent = label;
        el.className = 'contact-revealed';
        return el;
    }

    function revealAll(clickedBtn) {
        const buttons = document.querySelectorAll('.contact-reveal');
        let focusTarget = null;

        buttons.forEach(function (btn) {
            const el = buildElement(btn);
            if (btn === clickedBtn) focusTarget = el;
            btn.replaceWith(el);
        });

        if (focusTarget) focusTarget.focus();

        // Top bar može promeniti visinu (prelom teksta na mobilnom)
        if (typeof adjustNavbarOffset === 'function') adjustNavbarOffset();

        if (typeof gtag === 'function') {
            gtag('event', clickedBtn.dataset.kind === 'phone' ? 'reveal_phone' : 'reveal_email', {
                'event_category': 'Click',
                'event_label': clickedBtn.closest('#topBar') ? 'Top bar' : 'Kontakt sekcija'
            });
        }
    }

    document.querySelectorAll('.contact-reveal').forEach(function (btn) {
        btn.addEventListener('click', function () { revealAll(btn); });
    });
});
