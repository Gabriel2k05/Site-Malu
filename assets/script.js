document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. ANIMAÇÃO ONHOVER NOS CARDS (VALORES, PACOTES, HORÁRIOS)
     ========================================================= */
  const interactiveCards = document.querySelectorAll('.interactive-card');

  interactiveCards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.classList.add('is-hovered');
      card.style.transform = 'translateY(-8px) scale(1.015)';
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-hovered');
      card.style.transform = 'translateY(0) scale(1)';
    });

    // Suporte tátil para dispositivos mobile
    card.addEventListener('touchstart', () => {
      card.classList.add('is-hovered');
    }, { passive: true });

    card.addEventListener('touchend', () => {
      setTimeout(() => card.classList.remove('is-hovered'), 250);
    }, { passive: true });
  });

  /* =========================================================
     2. MENU RESPONSIVO (MOBILE)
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
     3. INTEGRAÇÃO PREPARADA PARA API DO WHATSAPP BUSINESS
     ========================================================= */
  const whatsappBtn = document.getElementById('whatsappBtn');

  // Basta substituir pelo número oficial da professora (DDI + DDD + Número, apenas dígitos)
  const WHATSAPP_CONFIG = {
    phone: '5571999999999',
    defaultMessage:
      'Olá, Malu! Vim pelo site do Reforço de Biomedicina e gostaria de agendar uma aula.'
  };

  function openWhatsAppChat(customMessage) {
    const text = encodeURIComponent(customMessage || WHATSAPP_CONFIG.defaultMessage);
    const whatsappApiUrl = `https://wa.me/${WHATSAPP_CONFIG.phone}?text=${text}`;
    window.open(whatsappApiUrl, '_blank', 'noopener,noreferrer');
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      openWhatsAppChat();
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
});