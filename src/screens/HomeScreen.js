import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { auth } from '../services/firebase';
import { subscribeToOpenFavors, acceptFavor } from '../services/favorService';
import { colors, spacing, borderRadius, shadows } from '../theme';

const getTimeAgo = (createdAt) => {
  if (!createdAt?.toDate) return 'Just now';
  const now = new Date();
  const created = new Date(createdAt.toDate());
  const diffMs = now - created;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

export default function HomeScreen({ navigation }) {
  const [favors, setFavors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToOpenFavors((data) => {
      setFavors(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleAccept = async (favor) => {
    if (favor.requesterId === auth.currentUser.uid) {
      Alert.alert('Error', 'You cannot accept your own favor');
      return;
    }
    Alert.alert(
      'Accept Favor',
      `Accept "${favor.title}" for ${favor.compensation}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            try {
              await acceptFavor(favor.id, auth.currentUser.uid);
              Alert.alert(
                '🎉 Favor Accepted!',
                'Please settle payment via Venmo, Zelle, Cash App, or cash.'
              );
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const renderFavor = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('FavorDetail', { favor: item })}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.compensationBadge}>
          <Text style={styles.compensationText}>{item.compensation}</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.posterRow}>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarSmallText}>
              {item.requesterName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={styles.requesterName}>{item.requesterName}</Text>
        </View>
        <Text style={styles.timeText}>{getTimeAgo(item.createdAt)}</Text>
      </View>
      {item.requesterId !== auth.currentUser.uid && (
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAccept(item)}
        >
          <Text style={styles.acceptButtonText}>Accept Favor</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favor</Text>
        <Text style={styles.headerSubtitle}>What do you need help with?</Text>
      </View>

      <TouchableOpacity
        style={styles.postButton}
        onPress={() => navigation.navigate('CreateFavor')}
        activeOpacity={0.8}
      >
        <Text style={styles.postButtonText}>+ Post a Favor</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Open Favors</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: spacing.xxl }}
        />
      ) : (
        <FlatList
          data={favors}
          keyExtractor={(item) => item.id}
          renderItem={renderFavor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🤝</Text>
              <Text style={styles.emptyTitle}>No open favors yet</Text>
              <Text style={styles.emptySubtitle}>Be the first to post one!</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: 60,
  },
  header: {
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.black,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.gray3,
    marginTop: 2,
  },
  postButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.card,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  postButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.black,
    flex: 1,
    marginRight: spacing.sm,
  },
  compensationBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  compensationText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  posterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarSmall: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  avatarSmallText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  requesterName: {
    fontSize: 13,
    color: colors.gray2,
    fontWeight: '500',
  },
  timeText: {
    fontSize: 12,
    color: colors.gray3,
  },
  acceptButton: {
    backgroundColor: colors.black,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: spacing.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray3,
  },
});