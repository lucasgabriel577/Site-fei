const navList = document.querySelector('.liquid-nav__list');
const navItems = document.querySelectorAll('.liquid-nav__item');
const indicator = document.querySelector('.liquid-nav__indicator');
const themeButton = document.querySelector('.theme-toggle');

function showNotification(container, tone, title, message) {
    if (!container) return;

    container.innerHTML = `
        <div class="card notif toast-notification ${tone} shadow-sm" role="status">
            <div class="card-body d-flex align-items-start">
                <span class="ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                </span>
                <div class="min-w-0">
                    <h3 class="card-title"></h3>
                    <p class="card-text mb-0"></p>
                </div>
                <button type="button" class="btn-close" aria-label="Fechar notificação"></button>
            </div>
        </div>`;

    const notification = container.querySelector('.notif');
    notification.querySelector('.card-title').textContent = title;
    notification.querySelector('.card-text').textContent = message;
    notification.querySelector('.btn-close').addEventListener('click', () => notification.remove());
}

function moveIndicator(item) {
    if (!indicator || !item || !navList) return;

    const listRect = navList.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    indicator.style.left = (itemRect.left - listRect.left) + 'px';
    indicator.style.width = itemRect.width + 'px';
}

function initIndicator() {
    const active = document.querySelector('.liquid-nav__item.pre-active, .liquid-nav__item.active');
    if (!indicator || !active) return;

    indicator.style.transition = 'none';
    moveIndicator(active);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            indicator.style.transition = '';
        });
    });
}

navItems.forEach((item) => {
    item.addEventListener('click', () => {
        const themeItem = themeButton && themeButton.closest('.liquid-nav__item');

        if (item === themeItem) return;

        navItems.forEach((n) => n.classList.remove('pre-active', 'active', 'is-clicking'));

        item.classList.add('active', 'is-clicking');
        item.addEventListener('animationend', () => {
            item.classList.remove('is-clicking');
        }, { once: true });

        moveIndicator(item);
    });
});

window.addEventListener('resize', () => {
    const active = document.querySelector('.liquid-nav__item.pre-active, .liquid-nav__item.active');
    if (active) {
        indicator.style.transition = 'none';
        moveIndicator(active);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => { indicator.style.transition = ''; });
        });
    }
});

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    const icon = themeButton && themeButton.querySelector('.liquid-nav__icon i');
    if (icon) icon.className = 'fa-solid fa-moon';
}

if (themeButton) {
    themeButton.addEventListener('click', (e) => {
        e.stopPropagation();
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');

        const icon = themeButton.querySelector('.liquid-nav__icon i');
        if (icon) icon.className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    });
}

const contactForm = document.querySelector('#contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const name = formData.get('nome').trim();
        const email = formData.get('email').trim();
        const subject = formData.get('assunto');
        const message = formData.get('mensagem').trim();
        const emailSubject = `Contato pelo site: ${subject}`;
        const emailBody = `Nome: ${name}\nEmail: ${email}\n\nMensagem:\n${message}`;
        const mailtoLink = `mailto:lucasgabrielferraz182@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

        showNotification(
            document.querySelector('#contact-form-status'),
            'info',
            'Abrindo seu e-mail',
            'Seu aplicativo de e-mail será aberto para você enviar a mensagem.'
        );

        window.location.href = mailtoLink;
    });
}

const visitForm = document.querySelector('#visit-form');

if (visitForm) {
    const visitDate = visitForm.querySelector('#visit-date');
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);

    visitDate.min = localToday;

    visitForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(visitForm);
        const name = formData.get('nome').trim();
        const email = formData.get('email').trim();
        const date = formData.get('data');
        const time = formData.get('horario');
        const guests = formData.get('visitantes');
        const notes = formData.get('observacoes').trim() || 'Nenhuma';
        const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR');
        const emailSubject = 'Solicitação de agendamento de visita';
        const emailBody = [
            `Nome: ${name}`,
            `Email: ${email}`,
            `Data desejada: ${formattedDate}`,
            `Horário desejado: ${time}`,
            `Número de visitantes: ${guests}`,
            `Observações: ${notes}`
        ].join('\n');
        const mailtoLink = `mailto:lucasgabrielferraz182@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

        showNotification(
            document.querySelector('#visit-form-status'),
            'ok',
            'Solicitação pronta',
            `Vamos abrir seu aplicativo de e-mail com os dados da visita em ${formattedDate}, às ${time}. O agendamento depende de confirmação.`
        );

        window.location.href = mailtoLink;
    });
}

initIndicator();
