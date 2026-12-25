const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyz-MFras6NGiZWEQhv30FbAkzvPH373Yv0SEx8aWas_p3YQgY5xT7H89d1kDEMLP5w/exec';

document.addEventListener('DOMContentLoaded', function () {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  document.addEventListener('keydown', function (e) {
    const esCampoFormulario = e.target && e.target.closest && e.target.closest('#contactForm input, #contactForm textarea');
    if (!esCampoFormulario) return;

    const teclasBloqueadas = ['ArrowLeft', 'ArrowRight', '4', '6'];
    if (e.altKey && teclasBloqueadas.includes(e.key)) {
      e.preventDefault();
    }
  }, true);

  contactForm.addEventListener('submit', handleSubmit);
});

async function handleSubmit(e) {
  e.preventDefault();

  const form = e.currentTarget;
  const submitBtn = document.getElementById('submitBtn');
  const formMessage = document.getElementById('formMessage');
  const formData = new FormData(form);

  setLoadingState(submitBtn, true);
  hideMessage(formMessage);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    // text/plain evita el preflight OPTIONS que Apps Script no responde bien
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.fromEntries(formData)),
      signal: controller.signal,
      redirect: 'follow' // Apps Script redirige; hay que seguirlo
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();

    if (result.success === true) {
      showMessage(formMessage, '✅ ¡Mensaje enviado! Te responderé pronto.', 'success');
      form.reset();
    } else {
      showMessage(formMessage, '❌ ' + (result.message || 'Error al enviar.'), 'error');
    }
  } catch (error) {
    console.error('Error en el envío:', error);
    if (error.name === 'AbortError') {
      showMessage(formMessage, '⏱️ El envío tardó demasiado. Reintentá.', 'error');
    } else {
      showMessage(formMessage, '❌ Error de conexión. Intentá de nuevo.', 'error');
    }
  } finally {
    clearTimeout(timeoutId);
    setLoadingState(submitBtn, false);
  }
}

function setLoadingState(btn, isLoading) {
  if (!btn) return;
  const btnText = btn.querySelector('span');
  const btnIcon = btn.querySelector('i');
  btn.disabled = isLoading;

  if (btnText) {
    btnText.textContent = isLoading ? 'Enviando...' : 'Enviar mensaje';
  }
  if (btnIcon) {
    btnIcon.className = isLoading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane';
  }
}

let messageTimeoutId = null;

function showMessage(element, text, type) {
  if (!element) return;
  element.textContent = text;
  element.className = `form-message ${type}`;
  element.style.display = 'block';

  clearTimeout(messageTimeoutId);
  messageTimeoutId = setTimeout(() => hideMessage(element), 6000);
}

function hideMessage(element) {
  if (!element) return;
  element.style.display = 'none';
}
