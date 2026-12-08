
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function CadastroScreen() {
  const router = useRouter();
  const { cadastrar } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function fazerCadastro() {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
      setErro('Preencha todos os campos.');
      return;
    }

    if (senha.length < 8) {
      setErro('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    try {
      setErro('');
      setCarregando(true);

      await cadastrar(nome.trim(), email.trim(), senha);
    } catch (error: any) {
      setErro(
        error.response?.data?.mensagem ||
        error.response?.data?.erro ||
        'Não foi possível criar sua conta.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <Text style={styles.logoTexto}>EF</Text>
        </View>

        <Text style={styles.titulo}>Criar conta</Text>

        <Text style={styles.subtitulo}>
          Cadastre-se para acessar o EstoqueFácil
        </Text>

        <View style={styles.formulario}>
          <Text style={styles.label}>Nome completo</Text>

          <TextInput
            style={styles.input}
            placeholder="Digite seu nome"
            placeholderTextColor="#999999"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
          />

          <Text style={styles.label}>E-mail</Text>

          <TextInput
            style={styles.input}
            placeholder="Digite seu e-mail"
            placeholderTextColor="#999999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Senha</Text>

          <TextInput
            style={styles.input}
            placeholder="Mínimo de 8 caracteres"
            placeholderTextColor="#999999"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />

          <Text style={styles.label}>Confirmar senha</Text>

          <TextInput
            style={styles.input}
            placeholder="Digite a senha novamente"
            placeholderTextColor="#999999"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            secureTextEntry
          />

          {erro ? (
            <Text style={styles.erro}>{erro}</Text>
          ) : null}

          <Pressable
            style={[
              styles.botao,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={fazerCadastro}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Criar minha conta</Text>
            )}
          </Pressable>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>
              Já possui uma conta?
            </Text>

            <Pressable onPress={() => router.replace('/login')}>
              <Text style={styles.link}>Entrar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F8',
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },
  logo: {
    width: 65,
    height: 65,
    borderRadius: 16,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },
  logoTexto: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  titulo: {
    fontSize: 27,
    fontWeight: '700',
    color: '#222222',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginTop: 7,
    marginBottom: 30,
  },
  formulario: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    height: 47,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 9,
    paddingHorizontal: 13,
    fontSize: 14,
    color: '#222222',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  botao: {
    height: 49,
    backgroundColor: '#EA580C',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  erro: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 12,
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: 23,
  },
  rodapeTexto: {
    fontSize: 13,
    color: '#777777',
  },
  link: {
    fontSize: 13,
    color: '#EA580C',
    fontWeight: '700',
  },
});
