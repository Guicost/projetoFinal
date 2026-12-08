
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ProdutoCard from '@/components/produtos/ProdutoCard';
import ProdutoForm from '@/components/produtos/ProdutoForm';

import {
  listarProdutos,
  excluirProduto,
  Produto,
} from '@/services/produtoService';

export default function ProdutosScreen() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [pesquisa, setPesquisa] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState<Produto | undefined>();
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarProdutos = useCallback(async () => {
    try {
      setErro('');
      const dados = await listarProdutos();
      setProdutos(dados);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar os produtos.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  function abrirCadastro() {
    setProdutoEditando(undefined);
    setMostrarFormulario(true);
  }

  function abrirEdicao(produto: Produto) {
    setProdutoEditando(produto);
    setMostrarFormulario(true);
  }

  async function finalizarCadastro() {
    setMostrarFormulario(false);
    setProdutoEditando(undefined);
    await carregarProdutos();
  }

  function confirmarExclusao(produto: Produto) {
    Alert.alert(
      'Excluir produto',
      `Deseja realmente excluir "${produto.nome}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirProduto(produto.id);
              await carregarProdutos();

              Alert.alert('Sucesso', 'Produto excluído com sucesso.');
            } catch (error: any) {
              console.error(error);

              Alert.alert(
                'Não foi possível excluir',
                error.response?.data?.erro ||
                'Ocorreu um erro ao excluir o produto.'
              );
            }
          },
        },
      ]
    );
  }

  const produtosFiltrados = produtos.filter((produto) =>
    produto.nome.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={carregando}
          onRefresh={carregarProdutos}
          colors={['#EA580C']}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Produtos</Text>
        <Text style={styles.subtitle}>
          Gerencie os produtos do seu estoque
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Pesquisar produto..."
        placeholderTextColor="#999999"
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      <Pressable
        style={styles.addButton}
        onPress={mostrarFormulario
          ? () => {
              setMostrarFormulario(false);
              setProdutoEditando(undefined);
            }
          : abrirCadastro}
      >
        <Text style={styles.addButtonText}>
          {mostrarFormulario ? 'Cancelar' : '+ Cadastrar produto'}
        </Text>
      </Pressable>

      {mostrarFormulario && (
        <ProdutoForm
          key={produtoEditando?.id ?? 'novo'}
          produto={produtoEditando}
          aoSalvar={finalizarCadastro}
          aoCancelar={() => {
            setMostrarFormulario(false);
            setProdutoEditando(undefined);
          }}
        />
      )}

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Lista de produtos</Text>
        <Text style={styles.count}>
          {produtosFiltrados.length} produtos
        </Text>
      </View>

      {carregando && produtos.length === 0 ? (
        <ActivityIndicator
          size="large"
          color="#EA580C"
          style={styles.loader}
        />
      ) : erro ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{erro}</Text>

          <Pressable onPress={carregarProdutos}>
            <Text style={styles.retry}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : produtosFiltrados.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>
            {pesquisa
              ? 'Nenhum resultado encontrado'
              : 'Nenhum produto cadastrado'}
          </Text>

          <Text style={styles.emptyText}>
            {pesquisa
              ? 'Tente pesquisar por outro nome.'
              : 'Cadastre seu primeiro produto para começar.'}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {produtosFiltrados.map((produto) => (
            <ProdutoCard
              key={produto.id}
              produto={produto}
              aoEditar={() => abrirEdicao(produto)}
              aoExcluir={() => confirmarExclusao(produto)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F8',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: '#252525',
  },
  subtitle: {
    fontSize: 13,
    color: '#888888',
    marginTop: 5,
  },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: '#292929',
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#EA580C',
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: 'center',
    marginBottom: 25,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#292929',
  },
  count: {
    fontSize: 12,
    color: '#888888',
  },
  list: {
    gap: 12,
  },
  loader: {
    marginTop: 35,
  },
  empty: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    marginTop: 7,
  },
  retry: {
    color: '#EA580C',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },
});
