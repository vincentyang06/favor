import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { auth } from '../services/firebase';
import { subscribeToMyFavors, subscribeToAcceptedFavors } from '../services/favorService';
import { colors, spacing, borderRadius, shadows } from '../theme';

const getTimeAgo = (timestamp) => {
  if (!timestamp?.toDate) return '';
  const now = new Date();
  const created = new Date(timestamp.toDate());
  const diffMs = now - created;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

export default function ChatsListScreen({ navigation }) {
  const [myFavors, setMyFavors] = useState([]);
  const [acceptedFavors, setAcceptedFavors] = useState([]);
  const uid = auth.currentUser.uid;

  useEffect(() => {
    const unsubMy = subscribeToMyFavors(uid, setMyFavors);
    const unsubAccepted = subscribeToAcceptedFavors(uid, setAcceptedFavors);
    return () => {
      unsubMy();
      unsubAccepted();
    };
  }, [uid]);

  const activeChats = [
    ...myFavors.filter((f) => f.status === 'Accepted'),
    ...acceptedFavors.filter((f) => f.status === 'Accepted'),
  ]
    .filter((f, i, arr) => arr.findIndex((x) => x.id === f.id) === i)
    .sort((a, b) => {
      const aTime = a.lastMessageAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.lastMessageAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });

  const renderChat = ({ item }) => {
    const otherName =
      item.requesterId === uid ? item.helperName : item.requesterName;
    const timeLabel = getTimeAgo(item.lastMessageAt ?? item.createdAt);
    const preview = item.lastMessage ?? item.title;

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate('Chat', { favor: item })}
        activeOpacity={0.7}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {otherName?.[0]?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.rowContent}>
          <View style={styles.rowTop}>
            <Text style={styles.name} numberOfLines={1}>{otherName}</Text>
            <Text style={styles.time}>{timeLabel}</Text>
          </View>
          <Text style={styles.preview} numberOfLines={1}>{preview}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={activeChats}
        keyExtractor={(item) => item.id}
        renderItem={renderChat}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={activeChats.length === 0 && styles.emptyList}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={styles.emptyTitle}>No active chats</Text>
            <Text style={styles.emptySubtitle}>
              Chats appear here when a favor is accepted.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.black,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
  },
  rowContent: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.black,
    flex: 1,
    marginRight: spacing.sm,
  },
  time: {
    fontSize: 12,
    color: colors.gray3,
  },
  preview: {
    fontSize: 14,
    color: colors.gray2,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 52 + spacing.md * 2,
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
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
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
