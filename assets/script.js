document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. CONFIGURAÇÕES GLOBAIS (EDITE AQUI QUANDO PRECISAR)
     ========================================================= */

  // >>> ONDE COLOCAR O LINK DA PLANILHA DO GOOGLE SHEETS <<<
  // 1. No Google Sheets: Arquivo > Compartilhar > Publicar na web
  // 2. Escolha apenas a aba "Agenda Site" e o formato "Valores separados por vírgula (.csv)"
  // 3. Cole a URL gerada entre as aspas abaixo:
  const AGENDA_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSx4ndZIGvBPi-VcSI3geNUKsxmLILaWE8xTMB-PvK6lD3akELpgNvxakbdc0KGNnyA-_tBwWVt2bQ1/pub?gid=0&single=true&output=csv';

  const CARD_HOVER_CONFIG = {
    selector: '.interactive-card',
    liftY: '-8px',
    scale: '1.015',
    activeClass: 'is-hovered'
  };

  const WHATSAPP_CONFIG = {
    phone: '5571981053996', 
    defaultMessage:
      'Olá, Malu! Vim pelo site do Reforço de Biomedicina e gostaria de agendar uma aula.'
  };

  /* =========================================================
     2. ANIMAÇÃO ONHOVER NOS CARDS DO SITE
     ========================================================= */
  const interactiveCards = document.querySelectorAll(CARD_HOVER_CONFIG.selector);

  function applyCardHover(card) {
    card.classList.add(CARD_HOVER_CONFIG.activeClass);
    card.style.transform = `translateY(${CARD_HOVER_CONFIG.liftY}) scale(${CARD_HOVER_CONFIG.scale})`;
  }

  function resetCardHover(card) {
    card.classList.remove(CARD_HOVER_CONFIG.activeClass);
    card.style.transform = 'translateY(0) scale(1)';
  }

  interactiveCards.forEach((card) => {
    card.addEventListener('mouseenter', () => applyCardHover(card));
    card.addEventListener('mouseleave', () => resetCardHover(card));

    // Suporte tátil para dispositivos mobile
    card.addEventListener('touchstart', () => applyCardHover(card), { passive: true });
    card.addEventListener('touchend', () => {
      setTimeout(() => resetCardHover(card), 250);
    }, { passive: true });
  });

  /* =========================================================
     3. MENU RESPONSIVO (MOBILE)
     ========================================================= */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* =========================================================
     4. INTEGRAÇÃO API WHATSAPP BUSINESS (GERAL E CONTEXTUAL)
     ========================================================= */
  const whatsappBtn = document.getElementById('whatsappBtn');

  function openWhatsAppChat(customMessage) {
    const text = encodeURIComponent(customMessage || WHATSAPP_CONFIG.defaultMessage);
    const whatsappApiUrl = `https://wa.me/${WHATSAPP_CONFIG.phone}?text=${text}`;
    window.open(whatsappApiUrl, '_blank', 'noopener,noreferrer');
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const pageMessage = whatsappBtn.dataset.message;
      openWhatsAppChat(pageMessage);
    });
  }

  /* =========================================================
     5. MARCAÇÃO AUTOMÁTICA DO LINK ATIVO NO NAVBAR
     ========================================================= */
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const allNavLinks = document.querySelectorAll('.nav-links .nav-link');

  allNavLinks.forEach((link) => {
    link.classList.remove('active');
    const linkFile = link.getAttribute('href').split('/').pop();
    if (linkFile === currentFile) {
      link.classList.add('active');
    }
  });

  /* =========================================================
     6. AGENDA EM TEMPO REAL (LEITURA DO GOOGLE SHEETS CSV)
        Só executa na página horarios.html (não afeta as outras)
     ========================================================= */
  const scheduleHead = document.getElementById('scheduleHead');
  const scheduleBody = document.getElementById('scheduleBody');
  const scheduleSyncStatus = document.getElementById('scheduleSyncStatus');

  const FALLBACK_AGENDA_DATA = [
    ['Horário', 'Seg 14/12', 'Ter 15/12', 'Qua 16/12', 'Qui 17/12', 'Sex 18/12', 'Sáb 19/12'],
    ['08:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['09:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['10:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['11:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['12:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['13:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['14:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['15:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['16:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['17:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível'],
    ['18:00', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível', 'Indisponível']
  ];

  function parseCsvToMatrix(csvText) {
    return csvText
      .trim()
      .split(/\r?\n/)
      .map((line) =>
        line.split(',').map((cell) => cell.replace(/^"|"$/g, '').trim())
      );
  }

  function renderScheduleTable(matrix) {
    if (!scheduleHead || !scheduleBody || !matrix || matrix.length < 2) return;

    const headers = matrix[0];
    const rows = matrix.slice(1);

    const headerRow = document.createElement('tr');
    headers.forEach((headerText) => {
      const th = document.createElement('th');
      th.textContent = headerText;
      headerRow.appendChild(th);
    });
    scheduleHead.innerHTML = '';
    scheduleHead.appendChild(headerRow);

    scheduleBody.innerHTML = '';

    rows.forEach((row) => {
      if (!row[0]) return;

      const tr = document.createElement('tr');
      const timeLabel = row[0];

      const timeTd = document.createElement('td');
      timeTd.className = 'time-col';
      timeTd.textContent = timeLabel;
      tr.appendChild(timeTd);

      for (let colIndex = 1; colIndex < headers.length; colIndex++) {
        const td = document.createElement('td');
        const rawStatus = (row[colIndex] || 'Indisponível').trim();
        const normalized = rawStatus
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');

        if (normalized === 'disponivel') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'status-pill pill-available';
          btn.textContent = 'Disponível';
          btn.title = `Agendar ${headers[colIndex]} às ${timeLabel}`;

          btn.addEventListener('click', () => {
            const dayHeader = headers[colIndex];
            const msg = `Olá, Malu! Vi na agenda do site que o horário de ${dayHeader} às ${timeLabel} está disponível e gostaria de agendar.`;
            openWhatsAppChat(msg);
          });

          td.appendChild(btn);
        } else if (normalized === 'reservado') {
          const span = document.createElement('span');
          span.className = 'status-pill pill-reserved';
          span.textContent = 'Reservado';
          td.appendChild(span);
        } else {
          const span = document.createElement('span');
          span.className = 'status-unavailable';
          span.textContent = 'Indisponível';
          td.appendChild(span);
        }

        tr.appendChild(td);
      }

      scheduleBody.appendChild(tr);
    });
  }

  async function initSchedule() {
    if (!scheduleHead || !scheduleBody) return;

    if (!AGENDA_CSV_URL) {
      renderScheduleTable(FALLBACK_AGENDA_DATA);
      if (scheduleSyncStatus) {
        scheduleSyncStatus.textContent = 'Visualização de demonstração (aguardando vínculo com a planilha).';
      }
      return;
    }

    try {
      const separator = AGENDA_CSV_URL.includes('?') ? '&' : '?';
      const freshUrl = `${AGENDA_CSV_URL}${separator}t=${Date.now()}`;

      const response = await fetch(freshUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const csvText = await response.text();
      const matrix = parseCsvToMatrix(csvText);

      renderScheduleTable(matrix);

      if (scheduleSyncStatus) {
        scheduleSyncStatus.textContent = 'Agenda sincronizada com a planilha oficial.';
      }
    } catch (error) {
      console.error('Erro ao buscar agenda do Google Sheets:', error);
      renderScheduleTable(FALLBACK_AGENDA_DATA);
      if (scheduleSyncStatus) {
        scheduleSyncStatus.textContent = 'Exibindo horários padrão (não foi possível conectar à planilha agora).';
      }
    }
  }

  initSchedule();
});