import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { auth } from '../services/firebase';
import { acceptFavor, markFavorComplete, getFavorById, deleteFavor , cancelFavor } from '../services/favorService';
import { incrementCompletedFavorCount } from '../services/userService';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius, shadows } from '../theme';

export default function FavorDetailScreen({ route, navigation }) {
  const [favor, setFavor] = useState(route.params.favor);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const refresh = async () => {
        const updated = await getFavorById(favor.id);
        if (updated) setFavor(updated);
      };
      refresh();
    }, [])
  );

  const handleAccept = async () => {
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
            setLoading(true);
            try {
              await acceptFavor(favor.id, auth.currentUser.uid);
              const updated = await getFavorById(favor.id);
              if (updated) setFavor(updated);
              Alert.alert(
                '🎉 Favor Accepted!',
                'Please settle payment via Venmo, Zelle, Cash App, or cash.'
              );
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleMarkComplete = async () => {
    Alert.alert(
      'Mark Complete',
      'Are you sure you want to mark this favor as complete?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setLoading(true);
            try {
              await markFavorComplete(favor.id);
              await incrementCompletedFavorCount(auth.currentUser.uid);
              const updated = await getFavorById(favor.id);
              if (updated) setFavor(updated);
              Alert.alert(
                '✅ Favor Completed!',
                'Great job! Your completed favor count has been updated.'
              );
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const isRequester = favor.requesterId === auth.currentUser.uid;
  const isHelper = favor.helperId === auth.currentUser.uid;

  const getStatusColor = () => {
    switch (favor.status) {
      case 'Open': return colors.warning;
      case 'Accepted': return colors.info;
      case 'Completed': return colors.success;
      default: return colors.gray3;
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Favor',
      'Are you sure you want to delete this favor?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteFavor(favor.id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const handleCancel = async () => {
    Alert.alert(
      'Cancel Favor',
      'Are you sure you want to cancel this favor? It will go back to open.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelFavor(favor.id);
              const updated = await getFavorById(favor.id);
              if (updated) setFavor(updated);
              Alert.alert('Favor Cancelled', 'Your favor is open again.');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.title}>{favor.title}</Text>
          <View style={styles.compensationBadge}>
            <Text style={styles.compensationText}>{favor.compensation}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          <Text style={styles.statusText}>{favor.status}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>{favor.description}</Text>
      </View>

        <View style={styles.card}>
        <Text style={styles.sectionLabel}>Posted by</Text>
        <View style={styles.posterRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {favor.requesterName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={styles.posterName}>{favor.requesterName}</Text>
        </View>
        {favor.status !== 'Open' && favor.helperName && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: spacing.md }]}>
              Helped by
            </Text>
            <View style={styles.posterRow}>
              <View style={[styles.avatar, { backgroundColor: colors.info }]}>
                <Text style={styles.avatarText}>
                  {favor.helperName?.[0]?.toUpperCase() || '?'}
                </Text>
              </View>
              <Text style={styles.posterName}>{favor.helperName}</Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.paymentCard}>
        <Text style={styles.paymentText}>
          💰 Payment is handled outside the app via Venmo, Zelle, Cash App, or cash.
        </Text>
      </View>

      {(favor.status === 'Accepted' || favor.status === 'Completed') &&
        (isRequester || isHelper) && (
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => navigation.navigate('Chat', { favor })}
          >
            <Text style={styles.chatButtonText}>💬 Chat</Text>
          </TouchableOpacity>
        )}

      {loading && (
        <ActivityIndicator
          color={colors.primary}
          style={{ marginBottom: spacing.md }}
        />
      )}

      {favor.status === 'Open' && !isRequester && (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleAccept}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>Accept Favor</Text>
        </TouchableOpacity>
      )}

      {favor.status === 'Accepted' && isHelper && (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleMarkComplete}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>Mark Complete</Text>
        </TouchableOpacity>
      )}

    {favor.status === 'Accepted' && isRequester && (
        <View style={styles.waitingCard}>
          <Text style={styles.waitingText}>
            ⏳ Waiting for helper to mark complete...
          </Text>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
          >
            <Text style={styles.cancelButtonText}>Cancel Favor</Text>
          </TouchableOpacity>
        </View>
      )}

      {favor.status === 'Completed' && (
        <View style={styles.completedCard}>
          <Text style={styles.completedText}>
            ✅ This favor has been completed!
          </Text>
        </View>
      )}

    {favor.status === 'Open' && isRequester && (
        <>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('EditFavor', { favor })}
          >
            <Text style={styles.editButtonText}>Edit Favor</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>Delete Favor</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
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
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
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
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: 14,
    color: colors.gray2,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: 16,
    color: colors.gray1,
    lineHeight: 24,
  },
  posterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  posterName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  paymentCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  paymentText: {
    fontSize: 13,
    color: colors.gray1,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.card,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  waitingCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.card,
  },
  waitingText: {
    fontSize: 14,
    color: colors.gray2,
  },
  completedCard: {
    backgroundColor: '#F0FFF4',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  completedText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '600',
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  chatButton: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.card,
  },
  chatButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  editButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.black,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  editButtonText: {
    color: colors.black,
    fontSize: 16,
    fontWeight: '600',
  },
});