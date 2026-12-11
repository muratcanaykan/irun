// İletişim sayfası: form doğrulama, taslak kaydı, başarı mesajı ve maskotun tepkileri

const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');
const draftNote = document.querySelector('#draft-note');
const draftClearButton = document.querySelector('#draft-clear');
const messageCount = document.querySelector('#message-count');
const submitButton = contactForm.querySelector('[type="submit"]');
const formMascot = document.querySelector('.form-mascot');

const DRAFT_KEY = 'irun-contact-draft';
const MESSAGE_MAX = 500;
const draftFields = ['name', 'email', 'phone', 'topic', 'message'];

// JS çalışıyorsa tarayıcının kendi balonlarını kapatıp kendi mesajlarımızı gösteriyoruz.
// JS kapalıysa HTML'deki required, type="email", minlength kuralları yine çalışır.
contactForm.noValidate = true;

const formFields = Array.from(contactForm.querySelectorAll('input, select, textarea'));
const touchedFields = new Set();


// ---------- Kurallar ----------

function getFieldError(field) {
  const value = field.value.trim();

  switch (field.name) {
    case 'name':
      if (!value) return 'Adını yazmayı unuttun.';
      if (value.length < 3) return 'Adın en az 3 harf olmalı.';
      if (/\d/.test(value)) return 'Adında rakam olmamalı.';
      return '';

    case 'email':
      if (!value) return 'E-posta adresini yazmalısın.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return 'E-postada @ ve alan adı olmalı (ör. ad@site.com).';
      }
      return '';

    case 'phone': {
      if (!value) return ''; // telefon zorunlu değil
      const digits = value.replace(/\D/g, '');
      if (!/^0?5\d{9}$/.test(digits)) return 'Telefon 05xx xxx xx xx biçiminde olmalı.';
      return '';
    }

    case 'topic':
      return value ? '' : 'Bir konu seçmelisin.';

    case 'message':
      if (!value) return 'Mesaj alanı boş kalmasın.';
      if (value.length < 20) return 'Mesajın en az 20 karakter olmalı, şu an ' + value.length + '.';
      return '';

    case 'consent':
      return field.checked ? '' : 'Devam etmek için onay kutusunu işaretlemelisin.';

    default:
      return '';
  }
}

// hata mesajı alanın hemen altındaki <p> içine yazılıyor
function showFieldState(field) {
  const errorMessage = getFieldError(field);
  const wrapper = field.closest('.field');
  const errorElement = document.getElementById(field.name + '-error');

  errorElement.textContent = errorMessage;
  field.setAttribute('aria-invalid', String(Boolean(errorMessage)));
  wrapper.classList.toggle('is-invalid', Boolean(errorMessage));

  const hasValue = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
  wrapper.classList.toggle('is-valid', !errorMessage && hasValue);

  return errorMessage;
}

function clearFieldStates() {
  touchedFields.clear();
  formFields.forEach((field) => {
    const wrapper = field.closest('.field');
    wrapper.classList.remove('is-invalid', 'is-valid');
    field.removeAttribute('aria-invalid');
    document.getElementById(field.name + '-error').textContent = '';
  });
}

function shakeField(field) {
  const wrapper = field.closest('.field');
  wrapper.classList.remove('is-shaking');
  wrapper.offsetWidth; // animasyonu yeniden başlatmak için
  wrapper.classList.add('is-shaking');
}

function updateMessageCount() {
  const length = contactForm.elements.message.value.length;
  messageCount.textContent = length + ' / ' + MESSAGE_MAX;
  messageCount.classList.toggle('is-near', length > MESSAGE_MAX - 50);
}


// ---------- Taslak (localStorage) ----------

let draftTimer = null;

function saveDraft() {
  const draft = {};
  draftFields.forEach((name) => {
    draft[name] = contactForm.elements[name].value;
  });

  const isEmpty = draftFields.every((name) => draft[name].trim() === '');
  writeStorage(DRAFT_KEY, isEmpty ? null : JSON.stringify(draft));
}

function clearDraft() {
  writeStorage(DRAFT_KEY, null);
  draftNote.hidden = true;
}

function restoreDraft() {
  let draft = null;
  try {
    draft = JSON.parse(readStorage(DRAFT_KEY));
  } catch (error) {
    draft = null;
  }
  if (!draft) return;

  draftFields.forEach((name) => {
    if (typeof draft[name] === 'string') {
      contactForm.elements[name].value = draft[name];
    }
  });
  draftNote.hidden = false;
}


// ---------- Maskot ----------

const MOODS = ['is-error', 'is-happy', 'is-sleepy'];
let moodTimer = null;
let idleTimer = null;

function setMascotMood(mood) {
  if (!formMascot) return;
  clearTimeout(moodTimer);
  formMascot.classList.remove(...MOODS);
  if (mood) formMascot.classList.add('is-' + mood);

  // kızgınlık kısa sürsün
  if (mood === 'error') {
    moodTimer = setTimeout(() => formMascot.classList.remove('is-error'), 1600);
  }
}

function hopMascot() {
  if (!formMascot) return;
  formMascot.classList.remove('is-hopping');
  formMascot.offsetWidth;
  formMascot.classList.add('is-hopping');
}

// yazarken gözleri imlecin olduğu yere baksın
function lookAtField(field) {
  if (typeof moveEyes !== 'function') return;
  const rect = field.getBoundingClientRect();
  const typedWidth = Math.min(field.value.length * 9, rect.width - 20);
  moveEyes(rect.left + 16 + typedWidth, rect.top + rect.height / 2);
}

