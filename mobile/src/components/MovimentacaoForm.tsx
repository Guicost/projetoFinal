
import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, Pressable,
  StyleSheet, ScrollView, Modal,
  Alert, ActivityIndicator
} from 'react-native';

import { listarProdutos, Produto } from '../services/produtoService';
import { registrarMovimentacao } from '../services/movimentacaoService';

interface Props {
  visivel: boolean;
  fechar: () => void;
  aoSalvar: () => void;
}

export default function MovimentacaoForm({
  visivel,
  fechar,
  aoSalvar
}: Props) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [produto, setProduto] = useState<Produto | null>(null);
  const [tipo, setTipo] = useState<'ENTRADA' | 'SAIDA'>('ENTRADA');
  const [quantidade, setQuantidade] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (visivel) {
      listarProdutos()
        .then(setProdutos)
        .catch(() => Alert.alert('Erro', 'Não foi possível carregar os produtos.'));
    }
  }, [visivel]);

  async function salvar() {
    const valor = Number(quantidade);

    if (!produto) {
      Alert.alert('Atenção', 'Selecione um produto.');
      return;
    }

    if (!Number.isInteger(valor) || valor <= 0) {
      Alert.alert('Atenção', 'Informe uma quantidade válida.');
      return;
    }

    if (tipo === 'SAIDA' && valor > produto.quantidade) {
      Alert.alert(
        'Estoque insuficiente',
        `Disponível: ${produto.quantidade} unidades.`
      );
      return;
    }

    try {
      setSalvando(true);

      await registrarMovimentacao({
        produtoId: produto.id,
        tipo,
        quantidade: valor
      });

      setQuantidade('');
      setProduto(null);
      fechar();
      aoSalvar();

      Alert.alert('Sucesso', 'Movimentação registrada.');
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.response?.data?.erro ||
        error.response?.data?.mensagem ||
        'Não foi possível registrar a movimentação.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={fechar}>
      <View style={styles.fundo}>
        <View style={styles.modal}>
          <View style={styles.cabecalho}>
            <Text style={styles.titulo}>Nova movimentação</Text>
            <Pressable onPress={fechar}>
              <Text style={styles.fechar}>Fechar</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Tipo</Text>

          <View style={styles.opcoes}>
            {(['ENTRADA', 'SAIDA'] as const).map(opcao => (
              <Pressable
                key={opcao}
                onPress={() => setTipo(opcao)}
                style={[
                  styles.opcao,
                  tipo === opcao && (
                    opcao === 'ENTRADA' ? styles.entrada : styles.saida
                  )
                ]}
              >
                <Text style={styles.opcaoTexto}>
                  {opcao === 'ENTRADA' ? 'Entrada' : 'Saída'}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Selecione o produto</Text>

          <ScrollView style={styles.lista} nestedScrollEnabled>
            {produtos.map(item => (
              <Pressable
                key={item.id}
                onPress={() => setProduto(item)}
                style={[
                  styles.produto,
                  produto?.id === item.id && styles.selecionado
                ]}
              >
                <View>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.disponivel}>
                    Estoque: {item.quantidade} unidades
                  </Text>
                </View>
                {produto?.id === item.id && (
                  <Text style={styles.marcado}>Selecionado</Text>
                )}
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>Quantidade</Text>

          <TextInput
            style={styles.input}
            value={quantidade}
            onChangeText={setQuantidade}
            keyboardType="number-pad"
            placeholder="Digite a quantidade"
          />

          <Pressable
            style={styles.botao}
            onPress={salvar}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Registrar movimentação</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)'
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 22,
    maxHeight: '90%'
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222222'
  },
  fechar: {
    color: '#EA580C',
    fontWeight: '600'
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginTop: 13,
    marginBottom: 9
  },
  opcoes: {
    flexDirection: 'row',
    gap: 10
  },
  opcao: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    padding: 13,
    alignItems: 'center',
    borderRadius: 9
  },
  entrada: {
    backgroundColor: '#DCFCE7'
  },
  saida: {
    backgroundColor: '#FEE2E2'
  },
  opcaoTexto: {
    fontWeight: '600',
    color: '#333333'
  },
  lista: {
    maxHeight: 145
  },
  produto: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 9,
    marginBottom: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  selecionado: {
    borderColor: '#EA580C',
    backgroundColor: '#FFF7ED'
  },
  nome: {
    fontWeight: '600',
    color: '#333333'
  },
  disponivel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4
  },
  marcado: {
    fontSize: 11,
    color: '#EA580C',
    fontWeight: '600'
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 9,
    padding: 13,
    fontSize: 15
  },
  botao: {
    backgroundColor: '#EA580C',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 18
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600'
  }
});
