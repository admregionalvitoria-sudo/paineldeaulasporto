import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { enviarParaPlanilha } from '../lib/agendamentoSheets.mjs';
import { lerAgendamentoRest } from '../lib/agendamentoFirestore.mjs';
import { verificarUsuario } from '../lib/autenticacaoApi.mjs';
import { sanearDadosAgendamento } from '../lib/validacaoAgendamento.mjs';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const id = req.body?.agendamentoId;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(id)) return res.status(400).json({ error: 'agendamentoId inválido (use 6 a 64 letras, números, _ ou -)' });
  const temDados = Object.prototype.hasOwnProperty.call(req.body || {}, 'dados');
  let referencia;
  try {
    let agendamento;
    if (temDados) {
      agendamento = sanearDadosAgendamento(req.body.dados);
    } else try {
      if (!getApps().length) {
        const chave = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
        const conta = chave ? JSON.parse(chave) : undefined;
        if (conta?.private_key) conta.private_key = conta.private_key.replace(/\\n/g, '\n');
        initializeApp({
          ...(chave ? { credential: cert(conta) } : {}),
          projectId: process.env.VITE_FIREBASE_PROJECT_ID || conta?.project_id || 'paineldeaulas-e34da',
        });
      }
      referencia = getFirestore().doc(`porto/dados/agendamentos/${id}`);
      const documento = await referencia.get();
      agendamento = documento.exists ? documento.data() : null;
    } catch {
      referencia = undefined;
      agendamento = await lerAgendamentoRest(id);
    }
    if (!agendamento) return res.status(404).json({ error: 'Agendamento não encontrado' });
    if (['aprovado', 'rejeitado'].includes(agendamento.status)) {
      await verificarUsuario(req, ['super_admin', 'admin', 'coordenador']);
    }
    await enviarParaPlanilha(id, agendamento);
    if (referencia) await referencia.update({ planilhaSyncErro: null, planilhaSyncEm: FieldValue.serverTimestamp() });
    return res.status(200).json({ success: true });
  } catch (erro) {
    if ([400, 401, 403, 503].includes(erro.status)) return res.status(erro.status).json({ error: erro.message });
    const mensagem = typeof erro.message === 'string' && erro.message.startsWith('Planilha') ? erro.message : 'Falha ao sincronizar com Google Sheets';
    if (referencia) await referencia.update({ planilhaSyncErro: mensagem, planilhaSyncEm: FieldValue.serverTimestamp() }).catch(() => {});
    return res.status(500).json({ error: mensagem });
  }
}
