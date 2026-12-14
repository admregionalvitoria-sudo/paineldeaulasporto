// Recebe do robô as aulas do dia tiradas do SPE e troca as aulas daquele dia no painel.
// Protegido pela chave SPE_ROBO_CHAVE (variável de ambiente na Vercel). Sem aulas no lote, nada muda:
// a planilha importada continua valendo.
// Imports modulares: na Vercel, o import padrão do firebase-admin 14 não traz `credential`.
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ErroLote, chaveConfere, isoParaBR, montarAulas, planejarSincronizacaoDia, validarLote } from '../lib/speAulas.mjs';

class ErroCredencial extends Error {}

/** Abre o Firestore com a conta de serviço; erros dizem o que corrigir, sem mostrar o segredo. */
function firestore() {
  const chave = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!chave) return null;
  if (!getApps().length) {
    let conta;
    try { conta = JSON.parse(chave.trim().replace(/^'([\s\S]*)'$/, '$1')); }
    catch { throw new ErroCredencial('FIREBASE_SERVICE_ACCOUNT_KEY não é um JSON válido: cole o conteúdo inteiro do arquivo .json, de { até }.'); }
    if (conta?.type !== 'service_account' || !conta.private_key || !conta.client_email) {
      throw new ErroCredencial('FIREBASE_SERVICE_ACCOUNT_KEY não é uma conta de serviço do Firebase (faltam type, private_key ou client_email).');
    }
    // Ao colar no painel da Vercel, as quebras da chave privada costumam virar "\n" literal.
    conta = { ...conta, private_key: String(conta.private_key).replace(/\\n/g, '\n') };
    try {
      initializeApp({
        credential: cert(conta),
        projectId: process.env.VITE_FIREBASE_PROJECT_ID || conta.project_id || 'paineldeaulas-e34da',
      });
    } catch (erro) {
      // A mensagem do Firebase descreve o problema (ex.: PEM inválido) sem repetir a chave.
      const motivo = String(erro?.message || erro?.code || 'formato inválido').replace(/-----BEGIN[\s\S]*/, '').slice(0, 160);
      throw new ErroCredencial(`A conta de serviço foi recusada pelo Firebase: ${motivo}`);
    }
  }
  return getFirestore();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });

  const configurada = process.env.SPE_ROBO_CHAVE;
  if (!configurada || configurada.length < 32) {
    return res.status(503).json({ error: 'Integração com o SPE não configurada no servidor.' });
  }
  const cabecalho = String(req.headers?.authorization || '');
  const recebida = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7).trim() : '';
  if (!chaveConfere(recebida, configurada)) return res.status(401).json({ error: 'Chave inválida.' });

  let lote;
  try {
    lote = validarLote(req.body);
  } catch (erro) {
    if (erro instanceof ErroLote) return res.status(400).json({ error: erro.message });
    throw erro;
  }

  const novas = montarAulas(lote.linhas);
  if (!novas.length) {
    return res.status(200).json({ ok: true, alterado: false, igual: false, vazio: true, inseridas: 0, removidas: 0, mantidas: 0, preservadas: 0,
      motivo: 'O SPE não trouxe aulas para o dia; a planilha continua valendo.' });
  }

  let db;
  try { db = firestore(); }
  catch (erro) {
    if (erro instanceof ErroCredencial) return res.status(503).json({ error: erro.message });
    throw erro;
  }
  if (!db) return res.status(503).json({ error: 'Credencial do Firestore não configurada no servidor.' });

  try {
    const base = db.collection('porto').doc('dados');
    const aulas = base.collection('aulas');
    // Uma consulta só: todas as aulas já têm `dataIso` (o painel migrou e marca meta/sync.aulasDataIso).
    const doDia = await aulas.where('dataIso', '==', lote.data).get();
    const plano = planejarSincronizacaoDia(doDia.docs.map(d => ({ ...d.data(), id: d.id })), novas);
    const resumo = { inseridas: plano.inserir.length, removidas: plano.excluirIds.length, mantidas: plano.mantidas, preservadas: plano.preservadas };
    // Tudo igual ao SPE: nenhuma escrita, e o que veio da planilha continua valendo.
    if (plano.igual) return res.status(200).json({ ok: true, alterado: false, igual: true, ...resumo });

    const agora = FieldValue.serverTimestamp();
    const lote1 = db.batch();
    plano.excluirIds.forEach(id => lote1.delete(aulas.doc(id)));
    plano.inserir.forEach(aula => lote1.set(aulas.doc(), { ...aula, criadaEm: agora }));
    lote1.set(base.collection('meta').doc('sync'), {
      spe: { data: lote.data, inseridas: plano.inserir.length, removidas: plano.excluirIds.length, em: agora },
    }, { merge: true });
    lote1.set(base.collection('logs').doc(), {
      actorUid: 'robo-spe', actorEmail: '', actorNome: 'Robô SPE',
      acao: 'SINCRONIZAR_SPE', entidadeTipo: 'spe', entidadeId: lote.data,
      detalhes: `SPE ${isoParaBR(lote.data)}: ${plano.inserir.length} aulas novas ou alteradas, ${plano.excluirIds.length} removidas, ${plano.mantidas} iguais mantidas, ${plano.preservadas} ajustes manuais preservados.`,
      antes: null, depois: null, timestamp: agora, dataHora: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
    });
    await lote1.commit();

    return res.status(200).json({ ok: true, alterado: true, igual: false, ...resumo });
  } catch (erro) {
    console.error('Erro ao gravar aulas do SPE:', erro);
    // O código do Firestore (ex.: PERMISSION_DENIED) ajuda a corrigir sem expor detalhes internos.
    return res.status(500).json({ error: `Falha ao gravar as aulas${erro?.code ? ` (${erro.code})` : ''}.` });
  }
}
