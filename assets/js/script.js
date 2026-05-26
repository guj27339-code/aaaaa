const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];

const state = {
  currentPlan: null,
  planName: 'Pro beta',
};

const rub = (n) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const clean = (value) => String(value || '').trim();

function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));
}

function initNav() {
  const burger = $('.burger');
  const menu = $('.mobile-menu');
  burger?.addEventListener('click', () => menu.classList.toggle('open'));
  $$('[data-scroll-to]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth' }));
  });
}

function initTabs() {
  $$('.side-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.side-link').forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      $$('.panel-tab').forEach((tab) => tab.classList.remove('active'));
      $(`#tab-${btn.dataset.tab}`)?.classList.add('active');
    });
  });
}

function pickFormatAdvice(format, revenue) {
  if (format === 'Самозанятость') {
    return revenue > 200000
      ? 'НПД удобен для теста, но при росте выручки заранее проверь лимиты и подготовь переход на ИП.'
      : 'Для первого теста подойдёт НПД: быстро, без сложной отчётности, удобно для услуг.';
  }
  if (format === 'ИП') return 'ИП подходит, если нужны договоры с компаниями, сотрудники, расчётный счёт и масштабирование.';
  if (format === 'ООО') return 'ООО стоит выбирать, если есть партнёры, инвестиции, высокая ответственность или B2B-контракты.';
  return 'Начни с проверки: есть ли физлица/юрлица среди клиентов, нужен ли штат, какие обороты ожидаются.';
}

function buildPlan(data) {
  const revenue = Number(data.revenue || 0);
  const budget = Number(data.budget || 0);
  const idea = clean(data.idea) || 'новый бизнес';
  const city = clean(data.city) || 'ваш город';
  const problem = clean(data.problem) || 'нет ясного плана запуска';
  const formatAdvice = pickFormatAdvice(data.format, revenue);
  const launchDays = budget > 80000 ? 10 : 14;
  const firstChannel = idea.toLowerCase().includes('коф') || idea.toLowerCase().includes('лавк') || idea.toLowerCase().includes('магаз')
    ? '2ГИС, Яндекс Карты, локальные сообщества, витрина и листовки рядом с точкой'
    : 'лендинг, соцсети, личные сообщения, портфолио, первые бесплатные консультации';

  return {
    idea, city, format: data.format, revenue, budget, problem, launchDays, formatAdvice, firstChannel,
    steps: [
      `Сформулировать оффер: что именно продаёт проект «${idea}», кому и какой результат даёт.`,
      `Проверить спрос в городе: ${city}. Собрать 15–20 коротких интервью или заявок.`,
      `Выбрать формат деятельности. ${formatAdvice}`,
      'Собрать минимальный пакет: описание услуги/товара, цена, условия оплаты, простая оферта или договор.',
      `Запустить первый канал продаж: ${firstChannel}.`,
      'Посчитать unit‑экономику: цена, себестоимость, реклама, маржа, точка безубыточности.',
      `Через ${launchDays} дней оценить метрики: заявки, конверсия, средний чек, повторные обращения.`
    ],
    risks: [
      'Ошибка с выбором режима налогообложения',
      'Слишком широкий клиентский сегмент',
      'Нет проверенного канала привлечения',
      'Не учтены регулярные расходы'
    ],
    docs: [
      'Паспорт / ИНН для регистрации',
      'ОКВЭД или описание деятельности',
      'Шаблон договора или оферты',
      'Политика обработки персональных данных при сборе заявок',
      'Финансовая таблица на 3 месяца'
    ]
  };
}

function renderPlan(plan) {
  $('#planOutput').innerHTML = `
    <div class="plan-grid">
      <article class="plan-card">
        <h3>Дорожная карта на ${plan.launchDays} дней</h3>
        <ol class="steps">${plan.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
      </article>
      <article class="plan-card">
        <h3>Профиль проекта</h3>
        <p><b>Идея:</b> ${plan.idea}</p>
        <p><b>Город:</b> ${plan.city}</p>
        <p><b>Формат:</b> ${plan.format}</p>
        <p><b>Главная проблема:</b> ${plan.problem}</p>
        <div class="pill-row">${plan.risks.map((risk) => `<span class="pill">${risk}</span>`).join('')}</div>
        <h3 style="margin-top:20px">Что подготовить</h3>
        <ul>${plan.docs.map((doc) => `<li>${doc}</li>`).join('')}</ul>
      </article>
    </div>`;
}

