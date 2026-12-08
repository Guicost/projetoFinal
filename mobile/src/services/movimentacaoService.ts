
import api from './api';

export interface Movimentacao {
  id: number;
  produtoId: number;
  tipo: 'ENTRADA' | 'SAIDA';
  quantidade: number;
  data: string;
  produto?: {
    nome: string;
  };
}

export async function listarMovimentacoes(): Promise<Movimentacao[]> {
  const { data } = await api.get('/movimentacoes');
  return data;
}

export async function registrarMovimentacao(dados: {
  produtoId: number;
  tipo: 'ENTRADA' | 'SAIDA';
  quantidade: number;
}) {
  const { data } = await api.post('/movimentacoes', dados);
  return data;
}
