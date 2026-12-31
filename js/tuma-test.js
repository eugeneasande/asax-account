(() => {
  'use strict';

  const FIN_API = 'https://script.google.com/macros/s/AKfycbxYUAqclRg8QeqmK1OWlKwoJEbHD-mVjE8y96vsopIU55yJXwHXbrUHfwjGFsuyfny7Zw/exec';
  const TEST_PIN = '1234';
  const POLL_INTERVAL_MS = 3000;
  const MAX_POLL_ATTEMPTS = 35;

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
  const card = document.getElementById('card');
  const price = document.getElementById('price');
  const wait = document.getElementById('wait');
  const waitTitle = document.getElementById('wait-title');
  const waitCopy = document.getElementById('wait-copy');
  const orderRows = document.getElementById('order-rows');
  const receipt = document.getElementById('receipt');
  const checkmark = document.getElementById('checkmark');

  let active = null;
  let timer = null;
  let state = 'idle';

  function normalizePhone(value) {
    let digits = String(value || '').replace(/\D/g, '');
    if (/^0[17]\d{8}$/.test(digits)) digits = '254' + digits.slice(1);
    else if (/^[17]\d{8}$/.test(digits)) digits = '254' + digits;
    return /^254[17]\d{8}$/.test(digits) ? digits : '';
  }

  function setStatus(title, copy) {
    if (waitTitle) waitTitle.textContent = title;
    if (waitCopy) waitCopy.textContent = copy;
    if (wait) {
      wait.hidden = false;
      wait.className = 'wait';
    }
    if (orderRows) orderRows.hidden = true;
    if (receipt) receipt.hidden = true;
    if (checkmark) checkmark.style.display = 'none';
    state = 'wait';
  }

  function setWait(copy) {
    if (wait) {
      wait.hidden = false;
      wait.className = 'wait wait-sending';
    }
    if (waitTitle) waitTitle.textContent = 'Approve on your phone';
    if (waitCopy) waitCopy.textContent = copy;
    if (orderRows) orderRows.hidden = true;
    if (receipt) receipt.hidden = true;
    if (checkmark) checkmark.style.display = 'none';
    state = 'wait';
  }

  function setDone(title, copy, rowsHtml, receiptText) {
    if (wait) {
      wait.hidden = false;
      wait.className = 'wait wait-done';
    }
    if (waitTitle) waitTitle.textContent = title;
    if (waitCopy) waitCopy.textContent = copy;
    if (checkmark) checkmark.style.display = 'block';
    if (orderRows) {
      orderRows.hidden = !rowsHtml;
      orderRows.innerHTML = rowsHtml || '';
    }
    if (receipt) {
      receipt.hidden = !receiptText;
      receipt.textContent = receiptText || '';
    }
    state = 'done';
  }

  function setError(title, copy) {
    if (wait) {
      wait.hidden = false;
      wait.className = 'wait wait-error';
    }
    if (waitTitle) waitTitle.textContent = title;
    if (waitCopy) waitCopy.textContent = copy;
    if (orderRows) orderRows.hidden = true;
    if (receipt) receipt.hidden = true;
    if (checkmark) checkmark.style.display = 'none';
    state = 'error';
  }

  function clearWait() {
    if (wait) wait.hidden = true;
    if (orderRows) orderRows.hidden = true;
    if (receipt) receipt.hidden = true;
    if (checkmark) checkmark.style.display = 'none';
    state = 'idle';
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
    if (submit) {
      submit.disabled = value;
      submit.textContent = value ? 'Sending…' : 'Buy now KES 1';
      submit.classList.toggle('sending', value);
    }
    if (amountInput) amountInput.disabled = value;
    if (phoneInput) phoneInput.disabled = value;
    if (consentInput) consentInput.disabled = value;
  }

  function finish() {
    clearTimeout(timer);
    timer = null;
    active = null;
    setBusy(false);
    if (reset) reset.hidden = false;
  }

  function poll(attempt) {
    const delay = POLL_INTERVAL_MS;
    timer = setTimeout(async () => {
      if (!active || state !== 'wait') return;
      try {
        const result = await post('tumaTestStatus', { checkoutId: active.checkoutId, statusToken: active.statusToken });
        const status = String(result.status || '').toUpperCase();
        if (status === 'PENDING') {
          if (active && attempt < MAX_POLL_ATTEMPTS - 1) poll(attempt + 1);
          else if (active) {
            setError('Still waiting', 'Tuma has not answered yet. If you approved the prompt, your order will update shortly.');
            finish();
          }
          return;
        }
        if (status === 'SUCCESS') {
          const amount = Number(result.amount || 0);
          if (price) price.textContent = amount || (amountInput ? amountInput.value : '1') || '1';
          const rows = '<div class="order-row"><span>Product</span><b class="mono">ASAX Sandbox Test Item</b></div><div class="order-row"><span>Amount</span><b class="mono">KES ' + amount + '</b></div><div class="order-row"><span>Reference</span><b class="mono">' + (result.checkoutId || 'N/A') + '</b></div><div class="order-row"><span>When</span><b class="mono">Just now</b></div>';
          setDone('Order complete', 'Payment landed. ASAX Sandbox Test Item · KES ' + amount, rows, 'Order #··· · ASAX Sandbox Test Item · KES ' + amount + ' · ' + (result.receipt || 'paid'));
          finish();
        } else if (status === 'CANCELLED') {
          setError('Order cancelled', 'The M-Pesa prompt was cancelled on your phone.');
          finish();
        } else {
          setError('Order not completed', 'Tuma did not complete the sandbox payment.');
          finish();
        }
      } catch (error) {
        if (active && attempt < 3) poll(attempt + 1);
        else if (active) {
          setError('Status check paused', error.message);
          finish();
        }
      }
    }, delay);
  }

  function showPin() {
    if (pinErr) pinErr.hidden = true;
    if (pinInput) pinInput.value = '';
    if (pinModal) pinModal.hidden = false;
    if (pinInput) pinInput.focus();
  }

  function closePin() {
    if (pinModal) pinModal.hidden = true;
    if (pinErr) pinErr.hidden = true;
  }

  function startCheckout() {
    if (!amountInput || !phoneInput || !consentInput) {
      setError('Checkout not ready', 'Page elements missing. Please refresh and try again.');
      return;
    }
    const amount = Number(amountInput.value);
    const phone = normalizePhone(phoneInput.value);
    if (!Number.isInteger(amount) || amount < 1 || amount > 99) {
      setError('Choose a valid amount', 'Enter a whole KES amount from 1 to 99.');
      amountInput.focus();
      return;
    }
    if (!phone) {
      setError('Check the phone number', 'Enter a valid Safaricom number, for example 0712 345 678.');
      phoneInput.focus();
      return;
    }
    if (!consentInput.checked) {
      setError('Confirm the sandbox test', 'Tick the confirmation box before sending the prompt.');
      consentInput.focus();
      return;
    }
    clearTimeout(timer);
    active = null;
    state = 'sending';
    setBusy(true);
    clearWait();
    setStatus('Contacting Tuma', 'Preparing your M-Pesa prompt…');
    post('tumaTestStart', { phone: phone, amount: amount, consent: true })
      .then(function (result) {
        active = { checkoutId: result.checkoutId, statusToken: result.statusToken };
        const amount = Number(result.amount || 0);
        if (price) price.textContent = amount || '1';
        const phoneDisplay = phoneInput ? phoneInput.value : '';
        setWait('Approve KES ' + amount + ' on ' + phoneDisplay + ' by entering your M-Pesa PIN. You can close this page and we will tell you the result.');
        poll(0);
      })
      .catch(function (error) {
        state = 'error';
        setError('Could not place order', error.message);
        setBusy(false);
        finish();
      });
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      showPin();
    });
  }

  if (pinForm) {
    pinForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const pin = String(pinInput ? pinInput.value : '');
    if (pin !== TEST_PIN) {
      if (pinErr) pinErr.hidden = false;
      if (pinModal) {
        pinModal.classList.remove('shake');
        void pinModal.offsetHeight;
        pinModal.classList.add('shake');
      }
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
      return;
    }
    closePin();
    startCheckout();
  });
  }

  if (reset) {
    reset.addEventListener('click', function () {
    clearTimeout(timer);
    active = null;
    state = 'idle';
    if (form) form.reset();
    if (amountInput) amountInput.value = '1';
    if (price) price.textContent = '1';
    clearWait();
    if (reset) reset.hidden = true;
    if (phoneInput) phoneInput.focus();
    });
  }

  // Initial state
  if (wait) wait.hidden = true;
  if (price) price.textContent = amountInput ? amountInput.value : '1';
})();
