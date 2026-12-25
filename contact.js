const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyz-MFras6NGiZWEQhv30FbAkzvPH373Yv0SEx8aWas_p3YQgY5xT7H89d1kDEMLP5w/exec';

document.addEventListener('DOMContentLoaded', function () {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', handleSubmit);

// Evita que Alt + 4 / Alt + 6 / Alt + ArrowLeft retrocedan en el historial o muevan el scroll
if (contactForm) {
  contactForm.querySelectorAll('input, textarea').forEach(campo => {
    campo.addEventListener('keydown', function (e) {
      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === '4' || e.key === '6')) {
        e.preventDefault();
      }
    });
  });
}

async function handleSubmit(e) {
  e.preventDefault();

  const form = e.target;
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
  const btnText = btn.querySelector('span');
  const btnIcon = btn.querySelector('i');
  btn.disabled = isLoading;
  if (isLoading) {
    btnText.textContent = 'Enviando...';
    btnIcon.className = 'fa-solid fa-spinner fa-spin';
  } else {
    btnText.textContent = 'Enviar mensaje';
    btnIcon.className = 'fa-solid fa-paper-plane';
  }
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = `form-message ${type}`;
  element.style.display = 'block';
  setTimeout(() => hideMessage(element), 6000);
}

function hideMessage(element) {
  element.style.display = 'none';
}
