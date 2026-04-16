

let currentStep = 1;

function showStep(step) {
  
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));

  const targetStep = document.getElementById('step' + step) ||
    document.getElementById('stepSuccess');
  if (targetStep) targetStep.classList.add('active');

  document.querySelectorAll('.form-progress-step').forEach((prog, i) => {
    prog.classList.remove('active', 'done');
    const stepNum = i + 1;
    if (stepNum < step) prog.classList.add('done');
    if (stepNum === step) prog.classList.add('active');
  });

  currentStep = step;

  const formTop = document.querySelector('.booking-form-inner');
  if (formTop) {
    formTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function validateStep(step) {
  let valid = true;

  if (step === 1) {
    const fields = [
      { id: 'fname', errId: 'err-fname', check: v => v.trim().length >= 2 },
      { id: 'phone', errId: 'err-phone', check: v => /^[\+\d\s\-]{7,15}$/.test(v.trim()) },
      { id: 'address', errId: 'err-address', check: v => v.trim().length >= 5 },
      { id: 'city', errId: 'err-city', check: v => v !== '' }
    ];

    fields.forEach(({ id, errId, check }) => {
      const input = document.getElementById(id);
      const err = document.getElementById(errId);
      if (!input || !err) return;

      if (!check(input.value)) {
        input.classList.add('error');
        err.classList.add('show');
        valid = false;
      } else {
        input.classList.remove('error');
        err.classList.remove('show');
      }
    });
  }

  if (step === 2) {
    const dateInput = document.getElementById('pickupDate');
    const timeInput = document.getElementById('timeSlot');
    const errDate = document.getElementById('err-date');
    const errTime = document.getElementById('err-time');

    if (dateInput && errDate) {
      if (!dateInput.value) {
        dateInput.classList.add('error');
        errDate.classList.add('show');
        valid = false;
      } else {
        dateInput.classList.remove('error');
        errDate.classList.remove('show');
      }
    }

    if (timeInput && errTime) {
      if (!timeInput.value) {
        timeInput.classList.add('error');
        errTime.classList.add('show');
        valid = false;
      } else {
        timeInput.classList.remove('error');
        errTime.classList.remove('show');
      }
    }
  }

  return valid;
}

function nextStep(from) {
  if (!validateStep(from)) {
    
    const form = document.getElementById('bookingForm');
    if (form) {
      form.style.animation = 'none';
      setTimeout(() => {
        form.style.animation = '';
      }, 10);
    }
    return;
  }

  if (from === 2) {
    buildReview();
  }

  showStep(from + 1);
}

function prevStep(from) {
  showStep(from - 1);
}

function buildReview() {
  const reviewGrid = document.getElementById('reviewGrid');
  if (!reviewGrid) return;

  const fname = document.getElementById('fname')?.value || '';
  const phone = document.getElementById('phone')?.value || '';
  const email = document.getElementById('email')?.value || '';
  const address = document.getElementById('address')?.value || '';
  const city = document.getElementById('city');
  const cityVal = city ? city.options[city.selectedIndex]?.text : '';
  const pin = document.getElementById('pin')?.value || '';
  const pickupDate = document.getElementById('pickupDate')?.value || '';
  const timeSlot = document.getElementById('timeSlot')?.value || '';
  const notes = document.getElementById('notes')?.value || '';

  const selectedService = document.querySelector('input[name="service"]:checked');
  const serviceLabel = selectedService ?
    selectedService.closest('.service-option').querySelector('.soc-name')?.textContent : 'Wash & Fold';

  let formattedDate = pickupDate;
  if (pickupDate) {
    const d = new Date(pickupDate);
    formattedDate = d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  const rows = [
    { label: 'Name', val: fname },
    { label: 'Phone', val: phone },
    { label: 'Email', val: email || 'â€”' },
    { label: 'Service', val: serviceLabel },
    { label: 'Pickup Address', val: `${address}, ${cityVal}${pin ? ' - ' + pin : ''}` },
    { label: 'Pickup Date', val: formattedDate },
    { label: 'Time Slot', val: timeSlot },
    { label: 'Instructions', val: notes || 'None' }
  ];

  reviewGrid.innerHTML = rows.map(r => `
    <div>
      <div class="review-item-label">${r.label}</div>
      <div class="review-item-val">${r.val}</div>
    </div>
  `).join('');
}

const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const termsCheck = document.getElementById('terms');
    const errTerms = document.getElementById('err-terms');

    if (!termsCheck || !termsCheck.checked) {
      if (errTerms) errTerms.classList.add('show');
      return;
    } else {
      if (errTerms) errTerms.classList.remove('show');
    }

    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const submitLoader = document.getElementById('submitLoader');

    if (submitBtn) submitBtn.disabled = true;
    if (submitText) submitText.style.display = 'none';
    if (submitLoader) submitLoader.style.display = 'inline';

    setTimeout(() => {
      const orderId = 'FF-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const confirmedId = document.getElementById('confirmedOrderId');
      if (confirmedId) confirmedId.textContent = orderId;

      document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
      const successStep = document.getElementById('stepSuccess');
      if (successStep) successStep.classList.add('active');

      document.querySelectorAll('.form-progress-step').forEach(prog => {
        prog.classList.remove('active');
        prog.classList.add('done');
      });

      if (submitBtn) submitBtn.disabled = false;
      if (submitText) submitText.style.display = 'inline';
      if (submitLoader) submitLoader.style.display = 'none';

    }, 1800);
  });
}

function resetForm() {
  const form = document.getElementById('bookingForm');
  if (form) form.reset();

  document.querySelectorAll('.form-input, .form-select').forEach(el => {
    el.classList.remove('error');
  });
  document.querySelectorAll('.form-error').forEach(el => {
    el.classList.remove('show');
  });

  showStep(1);
}

document.querySelectorAll('.form-input, .form-select').forEach(input => {
  input.addEventListener('input', function() {
    if (this.value.trim()) {
      this.classList.remove('error');
      const errEl = this.closest('.form-group')?.querySelector('.form-error');
      if (errEl) errEl.classList.remove('show');
    }
  });
});

document.querySelectorAll('.service-option input[type="radio"]').forEach(radio => {
  radio.addEventListener('change', function() {
    document.querySelectorAll('.service-opt-card').forEach(card => {
      card.style.borderColor = '';
    });
  });
});
