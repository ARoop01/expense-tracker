import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { VictoryBar, VictoryChart, VictoryAxis, VictoryTheme } from 'victory-native';
import { MonthlySpend } from '../types';

interface SimpleChartProps {
  data: MonthlySpend[];
  month: number;
  year: number;
}

export const SimpleChart: React.FC<SimpleChartProps> = ({ data, month, year }) => {
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 32;

  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No spending data for this month</Text>
      </View>
    );
  }

  // Format data for Victory with proper date labels
  const chartData = data.map((item) => ({
    x: item.day,
    y: item.amount,
    label: `${item.day}/${month + 1}`, // Format as "day/month"
  }));

  // Calculate Y-axis domain with better intervals
  const maxAmount = Math.max(...data.map((d) => d.amount));
  const yAxisMax = Math.ceil(maxAmount / 500) * 500; // Round up to nearest 500
  const tickCount = Math.min(6, Math.ceil(yAxisMax / 500) + 1);
  const tickValues = Array.from({ length: tickCount }, (_, i) => (i * yAxisMax) / (tickCount - 1));

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {monthNames[month]} {year} - Daily Spending
      </Text>
      <VictoryChart
        width={chartWidth}
        height={220}
        theme={VictoryTheme.material}
        domainPadding={{ x: 20 }}
        domain={{ y: [0, yAxisMax] }}
      >
        <VictoryAxis
          tickValues={chartData.map((d) => d.x)}
          tickFormat={(t) => {
            const dataPoint = chartData.find((d) => d.x === t);
            return dataPoint ? `${t}/${month + 1}` : t;
          }}
          style={{
            axis: { stroke: '#E5E7EB' },
            tickLabels: { 
              fontSize: 10, 
              fill: '#6B7280',
              angle: -45,
              textAnchor: 'end',
              padding: 5,
            },
          }}
        />
        <VictoryAxis
          dependentAxis
          tickValues={tickValues}
          tickFormat={(t) => `₹${t}`}
          style={{
            axis: { stroke: '#E5E7EB' },
            tickLabels: { fontSize: 10, fill: '#6B7280' },
            grid: { stroke: '#F3F4F6', strokeDasharray: '3,3' },
          }}
        />
        <VictoryBar
          data={chartData}
          style={{
            data: { fill: '#3B82F6' },
          }}
          cornerRadius={{ top: 4 }}
          barWidth={15}
        />
      </VictoryChart>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
