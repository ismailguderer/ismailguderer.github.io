/** Decimal button switching point <-> comma; the setting itself lives with the tools, so both read the same value. */
import { getDecimal, setDecimal, onDecimalChange } from '@bio-assist/decimal.js';

export function bindDecimalToggle() {
  const render = () => {
    const mode = getDecimal();
    document.documentElement.dataset.decimal = mode;
    document.querySelectorAll('[data-decimal-label]').forEach((l) => { l.textContent = `Decimal: ${mode === 'comma' ? 'Comma' : 'Point'}`; });
  };
  render();
  onDecimalChange(render);
  document.querySelectorAll('[data-decimal-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    setDecimal(getDecimal() === 'comma' ? 'point' : 'comma');
  }));
}
