
import { View, Text, StyleSheet } from 'react-native';
import { Movimentacao } from '../services/movimentacaoService';

export default function MovimentacaoItem({
  movimentacao
}: {
  movimentacao: Movimentacao;
}) {
  const entrada = movimentacao.tipo === 'ENTRADA';

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.nome}>
          {movimentacao.produto?.nome || `Produto #${movimentacao.produtoId}`}
        </Text>

        <Text style={styles.data}>
          {new Date(movimentacao.data).toLocaleDateString('pt-BR')}
        </Text>
      </View>

      <View style={styles.detalhe}>
        <Text style={[styles.tipo, { color: entrada ? '#15803D' : '#DC2626' }]}>
          {entrada ? 'Entrada' : 'Saída'}
        </Text>

        <Text style={[styles.quantidade, {
          color: entrada ? '#15803D' : '#DC2626'
        }]}>
          {entrada ? '+' : '-'}{movimentacao.quantidade}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE'
  },
  info: {
    flex: 1,
    gap: 5
  },
  nome: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222222'
  },
  data: {
    fontSize: 12,
    color: '#888888'
  },
  detalhe: {
    alignItems: 'flex-end',
    gap: 5
  },
  tipo: {
    fontSize: 12,
    fontWeight: '600'
  },
  quantidade: {
    fontSize: 17,
    fontWeight: '700'
  }
});
