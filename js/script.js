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

    indicator.style.left = item.offsetLeft + 'px';
    indicator.style.width = item.offsetWidth + 'px';
}

function initIndicator() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.liquid-nav__link[href]');
    let active = null;

    links.forEach((link) => {
        const item = link.closest('.liquid-nav__item');
        const matchesPage = link.getAttribute('href').split('/').pop() === currentPage;
        if (!item) return;

        item.classList.remove('pre-active', 'active');
        link.removeAttribute('aria-current');
        if (matchesPage) {
            item.classList.add('active');
            link.setAttribute('aria-current', 'page');
            active = item;
        }
    });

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
    if (active && indicator) {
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

const affiliateForm = document.querySelector('#affiliate-form');

if (affiliateForm) {
    const accountsKey = 'affiliateAccounts';
    const currentAccountKey = 'affiliateCurrentAccount';
    const modeButtons = document.querySelectorAll('[data-auth-mode]');
    const nameField = affiliateForm.querySelector('[data-register-field]');
    const nameInput = affiliateForm.querySelector('#affiliate-name');
    const emailInput = affiliateForm.querySelector('#affiliate-email');
    const passwordInput = affiliateForm.querySelector('#affiliate-password');
    const passwordHint = affiliateForm.querySelector('[data-password-hint]');
    const passwordToggle = affiliateForm.querySelector('[data-password-toggle]');
    const title = document.querySelector('#form-title');
    const description = document.querySelector('#form-description');
    const submitButton = document.querySelector('#auth-submit');
    const status = document.querySelector('#affiliate-status');
    const logoutButton = document.querySelector('[data-auth-logout]');
    let authMode = 'register';

    function showAuthStatus(tone, message) {
        status.className = `affiliate-status alert alert-${tone} mt-3 mb-0`;
        status.textContent = message;
    }

    function setAuthMode(mode) {
        authMode = mode;
        const registering = mode === 'register';
        nameField.hidden = !registering;
        nameInput.required = registering;
        nameInput.disabled = !registering;
        nameInput.autocomplete = registering ? 'name' : 'off';
        passwordInput.autocomplete = registering ? 'new-password' : 'current-password';
        passwordInput.value = '';
        passwordInput.type = 'password';
        passwordToggle.setAttribute('aria-pressed', 'false');
        passwordToggle.setAttribute('aria-label', 'Mostrar senha');
        passwordToggle.querySelector('i').className = 'fa-regular fa-eye';
        passwordInput.minLength = 6;
        passwordHint.textContent = registering ?
            'A senha deve ter pelo menos 6 caracteres.' :
            'Digite a mesma senha usada no cadastro.';
        title.textContent = registering ? 'Crie sua conta' : 'Acesse sua conta';
        description.textContent = registering ?
            'Preencha seus dados para se afiliar.' :
            'Informe o e-mail e a senha usados no cadastro neste navegador.';
        submitButton.innerHTML = registering ?
            '<i class="fa-solid fa-user-plus me-2" aria-hidden="true"></i>Criar conta de afiliado' :
            '<i class="fa-solid fa-right-to-bracket me-2" aria-hidden="true"></i>Entrar';
        modeButtons.forEach((button) => {
            const selected = button.dataset.authMode === mode;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        status.className = 'affiliate-status mt-3';
        status.textContent = '';
    }

    modeButtons.forEach((button) => {
        button.addEventListener('click', () => setAuthMode(button.dataset.authMode));
    });

    passwordToggle.addEventListener('click', () => {
        const isVisible = passwordInput.type === 'text';
        passwordInput.type = isVisible ? 'password' : 'text';
        passwordToggle.setAttribute('aria-pressed', String(!isVisible));
        passwordToggle.setAttribute('aria-label', isVisible ? 'Mostrar senha' : 'Ocultar senha');
        passwordToggle.querySelector('i').className = isVisible ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
    });

    function readAccounts() {
        try {
            const accounts = JSON.parse(localStorage.getItem(accountsKey) || '[]');
            return Array.isArray(accounts) ? accounts : [];
        } catch {
            return [];
        }
    }

    function showSignedInAccount(email) {
        const account = readAccounts().find((savedAccount) => savedAccount.email === email);
        if (!account) {
            localStorage.removeItem(currentAccountKey);
            logoutButton.hidden = true;
            return;
        }

        logoutButton.hidden = false;
        showAuthStatus('success', `Você está conectado como ${account.name} (${account.email}).`);
    }

    const savedEmail = localStorage.getItem(currentAccountKey);
    if (savedEmail) showSignedInAccount(savedEmail);

    affiliateForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!affiliateForm.reportValidity()) return;

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const accounts = readAccounts();

        if (authMode === 'register') {
            if (accounts.some((account) => account.email === email)) {
                showAuthStatus('warning', 'Já existe uma conta com este e-mail. Selecione “Já sou afiliado” para entrar.');
                return;
            }

            const account = { name: nameInput.value.trim(), email, password };
            try {
                localStorage.setItem(accountsKey, JSON.stringify([...accounts, account]));
                localStorage.setItem(currentAccountKey, email);
            } catch {
                showAuthStatus('warning', 'Não foi possível salvar a conta. Verifique se o armazenamento do navegador está habilitado.');
                return;
            }
            showAuthStatus('success', `Conta criada e conectada como ${account.name}.`);
            logoutButton.hidden = false;
            affiliateForm.reset();
            return;
        }

        const account = accounts.find((savedAccount) => savedAccount.email === email);
        if (!account || account.password !== password) {
            showAuthStatus('warning', 'E-mail ou senha incorretos. Confira os dados ou crie uma conta primeiro.');
            return;
        }

        try {
            localStorage.setItem(currentAccountKey, email);
        } catch {
            showAuthStatus('warning', 'Não foi possível manter a sessão neste navegador.');
            return;
        }
        showAuthStatus('success', `Login realizado. Bem-vindo(a), ${account.name}!`);
        logoutButton.hidden = false;
        affiliateForm.reset();
    });

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem(currentAccountKey);
        logoutButton.hidden = true;
        setAuthMode('register');
        showAuthStatus('info', 'Você saiu da conta. Seus dados continuam salvos neste navegador.');
    });

    document.querySelector('[data-go-back]').addEventListener('click', () => {
        if (window.history.length > 1) window.history.back();
        else window.location.href = 'index.html';
    });
}

initIndicator();