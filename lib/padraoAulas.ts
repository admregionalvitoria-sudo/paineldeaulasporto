// Regras de formatação de aula do painel, reunidas para o servidor (api/spe-aulas.js).
// O servidor da Vercel não executa TypeScript importado de .js: `npm run gerar:padrao` gera
// lib/padraoAulas.gerado.mjs a partir daqui, e um teste garante que o gerado está em dia.
export { formatarNomeSala } from '../utils/roomFormatter';
export { formatarUnidadeCurricular } from '../utils/curricularUnits';
export { calcularTurnoPorHorario } from '../utils/turnos';
export { identidadeLinha } from '../utils/importacaoAulas';
