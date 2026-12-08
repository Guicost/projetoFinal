
import api from './api';
import { salvarToken, removerToken } from './authStorage';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface RespostaAutenticacao {
  mensagem: string;
  token: string;
  usuario: Usuario;
}

export async function cadastrar(
  nome: string,
  email: string,
  senha: string
) {
  const response = await api.post<RespostaAutenticacao>(
    '/auth/cadastro',
    { nome, email, senha }
  );

  await salvarToken(response.data.token);

  return response.data.usuario;
}

export async function login(email: string, senha: string) {
  const response = await api.post<RespostaAutenticacao>(
    '/auth/login',
    { email, senha }
  );

  await salvarToken(response.data.token);

  return response.data.usuario;
}

export async function obterPerfil() {
  const response = await api.get<Usuario>('/auth/me');

  return response.data;
}

export async function logout() {
  await removerToken();
}
