(() => {
  'use strict';

  const num1Input = document.getElementById('num1');
  const num2Input = document.getElementById('num2');
  const opButtons = document.querySelectorAll('.key.op');
  const clearBtn = document.getElementById('clear-btn');
  const runBtn = document.getElementById('run-btn');
  const tape = document.getElementById('tape');
  const tapeWindow = document.getElementById('tape-window');
  const eggOverlay = document.getElementById('egg-overlay');
  const eggVideo = document.getElementById('egg-video');

  const OP_SYMBOL = { '1': '+', '2': '-', '3': '*', '4': '/' };

  let choice = null;

  function setChoice(value) {
    choice = value;
    opButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.choice === value ? 'true' : 'false');
    });
    runBtn.disabled = !choice;
  }

  function addLine(text, className) {
    const line = document.createElement('pre');
    line.className = 'tape-line' + (className ? ` ${className}` : '');
    line.textContent = text;
    tape.appendChild(line);
    tapeWindow.scrollTop = 0;
    tape.scrollTop = tape.scrollHeight;
  }

  function formatNum(n) {
    // mirrors Python's float printing: no trailing ".0" noise beyond what float() gives
    return Number.isInteger(n) ? n.toFixed(1) : String(n);
  }

  function runCalculation() {
    const num1 = parseFloat(num1Input.value);
    const num2 = parseFloat(num2Input.value);

    if (Number.isNaN(num1) || Number.isNaN(num2)) {
      addLine('Enter both numbers first.', 'error');
      return;
    }

    addLine('='.repeat(33));

    const n1 = formatNum(num1);
    const n2 = formatNum(num2);
    const sym = OP_SYMBOL[choice];

    if (choice === '4' && num2 === 0) {
      addLine('Error: Cannot divide by zero.', 'error');
      return;
    }

    let result;
    switch (choice) {
      case '1': result = num1 + num2; break;
      case '2': result = num1 - num2; break;
      case '3': result = num1 * num2; break;
      case '4': result = num1 / num2; break;
      default:
        addLine('Invalid choice.', 'error');
        return;
    }

    addLine(`${n1} ${sym} ${n2} = ${result}`, 'result');

    if (choice === '1' && num1 === 1 && num2 === 1) {
      showEgg();
    }
  }

  function showEgg() {
    if (!eggOverlay || !eggVideo) return;
    eggOverlay.classList.remove('hidden');
    requestAnimationFrame(() => eggOverlay.classList.add('show'));
    eggVideo.currentTime = 0;
    eggVideo.play().catch(() => {});
  }

  function hideEgg() {
    if (!eggOverlay || !eggVideo) return;
    eggOverlay.classList.remove('show');
    eggVideo.pause();
    setTimeout(() => eggOverlay.classList.add('hidden'), 500);
  }

  opButtons.forEach((btn) => {
    btn.addEventListener('click', () => setChoice(btn.dataset.choice));
  });

  clearBtn.addEventListener('click', () => {
    num1Input.value = '';
    num2Input.value = '';
    setChoice(null);
    tape.innerHTML = `<pre class="tape-line banner">=================================
        SLS CALCULATOR
=================================</pre>`;
  });

  runBtn.addEventListener('click', runCalculation);

  [num1Input, num2Input].forEach((input) => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !runBtn.disabled) runCalculation();
    });
  });

  // Optional easter-egg wiring — guarded so a missing overlay/video
  // element never breaks the calculator's own buttons above.
  if (eggOverlay) eggOverlay.addEventListener('click', hideEgg);
  if (eggVideo) eggVideo.addEventListener('ended', hideEgg);
})();
