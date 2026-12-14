import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  verificar: vi.fn(), get: vi.fn(), set: vi.fn(), update: vi.fn(), delete: vi.fn(), createUser: vi.fn(),
  getApps: vi.fn(), initializeApp: vi.fn(), cert: vi.fn(),
}));
vi.mock('../lib/autenticacaoApi.mjs', async original => ({ ...await original<typeof import('../lib/autenticacaoApi.mjs')>(), verificarUsuario: mocks.verificar }));
vi.mock('firebase-admin', () => ({ default: {} }));
vi.mock('firebase-admin/app', () => ({ getApps: mocks.getApps, initializeApp: mocks.initializeApp, cert: mocks.cert }));
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ createUser: mocks.createUser }) }));
vi.mock('firebase-admin/firestore', () => {
  const ref = { get: mocks.get, set: mocks.set, update: mocks.update, delete: mocks.delete };
  const db = { doc: () => ref, collection: () => ({ doc: () => ({ collection: () => ({ doc: () => ref, get: mocks.get }) }) }) };
  return { getFirestore: () => db, FieldValue: { serverTimestamp: () => 'timestamp' } };
});
import handler from '../api/usuarios.js';
const resposta = () => ({ setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis(), end: vi.fn() });
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getApps.mockReturnValue([{}]);
  mocks.verificar.mockResolvedValue({ uid: 'admin', role: 'admin', email: 'admin@example.com' });
  mocks.get.mockResolvedValue({ data: () => ({ role: 'midia' }) });
  mocks.createUser.mockResolvedValue({ uid: 'novo-uid' });
});
afterEach(() => vi.unstubAllEnvs());
describe('inicialização do Firebase na API de usuários', () => {
  it('cria o usuário via SDK modular com a chave normalizada e o projeto da conta', async () => {
    mocks.getApps.mockReturnValue([]);
    mocks.cert.mockReturnValue('credencial');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', undefined);
    vi.stubEnv('FIREBASE_SERVICE_ACCOUNT_KEY', JSON.stringify({ project_id: 'projeto-conta', private_key: 'a\\nb\\nc' }));
    const res = resposta();
    await handler({ method: 'POST', body: { email: 'novo@example.com', password: 'senha123', nome: 'Novo', role: 'midia' } }, res);

    expect(mocks.cert).toHaveBeenCalledWith({ project_id: 'projeto-conta', private_key: 'a\nb\nc' });
    expect(mocks.initializeApp).toHaveBeenCalledWith({ credential: 'credencial', projectId: 'projeto-conta' });
    expect(mocks.createUser).toHaveBeenCalledWith({ email: 'novo@example.com', password: 'senha123', displayName: 'Novo' });
    expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ criadoEm: 'timestamp' }));
    expect(res.status).toHaveBeenCalledWith(201);
  });
  it('lista usuários com o projeto padrão quando não há conta de serviço configurada', async () => {
    mocks.getApps.mockReturnValue([]);
    vi.stubEnv('FIREBASE_SERVICE_ACCOUNT_KEY', undefined);
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', undefined);
    mocks.get.mockResolvedValue({ docs: [] });
    const res = resposta();
    await handler({ method: 'GET' }, res);

    expect(mocks.cert).not.toHaveBeenCalled();
    expect(mocks.initializeApp).toHaveBeenCalledWith({ projectId: 'paineldeaulas-e34da' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ usuarios: [] });
  });
});
describe('papéis na API de usuários', () => {
  it.each([401, 403])('nega acesso com %s', async status => {
    mocks.verificar.mockRejectedValue(Object.assign(new Error('detalhes internos'), { status }));
    const res = resposta();
    await handler({ method: 'GET', headers: {} }, res);
    expect(res.status).toHaveBeenCalledWith(status);
    expect(JSON.stringify(res.json.mock.calls)).not.toContain('detalhes internos');
    expect(mocks.get).not.toHaveBeenCalled();
  });
  it.each(['POST', 'PUT'])('valida role no %s', async method => {
    const res = resposta();
    await handler({ method, body: { uid: 'alvo', role: 'inventado' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it.each(['POST', 'PUT'])('admin não concede super_admin via %s', async method => {
    const res = resposta();
    await handler({ method, body: { uid: 'alvo', role: 'super_admin' } }, res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it.each(['PUT', 'DELETE'])('admin não altera super_admin via %s', async method => {
    mocks.get.mockResolvedValue({ data: () => ({ role: 'super_admin' }) });
    const res = resposta();
    await handler({ method, body: { uid: 'alvo', ativo: false }, query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(mocks.delete).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('super_admin pode criar outro super_admin', async () => {
    mocks.verificar.mockResolvedValue({ uid: 'super', role: 'super_admin', email: 'super@example.com' });
    const res = resposta();
    await handler({ method: 'POST', body: { nome: 'Novo', email: 'novo@example.com', password: 'senha', role: 'super_admin' } }, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ role: 'super_admin', ativo: true }));
  });
  it('não expõe erro interno ao criar conta', async () => {
    mocks.createUser.mockRejectedValue(new Error('credencial privada'));
    const res = resposta();
    await handler({ method: 'POST', body: { nome: 'Novo', email: 'novo@example.com', password: 'senha', role: 'admin' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(res.json.mock.calls)).not.toContain('credencial privada');
  });
});
