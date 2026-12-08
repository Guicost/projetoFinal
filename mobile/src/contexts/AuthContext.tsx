
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import {
  Usuario,
  login as realizarLogin,
  cadastrar as realizarCadastro,
  obterPerfil,
  logout as realizarLogout,
} from '@/services/authService';

interface AuthContextData {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextData>(
  {} as AuthContextData
);

export function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function verificarSessao() {
      try {
        const perfil = await obterPerfil();
        setUsuario(perfil);
      } catch (error: any) {
        setUsuario(null);

        if (error.response?.status === 401) {
          await realizarLogout();
        }
      } finally {
        setCarregando(false);
      }
    }

    verificarSessao();
  }, []);

  async function entrar(email: string, senha: string) {
    const usuarioAutenticado = await realizarLogin(email, senha);
    setUsuario(usuarioAutenticado);
  }

  async function cadastrar(nome: string, email: string, senha: string) {
    const novoUsuario = await realizarCadastro(nome, email, senha);
    setUsuario(novoUsuario);
  }

  async function sair() {
    await realizarLogout();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
        entrar,
        cadastrar,
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
