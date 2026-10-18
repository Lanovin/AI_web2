/* Lanovín – administrace */
(function () {
    'use strict';

    // Potvrzení nebezpečných akcí
    document.querySelectorAll('[data-confirm]').forEach((el) => {
        const handler = (e) => {
            if (!window.confirm(el.dataset.confirm)) e.preventDefault();
        };
        if (el.tagName === 'FORM') el.addEventListener('submit', handler);
        else el.addEventListener('click', handler);
    });

    // Řazení řádků v tabulce (▲▼)
    document.querySelectorAll('[data-sortable] [data-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const row = btn.closest('tr');
            if (btn.dataset.move === 'up' && row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling);
            if (btn.dataset.move === 'down' && row.nextElementSibling) row.parentNode.insertBefore(row.nextElementSibling, row);
        });
    });

    // Náhled nahrávaného obrázku
    document.querySelectorAll('input[type=file][accept^=image]').forEach((input) => {
        input.addEventListener('change', () => {
            const file = input.files && input.files[0];
            const preview = input.closest('.panel, .img-field')?.querySelector('.img-preview');
            if (!file || !preview) return;
            const url = URL.createObjectURL(file);
            preview.innerHTML = '';
            const img = document.createElement('img');
            img.src = url;
            preview.appendChild(img);
        });
    });
})();
