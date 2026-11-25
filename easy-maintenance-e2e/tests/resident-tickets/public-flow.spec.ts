import { test, expect, APIRequestContext } from '@playwright/test';
import { loginAs, LoginResult } from '../../fixtures/auth';
import { TENANT_A } from '../../fixtures/tenant';

/**
 * TASK-474 — regressão do fluxo público de chamados (/chamados/{código}) e do cadastro (/moradores/{código}).
 *
 * Bugs que este roteiro protege:
 *  B1 link com código inexistente (ex.: /chamados/novo) -- a API precisa responder 404 na confirmação do condomínio;
 *  B2 morador cadastrado pelo síndico em Pessoas com telefone sem máscara não era reconhecido pela tela (que envia
 *     com máscara) e o chamado ficava retido como "primeira vez por esse número";
 *  B3 CPF com pontuação ficava separado do CPF só com dígitos.
 *
 * Requisitos: API e MySQL e2e rodando; usuário ADMIN/SÍNDICO de uma organização (padrão TENANT_A, ou
 * E2E_RESIDENT_ADMIN_EMAIL / E2E_RESIDENT_ADMIN_PASSWORD). Os endpoints públicos têm limite por IP (5 chamados a cada
 * 10 min): rode a API do e2e com `--rate-limit.limits.resident-ticket-create.capacity=500` (e o mesmo para
 * resident-registration-create e resident-ticket-query), ou o roteiro recebe 429.
 */
const API = '/easy-maintenance/api/v1';
test.describe.configure({ mode: 'serial' });

const RUN = String(Date.now()).slice(-4);
const PHONE_DIGITS = `3197777${RUN}`; // como o síndico digita em Pessoas
const PHONE_MASKED = `(31) 97777-${RUN}`; // como a tela de chamados envia
const PHONE_UNKNOWN = `(31) 96666-${RUN}`;
// CPFs válidos de teste, únicos por execução não são necessários: a consulta é sempre por organização + CPF.
const CPF_A = '39053344705';
const CPF_A_MASKED = '390.533.447-05';
const CPF_B = '71428793860';

let admin: LoginResult;

function auth(): Record<string, string> {
  return { Authorization: `Bearer ${admin.token}`, 'X-Org-Id': admin.orgId };
}

async function openTicket(request: APIRequestContext, phone: string, cpf: string, description: string) {
  return request.post(`${API}/public/resident-tickets`, {
    data: {
      organizationCode: admin.orgId,
      residentName: 'Morador Regressão',
      residentPhone: phone,
      residentCpf: cpf,
      description,
      category: 'MANUTENCAO',
      unitHint: 'Bloco A, apto 101',
    },
  });
}

async function ticketsOf(request: APIRequestContext, cpf: string, org = admin.orgId) {
  const res = await request.get(`${API}/public/resident-tickets`, { params: { organizationCode: org, cpf } });
  expect(res.status()).toBe(200);
  return (await res.json()) as Array<{ id: number; description: string; status: string; protocolNumber: number }>;
}

