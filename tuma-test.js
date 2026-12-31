(() => {
  'use strict';

  const FIN_API = 'https://script.google.com/macros/s/AKfycbxYUAqclRg8QeqmK1OWlKwoJEbHD-mVjE8y96vsopIU55yJXwHXbrUHfwjGFsuyfny7Zw/exec';
  const TEST_PIN = '1234';

  const form = document.getElementById('checkout-form');
  const pinModal = document.getElementById('pin-modal');
  const pinForm = document.getElementById('pin-form');
  const pinInput = document.getElementById('pin');
  const pinErr = document.getElementById('pin-err');

  const amountInput = document.getElementById('amount');
  const phoneInput = document.getElementById('phone');
  const consentInput = document.getElementById('consent');
  const submit = document.getElementById('submit');
  const reset = document.getElementById('reset');
  const status = document.getElementById('status');
  const statusTitle = document.getElementById('status-title');
  const statusCopy = document.getElementById('status-copy');
  const receipt = document.getElementById('receipt');
  const receiptText = document.getElementById('receipt-text');
  const price = document.getElementById('price');
  const rail = document.getElementById('rail');
  const card = document.getElementById('card');
  const checkmark = document.getElementById('checkmark');
  const phoneBuzz = document.getElementById('phone-buzz');
  const phoneCopy = document.getElementById('phone-copy');
  const steps = {
    details: document.getElementById('step-details'),
    pin: document.getElementById('step-pin'),
    send: document.getElementById('step-send'),
    phone: document.getElementById('step-phone'),
    done: document.getElementById('step-done'),
  };

  let active = null;
  let timer = null;
  let state = 'idle';

  function normalizePhone(value) {
    let digits = String(value || '').replace(/\D/g, '');
    if (/^0[17]\d{8}$/.test(digits)) digits = '254' + digits.slice(1);
    else if (/^[17]\d{8}$/.test(digits)) digits = '254' + digits;
    return /^254[17]\d{8}$/.test(digits) ? digits : '';
  }

  function setStep(name) {
    Object.values(steps).forEach(function (el) { el.classList.remove('active', 'done'); });
    if (steps[name]) steps[name].classList.add('active');
    card.classList.toggle('card-active', name === 'phone' || name === 'done');
  }

  function markDone(name) {
    if (steps[name]) {
      steps[name].classList.remove('active');
      steps[name].classList.add('done');
    }
  }

  function setStatus(title, copy, stateName, receiptText) {
    status.dataset.state = stateName || 'idle';
    statusTitle.textContent = title;
    statusCopy.textContent = copy;
    status.classList.remove('status-in');
    void status.offsetHeight;
    status.classList.add('status-in');
    status.addEventListener('animationend', function () { status.classList.remove('status-in'); }, { once: true });
    checkmark.classList.remove('show');
    phoneBuzz.classList.remove('show');
    setStep(stateName);
    if (receiptText) {
      receipt.hidden = false;
      receiptText.textContent = receiptText;
    } else {
      receipt.hidden = true;
      receiptText.textContent = '';
    }
  }

  async function post(action, data) {
    let response;
    try {
      response = await fetch(FIN_API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ action: action }, data || {}))
      });
    } catch (error) {
      throw new Error('Could not reach the ASAX payment service. Check the connection and try again.');
    }
    let result;
    try { result = await response.json(); } catch (error) { throw new Error('The payment service returned an unreadable response.'); }
    if (!result || result.ok !== true) throw new Error(result && (result.message || result.error) || 'The payment service could not complete the request.');
    return result;
  }

  function setBusy(value) {
    submit.disabled = value;
    submit.textContent = value ? 'Sending…' : 'Buy now KES 1';
    submit.classList.toggle('btn-sending', value);
    amountInput.disabled = value;
    phoneInput.disabled = value;
    consentInput.disabled = value;
    rail.classList.toggle('running', value);
  }

  function finish() {
    clearTimeout(timer);
    timer = null;
    active = null;
    setBusy(false);
    reset.hidden = false;
  }

  function showResult(result) {
    const amount = Number(result.amount || 0);
    price.textContent = amount || amountInput.value || '1';
    if (result.status === 'SUCCESS') {
      state = 'success';
      setStatus('Order complete', 'Payment landed. ASAX Sandbox Test Item · KES 1', 'success', result.receipt);
      checkmark.classList.add('show');
      price.classList.add('price-hit');
      finish();
    } else if (result.status === 'CANCELLED') {
      state = 'error';
      setStatus('Order cancelled', 'The M-Pesa prompt was cancelled on your phone.', 'error');
      finish();
    } else if (result.status === 'FAILED') {
      state = 'error';
      setStatus('Order not completed', 'Tuma did not complete the sandbox payment.', 'error');
      finish();
    } else {
      state = 'phone';
      setStatus('Check your phone', 'Your phone is buzzing. Approve the STK prompt for KES 1.', 'phone', null);
      phoneBuzz.classList.add('show');
      phoneCopy.textContent = 'Check your phone for the STK prompt';
      if (active) poll(0);
    }
  }

  function poll(attempt) {
    const delay = attempt === 0 ? 2500 : Math.min(9000, 4000 + attempt * 1000);
    timer = setTimeout(async () => {
      if (!active || state !== 'phone') return;
      try {
        const result = await post('tumaTestStatus', { checkoutId: active.checkoutId, statusToken: active.statusToken });
        if (result.status === 'SUCCESS' || result.status === 'CANCELLED' || result.status === 'FAILED') {
          showResult(result);
          return;
        }
        phoneCopy.textContent = 'Still waiting on your phone. Approve the STK prompt.';
        if (active && attempt < 10) poll(attempt + 1);
        else if (active) {
          setStatus('Still waiting', 'Still waiting on your phone. Approve the STK prompt.', 'phone');
          finish();
        }
      } catch (error) {
        if (active && attempt < 3) poll(attempt + 1);
        else if (active) {
          setStatus('Status check paused', error.message, 'error');
          finish();
        }
      }
    }, delay);
  }

  function showPin() {
    pinErr.hidden = true;
    pinInput.value = '';
    pinModal.hidden = false;
    pinInput.focus();
  }

  function closePin() {
    pinModal.hidden = true;
    pinErr.hidden = true;
  }

  function startCheckout() {
    const amount = Number(amountInput.value);
    const phone = normalizePhone(phoneInput.value);
    if (!Number.isInteger(amount) || amount < 1 || amount > 99) {
      setStatus('Choose a valid amount', 'Enter a whole KES amount from 1 to 99.', 'error');
      amountInput.focus();
      return;
    }
    if (!phone) {
      setStatus('Check the phone number', 'Enter a valid Safaricom number, for example 0712 345 678.', 'error');
      phoneInput.focus();
      return;
    }
    if (!consentInput.checked) {
      setStatus('Confirm the sandbox test', 'Tick the confirmation box before sending the prompt.', 'error');
      consentInput.focus();
      return;
    }
    clearTimeout(timer);
    active = null;
    state = 'send';
    setBusy(true);
    price.textContent = amount;
    setStatus('Sending prompt', 'Contacting the Tuma gateway…', 'send');
    post('tumaTestStart', { phone: phone, amount: amount, consent: true })
      .then(function (result) {
        active = { checkoutId: result.checkoutId, statusToken: result.statusToken };
        markDone('send');
        setStatus('Check your phone', 'Your phone is buzzing. Approve the STK prompt for KES 1.', 'phone', null);
        phoneBuzz.classList.add('show');
        phoneCopy.textContent = 'Check your phone for the STK prompt';
        poll(0);
      })
      .catch(function (error) {
        state = 'error';
        setStatus('Could not place order', error.message, 'error');
        setBusy(false);
      });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    markDone('details');
    showPin();
  });

  pinForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const pin = String(pinInput.value || '');
    if (pin !== TEST_PIN) {
      pinErr.hidden = false;
      pinModal.classList.remove('shake');
      void pinModal.offsetHeight;
      pinModal.classList.add('shake');
      pinInput.value = '';
      pinInput.focus();
      return;
    }
    markDone('pin');
    closePin();
    startCheckout();
  });

  reset.addEventListener('click', function () {
    clearTimeout(timer);
    active = null;
    state = 'idle';
    form.reset();
    amountInput.value = '1';
    price.textContent = '1';
    price.classList.remove('price-hit');
    checkmark.classList.remove('show');
    phoneBuzz.classList.remove('show');
    reset.hidden = true;
    Object.values(steps).forEach(function (el) { el.classList.remove('active', 'done'); });
    if (steps.details) steps.details.classList.add('active');
    card.classList.remove('card-active');
    setStatus('Ready for your purchase', 'Enter a Safaricom number and buy the KES 1 test item.', 'idle');
    phoneInput.focus();
  });

  // Initial step state
  if (steps.details) steps.details.classList.add('active');
})();