function initWizard() {
  const form = $('#businessForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    state.currentPlan = buildPlan(data);
    localStorage.setItem('bn_current_plan', JSON.stringify(state.currentPlan));
    renderPlan(state.currentPlan);
  });

  $('#saveProjectBtn')?.addEventListener('click', () => {
    if (!state.currentPlan) {
      form?.requestSubmit();
      return;
    }
    const saved = JSON.parse(localStorage.getItem('bn_projects') || '[]');
    saved.push({ ...state.currentPlan, savedAt: new Date().toISOString() });
    localStorage.setItem('bn_projects', JSON.stringify(saved));
    toast('Проект сохранён в браузере.');
  });

  const savedPlan = localStorage.getItem('bn_current_plan');
  if (savedPlan) {
    try { state.currentPlan = JSON.parse(savedPlan); renderPlan(state.currentPlan); } catch {}
  }
}

function initTaxCalc() {
  const calc = () => {
    const revenue = Number($('#taxRevenue').value || 0);
    const costs = Number($('#taxCosts').value || 0);
    const mode = $('#taxMode').value;
    let tax = 0;
    let title = '';
    let comment = '';

    if (mode === 'npd4') { tax = revenue * 0.04; title = 'НПД 4%'; comment = 'Для расчётов с физлицами. Подходит для простого теста услуг.'; }
    if (mode === 'npd6') { tax = revenue * 0.06; title = 'НПД 6%'; comment = 'Для расчётов с юрлицами. Удобно без сложной отчётности.'; }
    if (mode === 'usn6') { tax = revenue * 0.06; title = 'УСН 6%'; comment = 'Часто выбирают при небольших расходах и регулярных продажах.'; }
    if (mode === 'usn15') { tax = Math.max((revenue - costs) * 0.15, revenue * 0.01); title = 'УСН 15%'; comment = 'Может быть выгоднее, если расходы существенные и подтверждаются документами.'; }

    const net = revenue - costs - tax;
    $('#taxResult').innerHTML = `
      <h3>${title}: учебная оценка</h3>
      <p>${comment}</p>
      <div class="unit-output" style="margin-top:16px">
        <div class="unit-card"><span>Налог</span><br><b>${rub(tax)}</b></div>
        <div class="unit-card"><span>Прибыль после расходов</span><br><b>${rub(net)}</b></div>
        <div class="unit-card"><span>Доля налога</span><br><b>${revenue ? Math.round((tax / revenue) * 100) : 0}%</b></div>
        <div class="unit-card"><span>Запас денег</span><br><b>${net > 0 ? 'есть' : 'риск'}</b></div>
      </div>`;
  };
  $('#calcTaxBtn')?.addEventListener('click', calc);
  calc();
}

function initUnitCalc() {
  const calc = () => {
    const price = Number($('#price').value || 0);
    const cost = Number($('#cost').value || 0);
    const cac = Number($('#cac').value || 0);
    const orders = Number($('#orders').value || 1);
    const gross = price - cost;
    const ltv = gross * orders;
    const profit = ltv - cac;
    const margin = price ? (gross / price) * 100 : 0;
    const payback = profit > 0 ? 'окупается' : 'не окупается';
    $('#unitOutput').innerHTML = `
      <div class="unit-card"><span>Маржа с продажи</span><br><b>${rub(gross)}</b><p class="small-note">${Math.round(margin)}% от цены</p></div>
      <div class="unit-card"><span>LTV по марже</span><br><b>${rub(ltv)}</b><p class="small-note">с учётом повторов</p></div>
      <div class="unit-card"><span>Прибыль на клиента</span><br><b>${rub(profit)}</b><p class="small-note">после рекламы</p></div>
      <div class="unit-card"><span>Вывод</span><br><b>${payback}</b><p class="small-note">${profit > 0 ? 'можно масштабировать тест' : 'нужно снизить CAC или поднять цену'}</p></div>`;
    $('#heroProfit').textContent = `${profit >= 0 ? '+' : ''}${rub(profit)}`;
  };
  $('#unitBtn')?.addEventListener('click', calc);
  calc();
}