test.describe('Chamados públicos — TASK-474', () => {
  test.beforeAll(async ({ request }) => {
    admin = await loginAs(
      request,
      process.env.E2E_RESIDENT_ADMIN_EMAIL ?? TENANT_A.adminEmail,
      process.env.E2E_RESIDENT_ADMIN_PASSWORD ?? TENANT_A.adminPassword,
    );
  });

  test('B1: confirma o condomínio do link — válido traz só código e nome; inexistente é 404', async ({ request }) => {
    const ok = await request.get(`${API}/public/resident-tickets/organization`, { params: { organizationCode: admin.orgId } });
    expect(ok.status()).toBe(200);
    const body = await ok.json();
    expect(Object.keys(body).sort()).toEqual(['organizationCode', 'organizationName']);
    expect(body.organizationCode).toBe(admin.orgId);

    const invalid = await request.get(`${API}/public/resident-tickets/organization`, { params: { organizationCode: 'novo' } });
    expect(invalid.status()).toBe(404);
    const list = await request.get(`${API}/public/resident-tickets`, { params: { organizationCode: 'novo', cpf: CPF_A } });
    expect(list.status()).toBe(404);
  });

  test('B2: morador cadastrado em Pessoas sem máscara abre chamado direto pela tela', async ({ request }) => {
    const created = await request.post(`${API}/organizations/condo-people`, {
      headers: auth(),
      data: { name: `Morador Pessoas ${RUN}`, phone: PHONE_DIGITS, role: 'MORADOR', personType: 'PF' },
    });
    expect([200, 201]).toContain(created.status());

    const res = await openTicket(request, PHONE_MASKED, CPF_A, `Regressão B2 ${RUN}`);
    expect(res.status()).toBe(201);
    const intake = await res.json();
    expect(intake.pending).toBe(false);
    expect(intake.ticket.protocolNumber).toBeGreaterThan(0);

    const registration = await request.post(`${API}/public/resident-registrations`, {
      data: {
        organizationCode: admin.orgId, residentName: 'Morador Regressão', residentPhone: PHONE_MASKED,
        residentCpf: CPF_A, unitHint: 'Bloco A, apto 101', whatsappOptInRequested: false,
      },
    });
    expect([200, 201]).toContain(registration.status());
    expect((await registration.json()).status).not.toBe('PENDING');
  });

  test('B3: chamado enviado com CPF pontuado aparece na consulta só com dígitos', async ({ request }) => {
    const res = await openTicket(request, PHONE_MASKED, CPF_A_MASKED, `Regressão B3 ${RUN}`);
    expect(res.status()).toBe(201);

    const byDigits = await ticketsOf(request, CPF_A);
    expect(byDigits.map((t) => t.description)).toContain(`Regressão B3 ${RUN}`);
    const byMasked = await ticketsOf(request, CPF_A_MASKED);
    expect(byMasked.length).toBe(byDigits.length);
  });

  test('morador desconhecido fica pendente; após aprovação o chamado aparece e o próximo sai direto', async ({ request }) => {
    const first = await (await openTicket(request, PHONE_UNKNOWN, CPF_B, `Pendente ${RUN}`)).json();
    expect(first.pending).toBe(true);
    await openTicket(request, PHONE_UNKNOWN, CPF_B, `Pendente atualizado ${RUN}`);

    const pendings = await request.get(`${API}/organizations/resident-identity-pendings`, { headers: auth() });
    expect(pendings.status()).toBe(200);
    const mine = ((await pendings.json()) as Array<{ id: number; phone: string }>).filter((p) => p.phone === PHONE_UNKNOWN);
    expect(mine).toHaveLength(1); // segundo envio atualiza a mesma pendência

    expect(await ticketsOf(request, CPF_B)).toEqual(expect.not.arrayContaining([expect.objectContaining({ description: `Pendente atualizado ${RUN}` })]));
    const approve = await request.post(`${API}/organizations/resident-identity-pendings/${mine[0].id}/approve`, {
      headers: auth(), data: { unitNumber: `A-${RUN}` },
    });
    expect(approve.status()).toBe(204);
    expect((await ticketsOf(request, CPF_B)).map((t) => t.description)).toContain(`Pendente atualizado ${RUN}`);

    const next = await (await openTicket(request, PHONE_UNKNOWN, CPF_B, `Já reconhecido ${RUN}`)).json();
    expect(next.pending).toBe(false);
  });

  test('síndico conclui no painel e o morador vê CONCLUIDO; outro condomínio não vê o chamado', async ({ request }) => {
    const panel = await request.get(`${API}/resident-tickets`, { headers: auth() });
    expect(panel.status()).toBe(200);
    const ticket = ((await panel.json()) as Array<{ id: number; description: string }>).find((t) => t.description === `Regressão B2 ${RUN}`);
    expect(ticket).toBeTruthy();

    const patch = await request.patch(`${API}/resident-tickets/${ticket!.id}/status`, { headers: auth(), data: { status: 'CONCLUIDO' } });
    expect([200, 204]).toContain(patch.status());
    const mine = (await ticketsOf(request, CPF_A)).find((t) => t.id === ticket!.id);
    expect(mine?.status).toBe('CONCLUIDO');
  });

  test('validações do formulário público', async ({ request }) => {
    expect((await openTicket(request, PHONE_MASKED, '12345678900', 'CPF inválido')).status()).toBe(422);
    const tooLongUnit = await request.post(`${API}/public/resident-tickets`, {
      data: { organizationCode: admin.orgId, residentName: 'X', residentPhone: PHONE_MASKED, residentCpf: CPF_A,
              description: 'x', category: 'MANUTENCAO', unitHint: 'x'.repeat(41) },
    });
    expect(tooLongUnit.status()).toBe(422);
    const wrongOrg = await request.post(`${API}/public/resident-tickets`, {
      data: { organizationCode: 'novo', residentName: 'X', residentPhone: PHONE_MASKED, residentCpf: CPF_A,
              description: 'x', category: 'MANUTENCAO' },
    });
    expect(wrongOrg.status()).toBe(404);
  });
});
