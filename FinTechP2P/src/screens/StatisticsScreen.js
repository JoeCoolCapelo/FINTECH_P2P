import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { selectStatistics, selectLoans } from '../redux/loanSlice';
import { PieChart, BarChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

export default function StatisticsScreen({ navigation }) {
  const { theme, isDark } = useTheme();
  const statistics = useSelector(selectStatistics);
  const loans = useSelector(selectLoans);

  const { totalLoaned, totalPaid } = statistics;
  const outstanding = totalLoaned - totalPaid;

  // Pie Chart Data
  const pieData = [
    {
      name: 'Remboursé',
      population: totalPaid,
      color: '#4CAF50',
      legendFontColor: theme.textSecondary,
      legendFontSize: 12,
    },
    {
      name: 'Restant dû',
      population: outstanding > 0 ? outstanding : 0,
      color: '#F44336',
      legendFontColor: theme.textSecondary,
      legendFontSize: 12,
    },
  ];

  if (totalPaid === 0 && outstanding === 0) {
    // If empty, add a dummy segment so it doesn't crash
    pieData.push({
      name: 'Aucun prêt',
      population: 1,
      color: theme.border,
      legendFontColor: theme.textSecondary,
      legendFontSize: 12,
    });
  }

  // Bar Chart Data (Loans per month)
  const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"];
  const currentMonthIndex = new Date().getMonth();
  const labels = [];
  const data = [];
  
  for (let i = 5; i >= 0; i--) {
    let mIndex = currentMonthIndex - i;
    if (mIndex < 0) mIndex += 12;
    labels.push(monthNames[mIndex]);
    
    // Calculate total loaned in that month
    const monthLoans = loans.filter(l => {
      // Use createdAt if available, otherwise just mock it for older months
      if (!l.createdAt) return false;
      const loanDate = new Date(l.createdAt);
      return loanDate.getMonth() === mIndex;
    });
    const sum = monthLoans.reduce((acc, curr) => acc + curr.principal, 0);
    data.push(sum > 0 ? sum / 1000 : 0); // K GNF
  }

  // If there is strictly no data in the last 6 months, add a small dummy visual or just keep zeros
  const maxData = Math.max(...data);

  const chartConfig = {
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    color: (opacity = 1) => `rgba(26, 115, 232, ${opacity})`,
    labelColor: (opacity = 1) => theme.textSecondary,
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    fillShadowGradient: '#1a73e8',
    fillShadowGradientOpacity: 1,
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Statistiques</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Pie Chart Card */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Répartition des Prêts</Text>
          <PieChart
            data={pieData}
            width={width - 40}
            height={200}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"10"}
            absolute
          />
        </View>

        {/* Bar Chart Card */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Évolution mensuelle (en K GNF)</Text>
          <BarChart
            style={styles.barChart}
            data={{
              labels,
              datasets: [{ data: maxData === 0 ? [10, 20, 10, 30, 10, 0] : data }] // Mock if fully empty just to show design
            }}
            width={width - 80}
            height={240}
            yAxisLabel=""
            yAxisSuffix={maxData === 0 ? " (Mock)" : ""}
            chartConfig={chartConfig}
            verticalLabelRotation={0}
            fromZero
            showValuesOnTopOfBars
            withInnerLines={false}
          />
          {maxData === 0 && (
            <Text style={[styles.emptyHint, { color: theme.textMuted }]}>
              Données de démonstration (aucun prêt récent)
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backBtn: { padding: 4 },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_800ExtraBold',
  },
  scroll: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  barChart: {
    marginTop: 10,
    borderRadius: 16,
    marginLeft: -10, // Adjust default padding from chart kit
  },
  emptyHint: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 10,
  },
});
