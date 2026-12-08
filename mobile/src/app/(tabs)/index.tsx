
import { useCallback, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import { useRouter } from 'expo-router';
import api from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardData {
  totalProdutos: number;
  totalUnidades: number;
  produtosEstoqueBaixo: number;
  produtosEstoqueNormal: number;
}

export default function HomeScreen() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [saindo, setSaindo] = useState(false);

  const { sair } = useAuth();
  const router = useRouter();

  const carregarDashboard = useCallback(async () => {
    try {
      setErro('');
      const resposta = await api.get('/dashboard');
      setDashboard(resposta.data);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar os dados.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDashboard();
  }, [carregarDashboard]);

  async function confirmarSaida() {
    try {
      setSaindo(true);
      await sair();
      router.replace('/login');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível sair da conta.');
    } finally {
      setSaindo(false);
    }
  }

  function sairDaConta() {
    Alert.alert(
      'Sair da conta',
      'Tem certeza de que deseja desconectar?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: confirmarSaida,
        },
      ]
    );
  }

  const totalProdutos = dashboard?.totalProdutos ?? 0;

  const percentualNormal =
    totalProdutos > 0
      ? (dashboard!.produtosEstoqueNormal / totalProdutos) * 100
      : 0;

  const percentualBaixo =
    totalProdutos > 0
      ? (dashboard!.produtosEstoqueBaixo / totalProdutos) * 100
      : 0;

  if (carregando && !dashboard) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#EA580C" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={carregando}
          onRefresh={carregarDashboard}
          colors={['#EA580C']}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>EstoqueFácil</Text>
          <Text style={styles.subtitle}>Controle de estoque</Text>
        </View>

        <View style={styles.headerActions}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>EF</Text>
          </View>

          <Pressable
            style={styles.logoutButton}
            onPress={sairDaConta}
            disabled={saindo}
          >
            <Text style={styles.logoutText}>
              {saindo ? 'Saindo...' : 'Sair'}
            </Text>
          </Pressable>
        </View>
      </View>

      {erro ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{erro}</Text>
          <Text style={styles.retryText} onPress={carregarDashboard}>
            Tentar novamente
          </Text>
        </View>
      ) : null}

      {dashboard && (
        <>
          <Text style={styles.sectionTitle}>Visão geral</Text>

          <View style={styles.mainCard}>
            <Text style={styles.cardLabel}>Total de produtos</Text>
            <Text style={styles.mainValue}>
              {dashboard.totalProdutos}
            </Text>
            <Text style={styles.cardDescription}>
              Produtos cadastrados no sistema
            </Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Unidades em estoque</Text>
              <Text style={styles.statValue}>
                {dashboard.totalUnidades.toLocaleString('pt-BR')}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Estoque baixo</Text>
              <Text style={[styles.statValue, styles.warningValue]}>
                {dashboard.produtosEstoqueBaixo}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Situação do estoque</Text>

          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusTitle}>Distribuição dos produtos</Text>
              <Text style={styles.statusTotal}>
                {dashboard.totalProdutos} produtos
              </Text>
            </View>

            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressNormal,
                  { width: `${percentualNormal}%` },
                ]}
              />
              <View
                style={[
                  styles.progressBaixo,
                  { width: `${percentualBaixo}%` },
                ]}
              />
            </View>

            <View style={styles.statusRow}>
              <View style={styles.statusLabelContainer}>
                <View style={styles.normalDot} />
                <Text style={styles.statusLabel}>Estoque normal</Text>
              </View>
              <Text style={styles.statusValue}>
                {dashboard.produtosEstoqueNormal}
              </Text>
            </View>

            <View style={styles.statusRow}>
              <View style={styles.statusLabelContainer}>
                <View style={styles.lowDot} />
                <Text style={styles.statusLabel}>Estoque baixo</Text>
              </View>
              <Text style={styles.statusValue}>
                {dashboard.produtosEstoqueBaixo}
              </Text>
            </View>
          </View>
        </>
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
    padding: 22,
    paddingBottom: 35,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F7F8',
  },
  loadingText: {
    color: '#777777',
    marginTop: 12,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 42,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#252525',
  },
  subtitle: {
    fontSize: 13,
    color: '#888888',
    marginTop: 4,
  },
  logo: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#EA580C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  logoutButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: '#FFF0E8',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#FBD0B8',
  },
  logoutText: {
    color: '#C2410C',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#292929',
    marginBottom: 16,
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 23,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 14,
  },
  cardLabel: {
    fontSize: 13,
    color: '#777777',
  },
  mainValue: {
    fontSize: 40,
    fontWeight: '700',
    color: '#EA580C',
    marginTop: 10,
  },
  cardDescription: {
    fontSize: 12,
    color: '#999999',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    minHeight: 112,
  },
  statLabel: {
    fontSize: 13,
    color: '#777777',
  },
  statValue: {
    fontSize: 25,
    fontWeight: '700',
    color: '#292929',
    marginTop: 12,
  },
  warningValue: {
    color: '#D97706',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    padding: 18,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#292929',
  },
  statusTotal: {
    fontSize: 11,
    color: '#999999',
  },
  progressBar: {
    height: 9,
    backgroundColor: '#EEEEEE',
    borderRadius: 10,
    overflow: 'hidden',
    flexDirection: 'row',
    marginBottom: 20,
  },
  progressNormal: {
    height: '100%',
    backgroundColor: '#299764',
  },
  progressBaixo: {
    height: '100%',
    backgroundColor: '#E5A23B',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  statusLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  normalDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#299764',
  },
  lowDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#E5A23B',
  },
  statusLabel: {
    fontSize: 13,
    color: '#777777',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#292929',
  },
  errorContainer: {
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
  },
  retryText: {
    color: '#EA580C',
    fontWeight: '600',
    marginTop: 8,
  },
});
