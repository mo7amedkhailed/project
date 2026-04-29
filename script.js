let currentInput = '';
let lastResult = null;
let justCalculated = false;

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

function updateDisplay(value) {
  resultEl.textContent = value;
  resultEl.classList.toggle('small', value.toString().length > 10);
  resultEl.classList.toggle('error', typeof value === 'string' && value.includes('خطأ'));
}

function appendNumber(num) {
  if (justCalculated) {
    currentInput = '';
    justCalculated = false;
  }
  if (currentInput.length >= 16) return;
  currentInput += num;
  updateDisplay(currentInput);
}

function appendDot() {
  if (justCalculated) {
    currentInput = '0';
    justCalculated = false;
  }
  const parts = currentInput.split(/[\+\-\*\/]/);
  const lastPart = parts[parts.length - 1];
  if (lastPart.includes('.')) return;
  if (lastPart === '' || isOperatorChar(currentInput.slice(-1))) {
    currentInput += '0';
  }
  currentInput += '.';
  updateDisplay(currentInput);
}

function appendOperator(op) {
  justCalculated = false;
  if (currentInput === '' && lastResult !== null) {
    currentInput = String(lastResult);
  }
  if (currentInput === '') return;
  if (isOperatorChar(currentInput.slice(-1))) {
    currentInput = currentInput.slice(0, -1);
  }
  currentInput += op;
  const display = currentInput
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
  expressionEl.textContent = display;
  updateDisplay(display.slice(-1) === display.slice(-1) ? currentInput.split(/[\+\-\*\/]/).filter(Boolean).pop() || '0' : '0');
}

function isOperatorChar(ch) {
  return ['+', '-', '*', '/'].includes(ch);
}

function clearAll() {
  currentInput = '';
  lastResult = null;
  justCalculated = false;
  expressionEl.textContent = '';
  updateDisplay('0');
}

function clearEntry() {
  if (currentInput === '') return;
  currentInput = currentInput.slice(0, -1);
  if (currentInput === '') {
    updateDisplay('0');
  } else {
    const display = currentInput
      .replace(/\*/g, '×')
      .replace(/\//g, '÷')
      .replace(/-/g, '−');
    updateDisplay(display);
  }
}

function calculate() {
  if (currentInput === '') return;

  const expression = expressionEl.textContent;
  expressionEl.textContent = (expression || currentInput
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')) + ' =';

  try {
    const sanitized = currentInput.replace(/[^0-9\+\-\*\/\.%]/g, '');
    if (!sanitized || isOperatorChar(sanitized.slice(-1))) {
      throw new Error('تعبير غير صالح');
    }

    // Handle percentage
    const withPercent = sanitized.replace(/(\d+\.?\d*)%/g, (_, n) => `(${n}/100)`);

    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + withPercent + ')')();

    if (!isFinite(result)) throw new Error('خطأ: قسمة على صفر');

    const formatted = parseFloat(result.toPrecision(12)).toString();
    lastResult = formatted;
    currentInput = formatted;
    justCalculated = true;
    updateDisplay(formatted);
  } catch {
    updateDisplay('خطأ');
    currentInput = '';
    justCalculated = false;
    expressionEl.textContent = '';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
  else if (e.key === '.') appendDot();
  else if (e.key === '+') appendOperator('+');
  else if (e.key === '-') appendOperator('-');
  else if (e.key === '*') appendOperator('*');
  else if (e.key === '/') { e.preventDefault(); appendOperator('/'); }
  else if (e.key === '%') appendOperator('%');
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') clearEntry();
  else if (e.key === 'Escape') clearAll();
});
