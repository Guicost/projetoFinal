
import api from './api';

export interface Produto {
  id: number;
  nome: string;
  descricao: string | null;
  imagem: string | null;
  quantidade: number;
  estoqueMinimo: number;
}

export async function listarProdutos(): Promise<Produto[]> {
  const resposta = await api.get('/produtos');
  return resposta.data;
}

export async function salvarProduto(
  dados: {
    nome: string;
    descricao: string;
    estoqueMinimo: number;
  },
  imagem?: {
    uri: string;
    name: string;
    type: string;
  } | null,
  id?: number
) {
  const formulario = new FormData();

  formulario.append('nome', dados.nome);
  formulario.append('descricao', dados.descricao);
  formulario.append('estoqueMinimo', String(dados.estoqueMinimo));

  if (imagem) {
    formulario.append('imagem', {
      uri: imagem.uri,
      name: imagem.name,
      type: imagem.type,
    } as any);
  }

  if (id) {
    const resposta = await api.put(`/produtos/${id}`, formulario);
    return resposta.data;
  }

  const resposta = await api.post('/produtos', formulario);
  return resposta.data;
}

export async function excluirProduto(id: number) {
  const resposta = await api.delete(`/produtos/${id}`);
  return resposta.data;
}

export function obterImagemUrl(imagem: string | null) {
  if (!imagem) return null;

  if (imagem.startsWith('http')) {
    return imagem;
  }

  const baseURL = api.defaults.baseURL?.replace(/\/$/, '');

  return `${baseURL}${imagem}`;
}
