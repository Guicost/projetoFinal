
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

export default function LoginScreen() {
  const router = useRouter();
  const { entrar } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function fazerLogin() {
    if (!email.trim() || !senha) {
      setErro('Preencha o e-mail e a senha.');
      return;
    }

    try {
      setErro('');
      setCarregando(true);

      await entrar(email.trim(), senha);
    } catch (error: any) {
      setErro(
        error.response?.data?.mensagem ||
        error.response?.data?.erro ||
        'Não foi possível entrar. Verifique seus dados.'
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

        <Text style={styles.titulo}>EstoqueFácil</Text>
        <Text style={styles.subtitulo}>
          Entre na sua conta para continuar
        </Text>

        <View style={styles.formulario}>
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
            placeholder="Digite sua senha"
            placeholderTextColor="#999999"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            autoCapitalize="none"
          />

          {erro ? (
            <Text style={styles.erro}>{erro}</Text>
          ) : null}

          <Pressable
            style={[
              styles.botao,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={fazerLogin}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Entrar</Text>
            )}
          </Pressable>

          <View style={styles.rodape}>
            <Text style={styles.rodapeTexto}>
              Ainda não tem uma conta?
            </Text>

            <Pressable onPress={() => router.push('/cadastro')}>
              <Text style={styles.link}>Criar conta</Text>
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
    marginBottom: 35,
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
    height: 49,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 9,
    paddingHorizontal: 13,
    fontSize: 14,
    color: '#222222',
    marginBottom: 19,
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
