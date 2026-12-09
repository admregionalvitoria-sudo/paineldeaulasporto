import type { Aula } from '../types';
import { normalizarNomeAmbiente } from './ambientes';
import { dataISO } from './datas';
import { horarioUso } from './limpeza';

export function chaveAula(aula: Pick<Aula, 'sala' | 'data' | 'turno' | 'inicio' | 'fim'>): string {
  return `${normalizarNomeAmbiente(aula.sala)}|${dataISO(aula.data)}|${horarioUso(aula.inicio, aula.turno, aula.fim).turno}`;
}

type Linha = Omit<Aula, 'id'>;

export function identidadeLinha(a: Linha): string {
  return JSON.stringify([chaveAula(a), a.turma, a.inicio, a.fim, a.instrutor, a.unidade_curricular]
    .map(valor => (valor || '').trim().toUpperCase()));
}

/** Planeja a substituição sem modificar entradas nem tocar no histórico/ajustes. */
export function planejarImportacaoAulas(atuais: Aula[], csv: Omit<Aula, 'id'>[], hoje: string) {
  const dia = dataISO(hoje);
  const ajustes = atuais.filter(a => dataISO(a.data) >= dia && a.modificadoManualmente === true);
  const ocupadas = new Set(ajustes.map(chaveAula));
  const vistas = new Set(ajustes.map(a => a.chaveOriginalCsv || identidadeLinha(a)));
  const inserir: Linha[] = [];
  for (const aula of csv) {
    const identidade = identidadeLinha(aula);
    if (dataISO(aula.data) < dia || vistas.has(identidade)) continue;
    vistas.add(identidade);
    const chave = chaveAula(aula);
    inserir.push({ ...aula, origem: 'csv', modificadoManualmente: false,
      chaveOriginalCsv: identidade, conflitoImportacao: ocupadas.has(chave) });
    ocupadas.add(chave);
  }
  return {
    excluirIds: atuais.filter(a => dataISO(a.data) >= dia && a.modificadoManualmente !== true).map(a => a.id),
    inserir,
    preservadas: ajustes.length,
    historicas: atuais.filter(a => dataISO(a.data) < dia).length,
  };
}
