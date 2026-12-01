import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { auth } from '../services/firebase';
import {
  subscribeToMyFavors,
  subscribeToAcceptedFavors,
} from '../services/favorService';
import { colors, spacing, borderRadius, shadows } from '../theme';

export default function MyFavorsScreen({ navigation }) {
  const [requested, setRequested] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser.uid;
    let requestedLoaded = false;
    let acceptedLoaded = false;

    const unsubRequested = subscribeToMyFavors(uid, (data) => {
      setRequested(data);
      requestedLoaded = true;
      if (acceptedLoaded) setLoading(false);
    });

    const unsubAccepted = subscribeToAcceptedFavors(uid, (data) => {
      setAccepted(data);
      acceptedLoaded = true;
      if (requestedLoaded) setLoading(false);
    });

    return () => {
      unsubRequested();
      unsubAccepted();
    };
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return colors.warning;
      case 'Accepted': return colors.info;
      case 'Completed': return colors.success;
      default: return colors.gray3;
    }
  };

  const getStatusBackground = (status) => {
    switch (status) {
      case 'Open': return '#FFF8E7';
      case 'Accepted': return '#E3F2FD';
      case 'Completed': return '#F0FFF4';
      default: return colors.gray5;
    }
  };

  const renderFavor = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.card}
      onPress={() => navigation.navigate('FavorDetail', { favor: item })}
      activeOpacity={0.7}
    >
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.compensation}>{item.compensation}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: getStatusBackground(item.status) }]}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: spacing.xl }}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Favors</Text>
      </View>

      <Text style={styles.sectionTitle}>Requested</Text>
      {requested.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>You haven't posted any favors yet.</Text>
        </View>
      ) : (
        requested.map(renderFavor)
      )}

      <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Accepted</Text>
      {accepted.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🤝</Text>
          <Text style={styles.emptyText}>You haven't accepted any favors yet.</Text>
        </View>
      ) : (
        accepted.map(renderFavor)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.black,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.black,
    flex: 1,
    marginRight: spacing.sm,
  },
  compensation: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray3,
    textAlign: 'center',
  },
});