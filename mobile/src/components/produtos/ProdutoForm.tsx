
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  Produto,
  salvarProduto,
  obterImagemUrl,
} from '@/services/produtoService';

interface Props {
  produto?: Produto;
  aoSalvar: () => void;
  aoCancelar: () => void;
}

export default function ProdutoForm({
  produto,
  aoSalvar,
  aoCancelar,
}: Props) {
  const [nome, setNome] = useState(produto?.nome ?? '');
  const [descricao, setDescricao] = useState(produto?.descricao ?? '');
  const [estoqueMinimo, setEstoqueMinimo] = useState(
    String(produto?.estoqueMinimo ?? 0)
  );

  const [imagem, setImagem] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  const [salvando, setSalvando] = useState(false);

  const imagemAtual = obterImagemUrl(produto?.imagem ?? null);

  async function escolherImagem(origem: 'galeria' | 'camera') {
    try {
      let resultado;

      if (origem === 'galeria') {
        const permissao =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissao.granted) {
          Alert.alert(
            'Permissão necessária',
            'Permita o acesso à galeria para selecionar uma imagem.'
          );
          return;
        }

        resultado = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
      } else {
        const permissao =
          await ImagePicker.requestCameraPermissionsAsync();

        if (!permissao.granted) {
          Alert.alert(
            'Permissão necessária',
            'Permita o acesso à câmera para fotografar o produto.'
          );
          return;
        }

        resultado = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
      }

      if (resultado.canceled || !resultado.assets?.length) {
        return;
      }

      const foto = resultado.assets[0];

      const extensao = foto.uri.split('.').pop()?.toLowerCase() || 'jpg';

      setImagem({
        uri: foto.uri,
        name: `produto.${extensao}`,
        type: foto.mimeType || 'image/jpeg',
      });
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  }

  function abrirOpcoesImagem() {
    Alert.alert('Imagem do produto', 'Como deseja adicionar a imagem?', [
      {
        text: 'Escolher da galeria',
        onPress: () => escolherImagem('galeria'),
      },
      {
        text: 'Tirar foto',
        onPress: () => escolherImagem('camera'),
      },
      {
        text: 'Cancelar',
        style: 'cancel',
      },
    ]);
  }

  async function salvar() {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome do produto.');
      return;
    }

    const minimo = Number(estoqueMinimo);

    if (
      estoqueMinimo.trim() === '' ||
      !Number.isInteger(minimo) ||
      minimo < 0
    ) {
      Alert.alert('Valor inválido', 'Informe um estoque mínimo válido.');
      return;
    }

    try {
      setSalvando(true);

      await salvarProduto(
        {
          nome: nome.trim(),
          descricao: descricao.trim(),
          estoqueMinimo: minimo,
        },
        imagem,
        produto?.id
      );

      Alert.alert(
        'Sucesso',
        produto
          ? 'Produto atualizado com sucesso.'
          : 'Produto cadastrado com sucesso.'
      );

      aoSalvar();
    } catch (error: any) {
      console.error(error);

      Alert.alert(
        'Erro',
        error.response?.data?.erro ||
        error.response?.data?.mensagem ||
        'Não foi possível salvar o produto.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {produto ? 'Editar produto' : 'Novo produto'}
      </Text>

      <Pressable style={styles.imageArea} onPress={abrirOpcoesImagem}>
        {imagem ? (
          <Image source={{ uri: imagem.uri }} style={styles.image} />
        ) : imagemAtual ? (
          <Image source={{ uri: imagemAtual }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imageSymbol}>+</Text>
            <Text style={styles.imageText}>Adicionar imagem</Text>
          </View>
        )}
      </Pressable>

      <Pressable onPress={abrirOpcoesImagem}>
        <Text style={styles.changeImage}>
          {imagem || imagemAtual ? 'Alterar imagem' : 'Escolher imagem ou tirar foto'}
        </Text>
      </Pressable>

      <Text style={styles.label}>Nome do produto *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Teclado USB"
        placeholderTextColor="#AAAAAA"
        value={nome}
        onChangeText={setNome}
        maxLength={100}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={[styles.input, styles.description]}
        placeholder="Descrição do produto"
        placeholderTextColor="#AAAAAA"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      <Text style={styles.label}>Avisar quando o estoque chegar a:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: 5 unidades"
        placeholderTextColor="#AAAAAA"
        value={estoqueMinimo}
        onChangeText={setEstoqueMinimo}
        keyboardType="number-pad"
      />

      <Text style={styles.helper}>
        O sistema avisará quando a quantidade disponível atingir esse limite.
      </Text>

      <Pressable
        style={[styles.saveButton, salvando && styles.disabled]}
        onPress={salvar}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>
            {produto ? 'Salvar alterações' : 'Cadastrar produto'}
          </Text>
        )}
      </Pressable>

      <Pressable style={styles.cancelButton} onPress={aoCancelar}>
        <Text style={styles.cancelText}>Cancelar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 25,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#292929',
    marginBottom: 16,
  },
  imageArea: {
    alignSelf: 'center',
    width: 130,
    height: 130,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageSymbol: {
    fontSize: 30,
    color: '#EA580C',
  },
  imageText: {
    fontSize: 12,
    color: '#777777',
    marginTop: 5,
  },
  changeImage: {
    color: '#EA580C',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555555',
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: '#292929',
  },
  description: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  helper: {
    color: '#888888',
    fontSize: 11,
    marginTop: 7,
    lineHeight: 16,
  },
  saveButton: {
    backgroundColor: '#EA580C',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 12,
    marginTop: 5,
  },
  cancelText: {
    color: '#777777',
    fontSize: 13,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
});