const localBrain = [
  { keys: ['ип', 'самозан', 'нпд', 'ооо', 'форма'], text: 'Для первого теста услуг часто проще НПД. Если нужны сотрудники, B2B‑договоры, расчётный счёт и масштабирование — смотри ИП. ООО лучше, когда есть партнёры, инвестиции или нужно разделить ответственность.' },
  { keys: ['налог', 'усн', 'платеж'], text: 'Начни с оценки режима: НПД 4/6% для простых услуг, УСН 6% при небольших расходах, УСН 15% при заметных подтверждённых расходах. В калькуляторе выше можно прикинуть нагрузку.' },
  { keys: ['клиент', 'продаж', 'маркет', 'реклама'], text: 'Первый канал продаж лучше выбирать там, где уже есть аудитория: личные контакты, локальные карты, соцсети, портфолио, партнёрства. Цель MVP — не идеальный бренд, а первые заявки и обратная связь.' },
  { keys: ['документ', 'договор', 'оферта', 'персональн'], text: 'Минимально подготовь: описание услуги, цену, условия оплаты/возврата, шаблон договора или оферты, политику обработки данных для форм заявок, таблицу доходов и расходов.' },
  { keys: ['кофе', 'магазин', 'лавк', 'точк'], text: 'Для офлайн‑точки сначала проверь трафик и аренду: посчитай средний чек, количество покупателей в день, маржу и точку безубыточности. Обязательно добавь карточки в картах и локальные отзывы.' },
  { keys: ['дизайн', 'фриланс', 'портфолио'], text: 'Для фриланс‑услуг начни с упаковки: 3 тарифа, портфолио, кейсы до/после, простая заявка, договор/оферта. Основная метрика — стоимость заявки и конверсия в оплату.' }
];

function localAIReply(message) {
  const lower = message.toLowerCase();
  const found = localBrain.find((item) => item.keys.some((key) => lower.includes(key)));
  if (found) return found.text;
  if (state.currentPlan) {
    return `По твоему проекту «${state.currentPlan.idea}» я бы начал с проверки спроса: 15 коротких интервью, 1 простой оффер, 1 канал продаж и расчёт маржи. Главный риск: ${state.currentPlan.risks[0].toLowerCase()}.`;
  }
  return 'Сначала опиши идею, город, примерную выручку и главную сложность. После этого я предложу формат запуска, первые документы, канал продаж и метрики для проверки.';
}

async function proxyAIReply(message) {
  const endpoint = localStorage.getItem('bn_ai_endpoint');
  if (!endpoint) return localAIReply(message);
  const context = state.currentPlan ? `Текущий проект пользователя: ${JSON.stringify(state.currentPlan)}` : 'Проект ещё не заполнен.';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, context, product: 'Бизнес-Навигатор' })
  });
  if (!response.ok) throw new Error('AI proxy не ответил');
  const data = await response.json();
  return data.answer || data.text || localAIReply(message);
}

function addMessage(text, role) {
  const box = $('#chatBox');
  const msg = document.createElement('div');
  msg.className = `msg ${role}`;
  msg.textContent = text;
  box.appendChild(msg);
  box.scrollTop = box.scrollHeight;
}

function initChat() {
  $('#chatForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#chatInput');
    const text = clean(input.value);
    if (!text) return;
    input.value = '';
    addMessage(text, 'user');
    addMessage('Думаю…', 'bot');
    const pending = $('#chatBox .msg.bot:last-child');
    try {
      pending.textContent = await proxyAIReply(text);
    } catch (err) {
      pending.textContent = `${localAIReply(text)}\n\nРеальный AI endpoint сейчас недоступен, поэтому включён демо‑режим.`;
    }
  });

  $$('[data-open-chat]').forEach((btn) => btn.addEventListener('click', () => {
    document.getElementById('wizard')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.querySelector('[data-tab="assistant"]')?.click(), 450);
  }));
}

