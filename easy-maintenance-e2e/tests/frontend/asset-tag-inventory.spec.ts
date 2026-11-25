import { test, expect, request as playwrightRequest, Page } from '@playwright/test';
import { loginAs, LoginResult } from '../../fixtures/auth';
import { TENANT_A } from '../../fixtures/tenant';

/**
 * TASK-475: regressão da etiqueta QR do patrimônio e do leitor dentro da Conferência.
 *
 *  - A câmera do celular abre o link da etiqueta numa ABA NOVA, sem as marcas de sessão da aba (sessionStorage). O
 *    gestor logado tem de ver a visão de gestão mesmo assim (antes caía na visão de visitante).
 *  - Visitante continua vendo só a identificação, sem ser mandado para o login, e ganha "Entrar para conferir".
 *  - "Ler etiqueta" na Conferência: leitura simulada (sem câmera no navegador de teste), avisos e busca pelo número.
 *
 * Requisitos: API e web rodando; ADMIN/SÍNDICO de uma organização (padrão TENANT_A, ou E2E_ASSET_ADMIN_EMAIL /
 * E2E_ASSET_ADMIN_PASSWORD). A web precisa rodar em modo dev (a leitura simulada não existe no build de produção).
 * Abre uma conferência se não houver nenhuma em andamento.
 */
const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:9000';
const API = '/easy-maintenance/api/v1';
test.describe.configure({ mode: 'serial' });

const RUN = String(Date.now()).slice(-6);
const EMAIL = process.env.E2E_ASSET_ADMIN_EMAIL ?? TENANT_A.adminEmail;
const PASSWORD = process.env.E2E_ASSET_ADMIN_PASSWORD ?? TENANT_A.adminPassword;

let admin: LoginResult;
let asset: { id: number; number: number; displayNumber: string; tagToken: string; name: string };
let checkId: number;

