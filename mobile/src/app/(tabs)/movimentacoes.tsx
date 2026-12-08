
import { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  listarMovimentacoes,
  Movimentacao,
} from '../../services/movimentacaoService';

import MovimentacaoItem from '../../components/MovimentacaoItem';
import MovimentacaoForm from '../../components/MovimentacaoForm';

export default function Movimentacoes() {
  const [lista, setLista] = useState<Movimentacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modal, setModal] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setLista(await listarMovimentacoes());
    } catch (error) {
      console.error(error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar o histórico.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const entradas = lista
    .filter(item => item.tipo === 'ENTRADA')
    .reduce((soma, item) => soma + item.quantidade, 0);

  const saidas = lista
    .filter(item => item.tipo === 'SAIDA')
    .reduce((soma, item) => soma + item.quantidade, 0);

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>Movimentações</Text>

        <Text style={styles.subtitulo}>
          Entradas e saídas do estoque
        </Text>

        <View style={styles.resumo}>
          <View style={styles.card}>
            <Text style={styles.label}>Entradas</Text>

            <Text style={[styles.valor, { color: '#15803D' }]}>
              +{entradas}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Saídas</Text>

            <Text style={[styles.valor, { color: '#DC2626' }]}>
              -{saidas}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.botao}
          onPress={() => setModal(true)}
        >
          <Text style={styles.botaoTexto}>
            + Nova movimentação
          </Text>
        </Pressable>

        <View style={styles.historicoCabecalho}>
          <Text style={styles.secaoTitulo}>Histórico</Text>

          <Text style={styles.contador}>
            {lista.length} registros
          </Text>
        </View>

        {lista.length === 0 ? (
          <View style={styles.vazio}>
            <Text style={styles.vazioTitulo}>
              Nenhuma movimentação
            </Text>

            <Text style={styles.subtitulo}>
              Registre uma entrada ou saída para começar.
            </Text>
          </View>
        ) : (
          lista.map(item => (
            <MovimentacaoItem
              key={item.id}
              movimentacao={item}
            />
          ))
        )}
      </ScrollView>

      <MovimentacaoForm
        visivel={modal}
        fechar={() => setModal(false)}
        aoSalvar={carregar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },

  conteudo: {
    padding: 20,
    paddingBottom: 35,
  },

  carregando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  titulo: {
    fontSize: 25,
    fontWeight: '700',
    color: '#222222',
  },

  subtitulo: {
    color: '#888888',
    fontSize: 14,
    marginTop: 5,
  },

  resumo: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
    marginBottom: 20,
  },

  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },

  label: {
    fontSize: 13,
    color: '#777777',
  },

  valor: {
    fontSize: 25,
    fontWeight: '700',
    marginTop: 8,
  },

  botao: {
    backgroundColor: '#EA580C',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 25,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },

  historicoCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  secaoTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222222',
  },

  contador: {
    color: '#888888',
    fontSize: 12,
  },

  vazio: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },

  vazioTitulo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
});