function initBetaAndPayment() {
  $('#betaForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const lead = Object.fromEntries(new FormData(e.currentTarget).entries());
    const leads = JSON.parse(localStorage.getItem('bn_beta_leads') || '[]');
    leads.push({ ...lead, createdAt: new Date().toISOString() });
    localStorage.setItem('bn_beta_leads', JSON.stringify(leads));
    $('#betaStatus').textContent = 'Заявка сохранена. В реальном запуске она уйдёт в CRM или таблицу.';
    e.currentTarget.reset();
  });

  const modal = $('#paymentModal');
  $$('[data-open-payment]').forEach((btn) => btn.addEventListener('click', () => {
    const plan = btn.dataset.openPayment;
    state.planName = plan === 'mentor' ? 'Mentor' : 'Pro beta';
    $('#paymentTitle').textContent = `Оплата ${state.planName}`;
    $('#paymentStatus').textContent = '';
    modal?.showModal();
  }));

  $$('[data-open-beta]').forEach((btn) => btn.addEventListener('click', () => document.querySelector('.beta-strip')?.scrollIntoView({ behavior: 'smooth' })));

  $('#paymentForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const payment = Object.fromEntries(new FormData(e.currentTarget).entries());
    const payments = JSON.parse(localStorage.getItem('bn_test_payments') || '[]');
    payments.push({ plan: state.planName, email: payment.email, name: payment.name, status: 'test_success', createdAt: new Date().toISOString() });
    localStorage.setItem('bn_test_payments', JSON.stringify(payments));
    $('#paymentStatus').textContent = 'Тестовая оплата прошла успешно. Деньги не списаны.';
    setTimeout(() => modal?.close(), 1200);
  });
}

function initAISettings() {
  const modal = $('#aiModal');
  $('#aiSettingsBtn')?.addEventListener('click', () => {
    $('#aiEndpoint').value = localStorage.getItem('bn_ai_endpoint') || '';
    modal?.showModal();
  });
  $('#aiConfigForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const endpoint = clean($('#aiEndpoint').value);
    if (endpoint) localStorage.setItem('bn_ai_endpoint', endpoint);
    modal?.close();
    toast('AI endpoint сохранён.');
  });
  $('#resetAI')?.addEventListener('click', () => {
    localStorage.removeItem('bn_ai_endpoint');
    $('#aiEndpoint').value = '';
    toast('Включён демо‑режим ассистента.');
  });
}

function initAccordion() {
  $$('.acc-head').forEach((head) => {
    head.addEventListener('click', () => {
      const body = head.nextElementSibling;
      body.classList.toggle('open');
      head.querySelector('span').textContent = body.classList.contains('open') ? '−' : '+';
    });
  });
}

function initChecklist() {
  $('#exportChecklist')?.addEventListener('click', () => {
    const lines = $$('#docsChecklist label').map((label, index) => `${index + 1}. ${label.textContent.trim()}`).join('\n');
    const blob = new Blob([`Чек-лист Бизнес-Навигатора\n\n${lines}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'business-navigator-checklist.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
}

function toast(text) {
  let item = $('.toast');
  if (!item) {
    item = document.createElement('div');
    item.className = 'toast';
    item.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:#1f2723;color:white;padding:14px 18px;border-radius:999px;box-shadow:0 18px 34px rgba(0,0,0,.2);font-weight:750;';
    document.body.appendChild(item);
  }
  item.textContent = text;
  item.animate([{ opacity: 0, transform: 'translate(-50%, 10px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 200, fill: 'forwards' });
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => item.remove(), 2300);
}

function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
  }
}

initReveal();
initNav();
initTabs();
initWizard();
initTaxCalc();
initUnitCalc();
initChat();
initBetaAndPayment();
initAISettings();
initAccordion();
initChecklist();
initServiceWorker();
