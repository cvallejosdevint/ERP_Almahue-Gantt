/**
 * Entrada @playwright/test (usa launcher CLI para suite completa).
 * @tags suplencia, fase2
 */
import { test } from '@playwright/test';

test.describe('Suplencia usuario vacaciones', () => {
  test('ejecutar via npm run test:suplencia en qa-e2e', () => {
    test.skip(
      true,
      'Suite canonica: cd ERP/qa-e2e && npm run test:suplencia (Chromium + informe en docs/qa/resultados)',
    );
  });
});