// bir süre hiçbir şey yapılmazsa maskot uyuklar
function resetIdleTimer() {
  if (!formMascot) return;
  formMascot.classList.remove('is-sleepy');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (!formMascot.classList.contains('is-happy')) {
      formMascot.classList.add('is-sleepy');
    }
  }, 8000);
}

if (formMascot) {
  formMascot.addEventListener('animationend', () => {
    formMascot.classList.remove('is-hopping');
  });
  ['pointermove', 'keydown', 'focusin'].forEach((eventName) => {
    window.addEventListener(eventName, resetIdleTimer, { passive: true });
  });
  resetIdleTimer();
}


// ---------- Gönderim ----------

function createSpinner() {
  const spinner = document.createElement('span');
  spinner.className = 'spinner spinner--small';
  spinner.setAttribute('aria-hidden', 'true');
  return spinner;
}

function getTopicLabel() {
  const select = contactForm.elements.topic;
  return select.options[select.selectedIndex].textContent;
}

function showSuccess(name, email, topicLabel) {
  const firstName = name.split(' ')[0];

  // kullanıcının yazdıkları textContent ile basılıyor, HTML olarak çalışmıyor
  const title = document.createElement('h3');
  title.textContent = 'Teşekkürler, ' + firstName + '!';
  title.tabIndex = -1;

  const text = document.createElement('p');
  text.textContent = '"' + topicLabel + '" konulu mesajın bize ulaştı. En geç 2 iş günü içinde ' + email + ' adresine dönüş yapacağız.';

  const newMessageButton = document.createElement('button');
  newMessageButton.type = 'button';
  newMessageButton.className = 'btn';
  newMessageButton.textContent = 'Yeni mesaj yaz';
  newMessageButton.addEventListener('click', () => {
    formSuccess.hidden = true;
    contactForm.hidden = false;
    setMascotMood(null);
    contactForm.elements.name.focus();
  });

  formSuccess.replaceChildren(title, text, newMessageButton);
  contactForm.hidden = true;
  formSuccess.hidden = false;
  title.focus();
}

// statik bir site olduğumuz için mesaj bir sunucuya gitmiyor, gönderim kısa bir bekleme ile gösteriliyor
function sendMessage() {
  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim();
  const topicLabel = getTopicLabel();

  submitButton.disabled = true;
  submitButton.replaceChildren(createSpinner(), document.createTextNode('Gönderiliyor…'));

  return new Promise((resolve) => setTimeout(resolve, 1200)).then(() => {
    submitButton.disabled = false;
    submitButton.textContent = 'Gönder';

    contactForm.reset();
    clearDraft();
    showSuccess(name, email, topicLabel);
    setMascotMood('happy');
  });
}


// ---------- Olaylar ----------

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const invalidFields = formFields.filter((field) => {
    touchedFields.add(field.name);
    return showFieldState(field) !== '';
  });

  if (invalidFields.length > 0) {
    invalidFields.forEach(shakeField);
    invalidFields[0].focus();
    setMascotMood('error');
    return;
  }

  sendMessage();
});

// alandan çıkınca kontrol et (yazarken erkenden kızarmasın)
contactForm.addEventListener('focusout', (event) => {
  const field = event.target;
  if (!field.name || !formFields.includes(field)) return;

  touchedFields.add(field.name);
  const errorMessage = showFieldState(field);

  if (errorMessage && field.name === 'email' && field.value.trim() !== '') {
    setMascotMood('error');
  }
});

// bir kez kontrol edilmiş alan, düzeltildikçe anında güncellensin
contactForm.addEventListener('input', (event) => {
  const field = event.target;

  if (touchedFields.has(field.name)) {
    showFieldState(field);
  }
  if (field.name === 'message') {
    updateMessageCount();
  }
  if (field.type !== 'checkbox') {
    lookAtField(field);
    hopMascot();
  }

  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 300);
});

contactForm.addEventListener('change', (event) => {
  if (event.target.tagName === 'SELECT' || event.target.type === 'checkbox') {
    touchedFields.add(event.target.name);
    showFieldState(event.target);
    saveDraft();
  }
});

contactForm.addEventListener('focusin', (event) => {
  if (formFields.includes(event.target) && event.target.type !== 'checkbox') {
    lookAtField(event.target);
  }
});

contactForm.addEventListener('reset', () => {
  // reset olayı alanlar temizlenmeden önce geliyor, bu yüzden bir tur bekliyoruz
  setTimeout(() => {
    clearFieldStates();
    updateMessageCount();
    clearDraft();
    // başarılı gönderimden sonraki reset maskotun sevincini bozmasın
    if (!contactForm.hidden) {
      setMascotMood(null);
    }
  });
});

draftClearButton.addEventListener('click', () => {
  contactForm.reset();
  contactForm.elements.name.focus();
});


// ---------- Başlangıç ----------

restoreDraft();

// "Kulübe katıl" gibi bağlantılardan gelince konu hazır seçili olsun (?konu=kulup)
const topicFromUrl = new URLSearchParams(window.location.search).get('konu');
if (topicFromUrl && contactForm.elements.topic.querySelector('option[value="' + CSS.escape(topicFromUrl) + '"]')) {
  contactForm.elements.topic.value = topicFromUrl;
}

updateMessageCount();
