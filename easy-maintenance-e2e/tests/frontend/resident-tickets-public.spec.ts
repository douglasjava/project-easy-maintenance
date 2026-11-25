import { test, expect, request as playwrightRequest } from '@playwright/test';
import { loginAs, LoginResult } from '../../fixtures/auth';
import { TENANT_A } from '../../fixtures/tenant';

/**
 * TASK-474 — regressão de tela do fluxo público de chamados. Mesmos requisitos de
 * tests/resident-tickets/public-flow.spec.ts (API com limites públicos altos; ADMIN/SÍNDICO de uma organização).
 */
const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:9000';
const API = '/easy-maintenance/api/v1';
test.describe.configure({ mode: 'serial' });

const RUN = String(Date.now()).slice(-4);
const CPF = '39053344705';
let admin: LoginResult;

// O formulário do chamado não liga <label> ao campo (sem htmlFor): o campo é o irmão logo depois do rótulo.
function field(page: import('@playwright/test').Page, label: string) {
  return page.locator('label', { hasText: label }).locator('xpath=following-sibling::*[1]');
}

test.beforeAll(async () => {
  const api = await playwrightRequest.newContext({ baseURL: API_BASE_URL });
  admin = await loginAs(
    api,
    process.env.E2E_RESIDENT_ADMIN_EMAIL ?? TENANT_A.adminEmail,
    process.env.E2E_RESIDENT_ADMIN_PASSWORD ?? TENANT_A.adminPassword,
  );
  // Morador cadastrado pelo síndico em Pessoas, telefone digitado sem máscara (B2).
  const created = await api.post(`${API}/organizations/condo-people`, {
    headers: { Authorization: `Bearer ${admin.token}`, 'X-Org-Id': admin.orgId },
    data: { name: `Morador Tela ${RUN}`, phone: `3195555${RUN}`, role: 'MORADOR', personType: 'PF' },
  });
  expect([200, 201]).toContain(created.status());
  await api.dispose();
});

test.describe('Chamados públicos (tela) — TASK-474', () => {
  test('B1: /chamados/novo e /moradores/novo mostram "Link inválido" sem pedir dados', async ({ page }) => {
    await page.goto('/chamados/novo');
    await expect(page.getByRole('heading', { name: 'Link inválido' })).toBeVisible();
    await expect(page.getByPlaceholder('000.000.000-00')).toHaveCount(0);

    await page.goto('/chamados/novo/meus-chamados');
    await expect(page.getByRole('heading', { name: 'Link inválido' })).toBeVisible();

    await page.goto('/moradores/novo');
    await expect(page.getByRole('heading', { name: 'Link inválido' })).toBeVisible();
    await expect(page.getByLabel('CPF')).toHaveCount(0);
  });

  test('link válido mostra o condomínio e leva aos chamados do CPF', async ({ page }) => {
    await page.goto(`/chamados/${admin.orgId}`);
    await expect(page.getByTestId('organization-name')).not.toBeEmpty();
    await page.getByPlaceholder('000.000.000-00').fill(CPF);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(new RegExp(`/chamados/${admin.orgId}/meus-chamados`));
    await expect(page.getByRole('heading', { name: 'Meus chamados' })).toBeVisible();
    await expect(page.getByText('Não foi possível carregar seus chamados')).toHaveCount(0);
  });

  test('B2: morador cadastrado em Pessoas abre o chamado direto, sem "primeira vez por esse número"', async ({ page }) => {
    await page.goto(`/chamados/${admin.orgId}`);
    await page.getByPlaceholder('000.000.000-00').fill(CPF);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.getByRole('button', { name: 'Abrir novo chamado' }).click();

    await page.getByRole('combobox').selectOption('MANUTENCAO');
    await field(page, 'Seu nome').fill(`Morador Tela ${RUN}`);
    await page.getByPlaceholder('(11) 91234-5678').fill(`3195555${RUN}`);
    await page.getByPlaceholder('Ex.: Bloco B, apto 304').fill('Bloco A, apto 101');
    await field(page, 'O que está acontecendo?').fill(`Regressão tela ${RUN}`);
    await page.getByRole('button', { name: 'Enviar chamado' }).click();

    await expect(page.getByText(`Regressão tela ${RUN}`)).toBeVisible();
    await expect(page.getByText('primeira vez que você fala com a gente')).toHaveCount(0);
  });
});
