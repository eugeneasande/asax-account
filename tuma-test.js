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
  const price = document.getElementById('price');
  const rail = document.getElementById('rail');

  let active = null;
  let timer = null;

  function normalizePhone(value) {
    let digits = String(value || '').replace(/\D/g, '');
    if (/^0[17]\d{8}$/.test(digits)) digits = '254' + digits.slice(1);
    else if (/^[17]\d{8}$/.test(digits)) digits = '254' + digits;
    return /^254[17]\d{8}$/.test(digits) ? digits : '';
  }

  function setStatus(title, copy, state, receiptText) {
    status.dataset.state = state || 'idle';
    statusTitle.textContent = title;
    statusCopy.textContent = copy;
    if (receiptText) {
      receipt.hidden = false;
      receipt.textContent = 'Receipt · ' + receiptText;
    } else {
      receipt.hidden = true;
      receipt.textContent = '';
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
    submit.textContent = value ? 'Waiting for M-Pesa…' : 'Send M-Pesa prompt';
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
      setStatus('Payment received', 'The Tuma sandbox payment completed successfully.', 'success', result.receipt);
      finish();
    } else if (result.status === 'CANCELLED') {
      setStatus('Payment cancelled', result.desc || 'The M-Pesa prompt was cancelled on the phone.', 'error');
      finish();
    } else if (result.status === 'FAILED') {
      setStatus('Payment not completed', result.desc || 'Tuma did not complete the sandbox payment.', 'error');
      finish();
    } else {
      setStatus('Approve the prompt', result.desc || 'Enter your M-Pesa PIN on the phone to continue.', 'pending');
    }
  }

  function poll(attempt) {
    const delay = attempt === 0 ? 3000 : Math.min(10000, 5000 + attempt * 1000);
    timer = setTimeout(async () => {
      if (!active) return;
      try {
        const result = await post('tumaTestStatus', { checkoutId: active.checkoutId, statusToken: active.statusToken });
        showResult(result);
        if (active && attempt < 10) poll(attempt + 1);
        else if (active) {
          setStatus('Still waiting', 'Tuma has not returned a final result yet. Keep this page open and check again shortly.', 'pending');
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
    setBusy(true);
    price.textContent = amount;
    setStatus('Contacting Tuma', 'Preparing the sandbox M-Pesa prompt…', 'pending');
    post('tumaTestStart', { phone: phone, amount: amount, consent: true })
      .then(function (result) {
        active = { checkoutId: result.checkoutId, statusToken: result.statusToken };
        setStatus('Prompt sent', result.message || 'Approve the M-Pesa prompt on the phone.', 'pending');
        poll(0);
      })
      .catch(function (error) {
        setStatus('Could not start the test', error.message, 'error');
        setBusy(false);
      });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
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
    closePin();
    startCheckout();
  });

  reset.addEventListener('click', function () {
    clearTimeout(timer);
    active = null;
    form.reset();
    amountInput.value = '1';
    price.textContent = '1';
    reset.hidden = true;
    setStatus('Ready for a sandbox test', 'Enter a Safaricom number to begin.', 'idle');
    phoneInput.focus();
  });
})();
