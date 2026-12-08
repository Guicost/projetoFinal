
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Produto,
  obterImagemUrl,
} from '@/services/produtoService';

interface Props {
  produto: Produto;
  aoEditar: () => void;
  aoExcluir: () => void;
}

export default function ProdutoCard({
  produto,
  aoEditar,
  aoExcluir,
}: Props) {
  const estoqueBaixo = produto.quantidade <= produto.estoqueMinimo;
  const imagemUrl = obterImagemUrl(produto.imagem);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {imagemUrl ? (
          <Image source={{ uri: imagemUrl }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>Sem imagem</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.name}>{produto.nome}</Text>

          {produto.descricao ? (
            <Text style={styles.description} numberOfLines={2}>
              {produto.descricao}
            </Text>
          ) : null}

          <View style={[
            styles.badge,
            estoqueBaixo ? styles.lowBadge : styles.normalBadge,
          ]}>
            <Text style={[
              styles.status,
              estoqueBaixo ? styles.lowText : styles.normalText,
            ]}>
              {estoqueBaixo ? 'Estoque baixo' : 'Normal'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={styles.label}>Quantidade</Text>
          <Text style={styles.value}>{produto.quantidade} unidades</Text>
        </View>

        <View style={styles.minimum}>
          <Text style={styles.label}>Estoque mínimo</Text>
          <Text style={styles.value}>{produto.estoqueMinimo} unidades</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.editButton} onPress={aoEditar}>
          <Text style={styles.editText}>Editar</Text>
        </Pressable>

        <Pressable style={styles.deleteButton} onPress={aoExcluir}>
          <Text style={styles.deleteText}>Excluir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  image: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
  },
  imagePlaceholder: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999999',
    fontSize: 10,
  },
  info: {
    flex: 1,
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#292929',
  },
  description: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    marginTop: 7,
  },
  lowBadge: {
    backgroundColor: '#FFF3E0',
  },
  normalBadge: {
    backgroundColor: '#E8F5EC',
  },
  status: {
    fontSize: 10,
    fontWeight: '600',
  },
  lowText: {
    color: '#B7791F',
  },
  normalText: {
    color: '#27804A',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 15,
    paddingTop: 13,
  },
  minimum: {
    alignItems: 'flex-end',
  },
  label: {
    fontSize: 11,
    color: '#999999',
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
    color: '#292929',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginTop: 13,
    paddingTop: 12,
  },
  editButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFF1E8',
  },
  editText: {
    color: '#EA580C',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FCECEC',
  },
  deleteText: {
    color: '#C0392B',
    fontSize: 12,
    fontWeight: '600',
  },
});