/** Sessão só no cookie (como a aba aberta pela câmera): nenhuma marca no armazenamento da aba. */
async function cookieOnlySession(page: Page) {
  const res = await page.request.post(`${API_BASE_URL}${API}/auth/login`, { data: { email: EMAIL, password: PASSWORD, remember: false } });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

test.describe('Câmera liberada para o leitor — TASK-475', () => {
  test('o site libera a câmera para si mesmo (Permissions-Policy)', async ({ request }) => {
    // Com "camera=()" o navegador recusa a câmera sem perguntar e o leitor mostra "Não foi possível abrir a câmera".
    const res = await request.get('/fixed-assets/inventory-checks');
    const policy = res.headers()['permissions-policy'] ?? '';
    expect(policy).toMatch(/camera=\(self\)/);
  });
});

test.describe('Etiqueta do patrimônio e leitor da Conferência — TASK-475', () => {
  test.beforeAll(async () => {
    const api = await playwrightRequest.newContext({ baseURL: API_BASE_URL });
    admin = await loginAs(api, EMAIL, PASSWORD);
    const headers = { Authorization: `Bearer ${admin.token}`, 'X-Org-Id': admin.orgId };
    const created = await api.post(`${API}/fixed-assets`, { headers, data: { name: `Regressão etiqueta ${RUN}`, location: 'Portaria E2E' } });
    expect(created.status()).toBeLessThan(300);
    asset = await created.json();

    const current = await api.get(`${API}/fixed-assets/inventory-checks/current`, { headers });
    if (current.status() === 200 && (await current.text())) {
      checkId = (await current.json()).summary.id;
    } else {
      const started = await api.post(`${API}/fixed-assets/inventory-checks`, { headers });
      expect(started.status()).toBeLessThan(300);
      checkId = (await started.json()).summary.id;
    }
    // A conferência guarda a lista de bens ao abrir: um bem criado depois ainda pode ser marcado pela etiqueta.
    await api.dispose();
  });

  test('visitante vê só a identificação, "Avisar um problema" e "Entrar para conferir"', async ({ page }) => {
    await page.goto(`/asset-tags/${asset.tagToken}`);
    await expect(page.getByRole('heading', { name: asset.name })).toBeVisible();
    await expect(page.getByText('Encontrado aqui')).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`/asset-tags/${asset.tagToken}$`)); // não foi mandado para o login
    const signIn = page.getByTestId('asset-tag-sign-in');
    await expect(signIn).toHaveAttribute('href', `/login?next=${encodeURIComponent(`/asset-tags/${asset.tagToken}`)}`);
  });

  test('gestor logado numa aba nova (sem marcas de sessão) vê a visão de gestão e marca o bem', async ({ page }) => {
    await cookieOnlySession(page);
    await page.goto(`/asset-tags/${asset.tagToken}`);
    expect(await page.evaluate(() => sessionStorage.getItem('isLoggedIn') ?? localStorage.getItem('isLoggedIn'))).toBeNull();

    await expect(page.getByText('Conferência em andamento')).toBeVisible();
    await expect(page.getByTestId('asset-tag-sign-in')).toHaveCount(0);
    // Sem as marcas, o resto do sistema pede login: a ficha completa passa pelo login e volta.
    await expect(page.getByRole('link', { name: 'Abrir ficha completa' }))
      .toHaveAttribute('href', `/login?next=${encodeURIComponent(`/fixed-assets/${asset.id}`)}`);

    await page.getByRole('button', { name: /Encontrado aqui/ }).click();
    await expect(page.getByText(/Já marcado nesta conferência/)).toBeVisible();
  });

  test('"Ler etiqueta" na Conferência: avisos, leitura e busca pelo número sem sair da tela', async ({ page }) => {
    const session = await cookieOnlySession(page);
    // A tela da conferência é do sistema logado: grava as marcas como o login faz.
    await page.addInitScript(([orgId, id, role]) => {
      sessionStorage.setItem('isLoggedIn', '1');
      sessionStorage.setItem('organizationCode', orgId);
      sessionStorage.setItem('userId', id);
      sessionStorage.setItem('userRole', role);
    }, [admin.orgId, String(session.id), String(session.role)]);

    await page.goto(`/fixed-assets/inventory-checks/${checkId}`);
    await expect(page.getByText(/leia .*câmera do celular, logado/i)).toHaveCount(0);
    await page.getByRole('button', { name: 'Ler etiqueta' }).click();
    const scanner = page.getByTestId('inventory-scanner');
    await expect(scanner).toBeVisible();
    // Navegador de teste sem câmera: orientação + campo do número.
    await expect(page.getByTestId('scanner-camera-unavailable').or(page.getByTestId('scanner-camera-denied'))).toBeVisible();

    const scan = (text: string) => page.evaluate(async (t) => {
      await (window as unknown as { __scanAssetTagForTest: (s: string) => Promise<void> }).__scanAssetTagForTest(t);
    }, text);
    const message = page.getByTestId('scanner-message');

    await scan('https://exemplo.com/qualquer-coisa');
    await expect(message).toHaveText('Este QR Code não é uma etiqueta de patrimônio.');
    await scan('https://www.easymaintenance.com.br/asset-tags/naoExiste12345678');
    await expect(message).toContainText('Etiqueta não encontrada');

    await scan(`https://www.easymaintenance.com.br/asset-tags/${asset.tagToken}`);
    await expect(scanner.getByText(asset.name)).toBeVisible();
    await scanner.getByRole('button', { name: /Encontrado aqui/ }).click();
    await expect(message).toContainText(`${asset.displayNumber} – ${asset.name} marcado`);

    await page.getByTestId('scanner-manual-input').fill('999999');
    await scanner.getByRole('button', { name: 'Buscar' }).click();
    await expect(message).toContainText('Nenhum bem com o número');
    await page.getByTestId('scanner-manual-input').fill(`pat ${asset.number}`);
    await scanner.getByRole('button', { name: 'Buscar' }).click();
    await expect(scanner.getByText(asset.name)).toBeVisible();
    await expect(scanner.getByText(/Já marcado nesta conferência/)).toBeVisible();

    await scanner.getByRole('button', { name: 'Fechar' }).click();
    await expect(scanner).toHaveCount(0);
  });
});
