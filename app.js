/* ============================================================
   Amrita Hospital, Faridabad — Dil Matters Interactions
   Google Sheet target:
   https://docs.google.com/spreadsheets/d/12wIWhzqBBCbn68lKhuCROqYjadhZf_HFoFjDCJcDVig/edit?gid=0#gid=0
   Paste your deployed Apps Script Web App URL (/exec) below.
   See google-apps-script.js for 30-second setup instructions.
   ============================================================ */

(function () {
  'use strict';

  const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/12wIWhzqBBCbn68lKhuCROqYjadhZf_HFoFjDCJcDVig/edit?gid=0#gid=0';
  const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzow2fPPa-KzhV-fwh2CJ0kZnuCRCuNfuowzoupq_P0QV1WvPaT8D_awdr_bzC1lezYyA/exec';

  const body = document.body;

  // ---------- Mobile Menu ----------
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // ---------- Modal Manager ----------
  let activeModal = null;
  let lastFocused = null;
  const vmStage = document.getElementById('vm-stage');

  function openModal(modal) {
    if (!modal) return;
    if (activeModal && activeModal !== modal) closeModal(activeModal, false);
    lastFocused = document.activeElement;
    modal.hidden = false;
    activeModal = modal;
    body.style.overflow = 'hidden';
    const focusable = modal.querySelector('input:not([type="hidden"]), button:not(.modal-close), select');
    if (focusable) setTimeout(() => focusable.focus(), 50);
  }

  function closeModal(modal, restore = true) {
    if (!modal) return;
    modal.hidden = true;
    if (modal.id === 'video-modal' && vmStage) {
      vmStage.innerHTML = '';
    }
    if (activeModal === modal) {
      activeModal = null;
      body.style.overflow = '';
    }
    if (restore && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => closeModal(el.closest('.modal')));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModal) closeModal(activeModal);
  });

  // ---------- YouTube Inline Featured Switcher ----------
  const featIframe = document.getElementById('featured-yt-iframe');
  const featTitle = document.getElementById('featured-yt-title');
  const featMeta = document.getElementById('featured-yt-meta');
  const videoModal = document.getElementById('video-modal');
  const vmTitle = document.getElementById('vm-title');
  const vmCaption = document.getElementById('vm-caption');

  document.querySelectorAll('[data-yt-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-yt-id');
      const title = btn.getAttribute('data-video-title') || 'Amrita Hospital Video';
      const meta = btn.getAttribute('data-yt-meta') || '';

      if (featIframe && btn.classList.contains('yt-card')) {
        featIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
        featIframe.title = title;
        if (featTitle) featTitle.textContent = title;
        if (featMeta) featMeta.textContent = meta;
        document.querySelectorAll('.yt-card').forEach((c) => c.classList.remove('is-playing'));
        btn.classList.add('is-playing');
        featIframe.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      vmTitle.textContent = title;
      vmCaption.textContent = title;
      vmStage.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      openModal(videoModal);
    });
  });

  // ---------- English / हिन्दी Language Toggle (Spotlight Pattern) ----------
  const langBtn = document.getElementById('lang-toggle');
  const hiDict = {
    emergency: '<strong>आपातकाल?</strong> सीने में दर्द या सांस लेने में तकलीफ हो तो ऑनलाइन प्रतीक्षा न करें — तुरंत आपातकालीन चिकित्सा सहायता लें।',
    heroEyebrow: 'अमृता अस्पताल, फरीदाबाद • कार्डियक साइंसेज',
    heroTitle: 'हम आपके दिल का खास ख्याल रखते हैं<br /><span class="hl-red-light">क्योंकि DIL MATTERS</span>',
    heroSub: 'क्योंकि जो कुछ भी मायने रखता है, उसकी शुरुआत यहीं से होती है।',
    ctaCheckIn: 'हार्ट चेक-इन करें',
    ctaCheckInArrow: 'हार्ट चेक-इन करें →',
    ctaVideos: 'वीडियो देखें',
    ctaBook: 'अपॉइंटमेंट बुक करें',
    formTitle: 'आइए बात करें',
    formSub: 'हमारी कार्डियक डेस्क से कॉलबैक का अनुरोध करें।',
    formSubmit: 'कॉलबैक का अनुरोध करें',
    formHelp: 'तुरंत सहायता चाहिए?',
    statBeds: 'अस्पताल बेड',
    statSpec: 'विशेषज्ञताएँ',
    statCCU: 'मॉनिटर्ड CCU',
    statEmer: 'कार्डियक इमरजेंसी',
    procTitle: 'उन्नत हृदय प्रक्रियाएँ',
    procSub: 'अमृता अस्पताल, फरीदाबाद में उपलब्ध विशेष और जटिल हृदय उपचार।',
    procLink: 'कार्डियक साइंसेज देखें →',
    watchTitle: 'देखें और समझें: Dil Matters',
    watchSub: 'अमृता अस्पताल, फरीदाबाद से सीधे हृदय स्वास्थ्य चर्चाएँ, पॉडकास्ट और रील्स।',
    watchMore: 'यूट्यूब पर और देखें →',
    reelsTitle: 'त्वरित हृदय स्वास्थ्य रील्स',
    stepsTitle: 'दिल की देखभाल के 4 आसान कदम',
    s1Title: 'दिल की सुनो',
    s1Desc: 'शरीर के संकेतों और लक्षणों को अनदेखा न करें।',
    s1Link: 'चेक-इन शुरू करें →',
    s2Title: 'दिल की सुरक्षा',
    s2Desc: 'बीपी, शुगर और कोलेस्ट्रॉल की नियमित जाँच कराएँ।',
    s2Link: 'जाँच बुक करें →',
    s3Title: 'दिल का इलाज',
    s3Desc: 'जरूरत होने पर सही समय पर विशेषज्ञ कार्डियोलॉजिस्ट से मिलें।',
    s3Link: 'प्रक्रियाएँ देखें →',
    s4Title: 'दिल से जियो',
    s4Desc: 'टहलना, स्वस्थ आदतें और फॉलो-अप जारी रखें।',
    s4Link: 'फॉलो-अप बुक करें →',
    specTitle: 'विशेषज्ञताएँ',
    bandTitle: 'अपनों के लिए धड़कते हैं।<br />अपने दिल का ख्याल भी रखिए।',
    awareNote: 'यह चेक-इन केवल जागरूकता के लिए है — मेडिकल स्कोर या निदान नहीं।',
    bandFormTitle: 'अपॉइंटमेंट का अनुरोध करें',
    legalNote: 'केवल जागरूकता के लिए — चिकित्सकीय सलाह, निदान या आपातकालीन उपचार का विकल्प नहीं। सीने में दर्द या सांस लेने में तकलीफ होने पर तुरंत आपातकालीन विभाग में जाएँ।'
  };
  const enDict = {};
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    enDict[el.getAttribute('data-i18n')] = el.innerHTML;
  });
  let currentLang = 'en';
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'hi' : 'en';
      document.documentElement.lang = currentLang;
      langBtn.textContent = currentLang === 'en' ? 'हिन्दी' : 'English';
      const dict = currentLang === 'hi' ? hiDict : enDict;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) el.innerHTML = dict[key];
      });
    });
  }

  // ---------- Booking Modal ----------
  const bookingModal = document.getElementById('booking-modal');
  const modalService = document.getElementById('modal-service');
  const contextChip = document.getElementById('booking-context-chip');
  const contextText = document.getElementById('booking-context-text');
  const contextNote = document.getElementById('modal-context-note');
  const clearChip = document.getElementById('clear-context-chip');

  function matchOption(sel, label) {
    if (!sel || !label) return;
    const l = label.toLowerCase();
    for (const o of sel.options) {
      if (l.includes('check-up') && o.value.includes('Check-Up')) { sel.value = o.value; return; }
      if ((l.includes('tavr') || l.includes('mitra') || l.includes('leadless')) && o.value.includes('Advanced')) { sel.value = o.value; return; }
      if ((l.includes('clinic') || l.includes('arrhythmia')) && o.value.includes('Clinic')) { sel.value = o.value; return; }
      if (l.includes('test') && o.value.includes('Diagnostic')) { sel.value = o.value; return; }
      if ((l.includes('cvts') || l.includes('paediatric')) && o.value.includes('CVTS')) { sel.value = o.value; return; }
      if (l.includes('second') && o.value.includes('Second')) { sel.value = o.value; return; }
    }
    sel.value = 'Adult Cardiology OPD';
  }

  function openBooking(label) {
    const form = bookingModal.querySelector('.booking-form');
    const ok = bookingModal.querySelector('.booking-success');
    form.hidden = false;
    ok.hidden = true;
    form.querySelector('.form-error').textContent = '';
    matchOption(modalService, label);

    if (label) {
      contextText.textContent = label;
      contextNote.value = label;
      contextChip.hidden = false;
    } else {
      contextChip.hidden = true;
      contextNote.value = '';
    }
    openModal(bookingModal);
  }

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => openBooking(btn.getAttribute('data-open-booking') || ''));
  });
  if (clearChip) {
    clearChip.addEventListener('click', () => { contextChip.hidden = true; contextNote.value = ''; });
  }

  // ---------- Form Handling + Google Sheet Sync ----------
  function cleanPhone(raw) { return raw.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''); }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function submitLeadToSheet(payload) {
    // Always keep a browser backup log
    try {
      const existing = JSON.parse(localStorage.getItem('dil_matters_leads') || '[]');
      existing.push({ ...payload, submittedAt: new Date().toISOString() });
      localStorage.setItem('dil_matters_leads', JSON.stringify(existing));
    } catch (_) {}

    // Save directly to local server CSV/JSON when running via serve.js
    let localSaved = false;
    try {
      if (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        localSaved = res.ok;
      }
    } catch (_) {}

    if (!GOOGLE_SHEET_WEBHOOK_URL) {
      return { synced: false, localSaved };
    }

    const bodyParams = new URLSearchParams(payload);
    await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: bodyParams
    });
    return { synced: true, localSaved };
  }

  document.querySelectorAll('[data-booking-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameIn = form.querySelector('input[name="name"]');
      const phoneIn = form.querySelector('input[name="phone"]');
      const cityIn = form.querySelector('input[name="city"]');
      const svcIn = form.querySelector('select[name="service"]');
      const noteIn = form.querySelector('input[name="contextNote"]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const err = form.querySelector('.form-error');
      const ok = form.parentElement.querySelector('.booking-success');

      const name = (nameIn.value || '').trim();
      const phone = cleanPhone(phoneIn.value || '');
      const city = cityIn ? (cityIn.value || '').trim() : '';
      if (name.length < 2) { err.textContent = 'Please enter patient / caller full name.'; nameIn.focus(); return; }
      if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Please enter a valid 10-digit Indian mobile number.'; phoneIn.focus(); return; }

      err.textContent = '';
      submitBtn.disabled = true;
      const origText = submitBtn.textContent;
      submitBtn.textContent = 'Submitting...';

      const ref = 'AHF-' + String(Math.floor(100000 + Math.random() * 900000));
      const noteParts = [];
      if (noteIn && noteIn.value) noteParts.push(noteIn.value);
      if (city) noteParts.push(`City: ${city}`);
      const payload = {
        ref,
        name,
        phone,
        service: svcIn.value,
        contextNote: noteParts.join(' | '),
        sourceForm: form.getAttribute('data-booking-form') || 'web'
      };

      let result = { synced: false };
      try {
        result = await submitLeadToSheet(payload);
      } catch (ex) {
        console.warn('Sheet webhook failed:', ex);
      }

      submitBtn.disabled = false;
      submitBtn.textContent = origText;

      const noteHtml = payload.contextNote ? `<br><small>Note: ${escapeHtml(payload.contextNote)}</small>` : '';
      const sheetStatus = result.synced
        ? '<p style="font-size:0.78rem;color:#1d7a36;margin-top:-4px;">Your details have been received by our cardiac desk.</p>'
        : '<p style="font-size:0.76rem;color:#667085;margin-top:-4px;">Saved locally — please call 0129-4966900 for immediate assistance.</p>';

      form.hidden = true;
      ok.innerHTML = `
        <div class="success-icon" aria-hidden="true">&#10003;</div>
        <h4>Callback Request Registered</h4>
        <span class="ref-badge">Ref: ${ref}</span>
        <p>Thank you, <strong>${escapeHtml(name)}</strong>. Our cardiac desk will call <strong>+91 ${phone}</strong> regarding <strong>${escapeHtml(svcIn.value)}</strong>.${noteHtml}</p>
        ${sheetStatus}
        <a class="btn btn-blue btn-sm" href="tel:01294966900" style="margin-right:6px;">Call 0129-4966900</a>
        <button class="btn btn-ghost btn-sm" type="button" data-reset-form>Book Another</button>
      `;
      ok.hidden = false;
      ok.querySelector('[data-reset-form]').addEventListener('click', () => {
        form.reset(); form.hidden = false; ok.hidden = true;
      });
    });
  });

  // ---------- Heart Health Awareness Check-In (Replaced Retake with Call 0129-4966900!) ----------
  const hsModal = document.getElementById('heart-score-modal');
  const hsBox = document.getElementById('hs-step-container');
  const hsBar = document.getElementById('hs-progress-bar');
  const hsLabel = document.getElementById('hs-progress-label');

  const questions = [
    { id: 'age', text: 'Aapka age group kya hai?', options: [
      { label: 'Under 35 years', flag: null },
      { label: '35 to 49 years', flag: 'Age 35–49: baseline BP, blood sugar & lipid check-ups are helpful to track.' },
      { label: '50 years or older', flag: 'Age 50+: regular preventive cardiology check-ups are worth discussing.' }
    ]},
    { id: 'checkup', text: 'Last time BP, sugar ya cholesterol kab check karaya tha?', options: [
      { label: 'Within the last 6 months', flag: null },
      { label: '6 to 12 months ago', flag: 'Consider scheduling your next routine heart screening.' },
      { label: 'Over a year ago / Not sure', flag: 'Overdue baseline BP, blood sugar & lipid screening.' }
    ]},
    { id: 'activity', text: 'Hafte mein kitne din brisk walk ya exercise hoti hai?', options: [
      { label: '4 or more days a week', flag: null },
      { label: '1 to 3 days a week', flag: 'Building a steadier weekly movement routine supports heart health.' },
      { label: 'Rarely / Mostly desk routine', flag: 'Low weekly activity — ask your doctor about safe activity goals.' }
    ]},
    { id: 'history', text: 'Family mein heart disease, high BP ya diabetes ki history hai?', options: [
      { label: 'No known family history', flag: null },
      { label: 'Yes, in parents or siblings', flag: 'Family history noted — share this during your cardiology visit.' },
      { label: 'Not sure', flag: 'Checking family history helps guide future preventive screening.' }
    ]},
    { id: 'lifestyle', text: 'Daily stress, sleep aur smoking/tobacco habits kaise hain?', options: [
      { label: 'Balanced sleep & tobacco-free', flag: null },
      { label: 'High stress or poor sleep', flag: 'Ongoing stress or poor sleep — worth discussing at your next visit.' },
      { label: 'Current smoker / tobacco use', flag: 'Tobacco exposure — ask your doctor for supportive steps to quit.' }
    ]}
  ];

  let step = 0;
  let answers = {};

  function renderStep() {
    if (step >= questions.length) {
      hsBar.style.width = '100%';
      hsLabel.textContent = 'Awareness Summary';
      const flags = questions.map((q) => q.options[answers[q.id]]?.flag).filter(Boolean);
      const list = flags.length
        ? flags.map((f) => `<li>${escapeHtml(f)}</li>`).join('')
        : '<li class="is-positive">You reported several supportive everyday habits. Routine check-ups still help track heart health over time.</li>';

      hsBox.innerHTML = `
        <h4 class="hs-question">Topics worth discussing with a doctor</h4>
        <ul class="hs-summary-list">${list}</ul>
        <p style="font-size:0.82rem;color:#525d70;margin:0 0 12px;">Does <strong>not</strong> calculate a medical score or diagnose risk.</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-orange btn-block" type="button" id="hs-book">Book Preventive Check-Up</button>
          <a class="btn btn-blue btn-block" href="tel:01294966900">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            Call Now: 0129-4966900
          </a>
        </div>
      `;
      hsBox.querySelector('#hs-book').addEventListener('click', () => {
        openBooking(flags.length ? `Heart Check-In (${flags.length} topic${flags.length > 1 ? 's' : ''} to discuss)` : 'Heart Check-In — Routine check-up');
      });
      return;
    }

    const q = questions[step];
    hsBar.style.width = `${Math.round(((step + 1) / questions.length) * 100)}%`;
    hsLabel.textContent = `Question ${step + 1} of ${questions.length}`;
    hsBox.innerHTML = `
      <h4 class="hs-question">${escapeHtml(q.text)}</h4>
      <div class="hs-options">
        ${q.options.map((o, i) => `<button class="option-btn ${answers[q.id] === i ? 'selected' : ''}" type="button" data-i="${i}">${escapeHtml(o.label)}</button>`).join('')}
      </div>
      <div class="hs-nav">
        <button class="btn btn-ghost btn-sm" type="button" id="hs-back" ${step === 0 ? 'style="visibility:hidden"' : ''}>&larr; Back</button>
        <button class="btn btn-blue btn-sm" type="button" id="hs-next" ${answers[q.id] === undefined ? 'disabled' : ''}>${step === questions.length - 1 ? 'See Summary' : 'Next &rarr;'}</button>
      </div>
    `;
    hsBox.querySelectorAll('[data-i]').forEach((b) => {
      b.addEventListener('click', () => {
        answers[q.id] = Number(b.getAttribute('data-i'));
        hsBox.querySelectorAll('[data-i]').forEach((x) => x.classList.remove('selected'));
        b.classList.add('selected');
        setTimeout(() => { step += 1; renderStep(); }, 150);
      });
    });
    const back = hsBox.querySelector('#hs-back');
    if (back) back.addEventListener('click', () => { if (step > 0) { step -= 1; renderStep(); } });
    const next = hsBox.querySelector('#hs-next');
    if (next) next.addEventListener('click', () => { if (answers[q.id] !== undefined) { step += 1; renderStep(); } });
  }

  document.querySelectorAll('[data-open-heart-score]').forEach((btn) => {
    btn.addEventListener('click', () => { step = 0; answers = {}; renderStep(); openModal(hsModal); });
  });

  // ---------- Desktop Mobile-View Preview Toggle ----------
  const isInsideMobilePreview = new URLSearchParams(window.location.search).get('preview') === 'mobile';
  const openMpBtn = document.getElementById('open-mobile-preview');
  const closeMpBtn = document.getElementById('close-mobile-preview');
  const mpOverlay = document.getElementById('mobile-preview-overlay');
  const mpIframe = document.getElementById('mp-iframe');

  if (isInsideMobilePreview && openMpBtn) {
    openMpBtn.style.display = 'none';
  }

  function closeMobilePreview() {
    if (!mpOverlay) return;
    mpOverlay.hidden = true;
    body.style.overflow = '';
    if (openMpBtn) openMpBtn.focus();
  }

  if (openMpBtn && mpOverlay && mpIframe) {
    openMpBtn.addEventListener('click', () => {
      if (!mpIframe.src) {
        const url = new URL(window.location.href);
        url.searchParams.set('preview', 'mobile');
        mpIframe.src = url.toString();
      }
      mpOverlay.hidden = false;
      body.style.overflow = 'hidden';
      if (closeMpBtn) closeMpBtn.focus();
    });
  }
  if (closeMpBtn) {
    closeMpBtn.addEventListener('click', closeMobilePreview);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mpOverlay && !mpOverlay.hidden) {
      closeMobilePreview();
    }
  });

  // ---------- Floating WhatsApp + AI Info Assistant ----------
  const WA_NUMBER = '919891216760';
  const waFab = document.getElementById('wa-fab');
  const waPanel = document.getElementById('wa-chat-panel');
  const waClose = document.getElementById('wa-close');
  const waMessages = document.getElementById('wa-messages');
  const waForm = document.getElementById('wa-form');
  const waInput = document.getElementById('wa-input');
  const waDirect = document.getElementById('wa-direct-link');
  let waInitialized = false;

  function appendWaMsg(text, who) {
    const div = document.createElement('div');
    div.className = `wa-msg wa-msg-${who}`;
    div.textContent = text;
    waMessages.appendChild(div);
    waMessages.scrollTop = waMessages.scrollHeight;
  }

  function updateWaLink(userText) {
    if (!waDirect) return;
    const msg = userText
      ? `Hi Dil Matters team, I have a question: ${userText}`
      : 'Hi, I would like information about Dil Matters cardiac care at Amrita Hospital, Faridabad.';
    waDirect.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function answerQuestion(q) {
    const t = q.toLowerCase();
    if (/chest pain|heart attack|breath|unconscious|emergency|ambulance|urgent|faint/.test(t)) {
      return 'EMERGENCY: If you or someone has chest pain, severe breathlessness, sweating, or suspected heart attack, do NOT wait for chat or an appointment. Call 0129-4966900 or visit the nearest emergency department immediately.';
    }
    if (/book|appointment|slot|consult|callback|opd|schedule/.test(t)) {
      return 'You can click "Book Appointment" on this page (takes 20 seconds), call 0129-4966900, or tap "Chat with Team on WhatsApp" below to speak with our team directly.';
    }
    if (/location|address|where|sector|faridabad|reach|map/.test(t)) {
      return 'Amrita Hospital, Faridabad is located at Mata Amritanandamayi Marg, Sector 88, Faridabad, Haryana 121014. Helpline: 0129-4966900.';
    }
    if (/tavr|ptmvr|mitra|leadless|pacemaker|angioplasty|ablation|eps|rfa|device|balloon|valvuloplasty|procedure|complex/.test(t)) {
      return 'Amrita Hospital, Faridabad offers advanced cardiac procedures including Leadless Pacemaker, Complex Angioplasty, Complex Arrhythmia EPS/RFA Ablation, Complex Device Implantation, TAVR, PTMVR, MitraClip, and Balloon Valvuloplasty. Tap WhatsApp below to ask our team about eligibility and appointments.';
    }
    if (/specialit|department|paediatric|pediatric|congenital|cvts|surgery|cardiology/.test(t)) {
      return 'Our 4 Cardiac Sciences specialities are: Adult Cardiology, Cardiovascular and Thoracic Surgery, Paediatric and Adult Congenital Heart Surgery, and Paediatric Cardiology and Adult Congenital Heart Disease.';
    }
    if (/video|reel|podcast|youtube|instagram/.test(t)) {
      return 'Scroll to "Watch & Understand: Dil Matters" for our YouTube heart health talks (From Heart to Heart, Risk Factors, Congenital Heart Diseases) and Instagram Reels from @amritahospitalfaridabad.';
    }
    if (/price|cost|fee|charge|insurance|cashless|package/.test(t)) {
      return 'Consultation fees and package estimates depend on the specialist and tests needed. Tap "Chat with Team on WhatsApp" below or call 0129-4966900 for current details.';
    }
    if (/score|check|test|quiz|risk|symptom/.test(t)) {
      return 'You can try the 2-minute "Take Heart Check-In" on this page to note lifestyle topics worth discussing with a cardiologist. It is for awareness only — not a medical score or diagnosis.';
    }
    if (/doctor|dr |vivek|gautam|sameer|specialist/.test(t)) {
      return 'To view specialists and OPD availability at Amrita Hospital, Faridabad, tap "Chat with Team on WhatsApp" below or call 0129-4966900.';
    }
    if (/hi|hello|hey|namaste/.test(t)) {
      return 'Namaste! I can share quick info about Dil Matters, advanced cardiac procedures, specialities, location, or booking at Amrita Hospital, Faridabad. How can I help?';
    }
    return 'I can help with general info about Dil Matters procedures, specialities, location, and booking. For specific questions or medical advice, please tap "Chat with Team on WhatsApp" below (+91 9891216760) or call 0129-4966900.';
  }

  function handleWaAsk(text) {
    const q = text.trim();
    if (!q) return;
    appendWaMsg(q, 'user');
    updateWaLink(q);
    setTimeout(() => appendWaMsg(answerQuestion(q), 'bot'), 220);
  }

  if (waFab && waPanel) {
    waFab.addEventListener('click', () => {
      const opening = waPanel.hidden;
      waPanel.hidden = !opening;
      waFab.setAttribute('aria-expanded', String(opening));
      if (opening) {
        if (!waInitialized) {
          appendWaMsg('Namaste! Ask me about Dil Matters, cardiac procedures, specialities, location, or booking — or tap WhatsApp below to chat directly with our team (+91 9891216760).', 'bot');
          waInitialized = true;
        }
        setTimeout(() => waInput && waInput.focus(), 60);
      }
    });
  }
  if (waClose && waPanel && waFab) {
    waClose.addEventListener('click', () => {
      waPanel.hidden = true;
      waFab.setAttribute('aria-expanded', 'false');
    });
  }
  if (waForm && waInput) {
    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleWaAsk(waInput.value);
      waInput.value = '';
    });
  }
  document.querySelectorAll('#wa-chips [data-q]').forEach((chip) => {
    chip.addEventListener('click', () => handleWaAsk(chip.getAttribute('data-q') || ''));
  });
})();
