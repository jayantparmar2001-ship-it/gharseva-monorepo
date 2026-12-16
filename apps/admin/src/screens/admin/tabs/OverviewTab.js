import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL } from '@gharseva/shared';

export default function OverviewTab() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/dashboard`);
      if (!res.ok) throw new Error(`Dashboard request failed (${res.status})`);
      const response = await res.json();
      if (response.success && response.data) {
        setDashboardData(response.data);
      }
    } catch (e) {
      console.error('Error loading overview data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
        <Text style={styles.loadingText}>Loading Dashboard stats...</Text>
      </View>
    );
  }

  const formatMoney = (val) => {
    return '₹' + (val || 0).toLocaleString('en-IN');
  };

  const metricCards = [
    { label: 'Total Users', value: (dashboardData?.stats?.totalUsers ?? 0).toString(), icon: '👤' },
    { label: 'Total Pros', value: (dashboardData?.stats?.totalPros ?? 0).toString(), icon: '💼' },
    { label: 'Active Jobs', value: (dashboardData?.stats?.activeJobs ?? 0).toString(), icon: '📋' },
    { label: 'Total Revenue', value: formatMoney(dashboardData?.stats?.totalRevenue ?? 0), icon: '💰' },
    { label: 'Pending Requests', value: (dashboardData?.stats?.pendingRequests ?? 0).toString(), icon: '⚠️' },
  ];

  const growthData = dashboardData?.charts?.userProviderGrowth?.data || [];
  const maxGrowthUsers = growthData.length > 0
    ? Math.max(...growthData.map((d) => Math.max(d.users || 0, d.pros || 0))) || 10
    : 10;

  const revenueData = dashboardData?.charts?.revenueThisWeek?.data || [];
  const maxRevenue = revenueData.length > 0
    ? Math.max(...revenueData.map((d) => d.revenue || 0)) || 100
    : 100;

  const displayActivities = dashboardData?.recentActivity || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return '#10b981';
      case 'Cancelled': return '#f43f5e';
      case 'Active': return '#6366f1';
      case 'Pending': return '#f59e0b';
      default: return '#4f46e5';
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Metrics Grid */}
      <View style={styles.grid}>
        {metricCards.map((card, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardLabel}>{card.label}</Text>
                <Text style={styles.cardValue}>{card.value}</Text>
              </View>
              <View style={styles.iconBox}>
                <Text style={styles.icon}>{card.icon}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Analytics Charts Section */}
      <View style={styles.chartsGrid}>
        {/* User & Provider Growth Chart */}
        <View style={[styles.chartCard, { flex: 3 }]}>
          <View style={styles.chartHeaderContainer}>
            <View>
              <Text style={styles.chartTitle}>User & Provider Growth</Text>
              <Text style={styles.chartSubTitle}>Monthly cumulative sign-ups</Text>
            </View>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#4f46e5' }]} />
                <Text style={styles.legendText}>Users</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={styles.legendText}>Pros</Text>
              </View>
            </View>
          </View>

          {/* Graphical Growth lines/bars */}
          <View style={styles.growthGraphContainer}>
            <View style={styles.graphBarsContainer}>
              {growthData.map((d, idx) => {
                const userHeight = (d.users / maxGrowthUsers) * 110;
                const proHeight = (d.pros / maxGrowthUsers) * 110;
                return (
                  <View key={idx} style={styles.growthCol}>
                    <View style={styles.growthBarWrapper}>
                      <View style={[styles.growthBarUsers, { height: userHeight }]} />
                      <View style={[styles.growthBarPros, { height: proHeight }]} />
                    </View>
                    <Text style={styles.chartAxisLabel}>{d.month}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Weekly Revenue Chart */}
        <View style={[styles.chartCard, { flex: 2 }]}>
          <View style={styles.chartHeaderContainer}>
            <View>
              <Text style={styles.chartTitle}>Revenue This Week</Text>
              <Text style={styles.chartSubTitle}>Completed jobs & earnings</Text>
            </View>
            <Text style={{ fontSize: 16 }}>💰</Text>
          </View>

          {/* Bar Chart representing Mon - Sun */}
          <View style={styles.revenueGraphContainer}>
            <View style={styles.graphBarsContainer}>
              {revenueData.map((d, idx) => {
                const barHeight = (d.revenue / maxRevenue) * 110;
                return (
                  <View key={idx} style={styles.revenueCol}>
                    <View style={styles.barBackground}>
                      <View style={[styles.revenueBar, { height: barHeight }]} />
                    </View>
                    <Text style={styles.chartAxisLabel}>{d.day}</Text>
                    <Text style={styles.barValue}>₹{(d.revenue/1000).toFixed(1)}k</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* Recent Activity Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View />
        </View>

        {/* Table representation */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Event</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Involved</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.2 }]}>Time</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Status</Text>
          </View>

          {displayActivities.length === 0 ? (
            <Text style={{ textAlign: 'center', paddingVertical: 20, color: ADMIN_COLORS.textMuted }}>No recent events recorded</Text>
          ) : (
            displayActivities.map((act) => {
              const statusColor = getStatusColor(act.status);
              return (
                <View key={act.id} style={styles.tableRow}>
                  <Text style={[styles.tableCellText, { flex: 2, fontWeight: '600' }]} numberOfLines={1}>
                    {act.event}
                  </Text>
                  <Text style={[styles.tableCellSub, { flex: 1.5 }]} numberOfLines={1}>
                    {act.involvedName}
                  </Text>
                  <Text style={[styles.tableCellMuted, { flex: 1.2 }]}>
                    {act.time}
                  </Text>
                  <View style={[styles.badgeCol, { flex: 1 }]}>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                      <Text style={[styles.statusText, { color: statusColor }]}>{act.status}</Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  container: {
    paddingVertical: SPACING.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  card: {
    width: '18%',
    minWidth: 160,
    flexGrow: 1,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
    marginTop: 4,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  icon: {
    fontSize: 18,
  },
  deltaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
  },
  deltaSub: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginLeft: 4,
  },
  chartsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  chartCard: {
    minWidth: 280,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 20,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  chartHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  chartSubTitle: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  legendContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '500',
  },
  growthGraphContainer: {
    height: 160,
    justifyContent: 'flex-end',
    paddingTop: 10,
  },
  revenueGraphContainer: {
    height: 160,
    justifyContent: 'flex-end',
    paddingTop: 10,
  },
  graphBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  revenueCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  growthCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barBackground: {
    height: 120,
    width: 14,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  revenueBar: {
    width: '100%',
    backgroundColor: ADMIN_COLORS.primary,
    borderRadius: 4,
  },
  growthBarWrapper: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  growthBarUsers: {
    width: 7,
    backgroundColor: ADMIN_COLORS.primary,
    borderRadius: 2,
  },
  growthBarPros: {
    width: 7,
    backgroundColor: '#f59e0b',
    borderRadius: 2,
  },
  chartAxisLabel: {
    fontSize: 9,
    color: ADMIN_COLORS.textMuted,
    fontWeight: '600',
  },
  barValue: {
    fontSize: 8,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '600',
  },
  section: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  table: {
    width: '100%',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '50',
  },
  tableCellText: {
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  tableCellSub: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
  },
  tableCellMuted: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
  },
  badgeCol: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    fontSize: 14,
    color: ADMIN_COLORS.textSecondary,
    marginTop: SPACING.md,
  },
});
