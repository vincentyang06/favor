import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { auth } from '../services/firebase';
import { postFavor } from '../services/favorService';
import { getUserProfile } from '../services/userService';
import { colors, spacing, borderRadius, shadows } from '../theme';

export default function CreateFavorScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [compensation, setCompensation] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!title || !description || !compensation) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await getUserProfile(auth.currentUser.uid);
      await postFavor({
        title,
        description,
        compensation: compensation.startsWith('$') ? compensation : `$${compensation}`,
        requesterId: auth.currentUser.uid,
        requesterName: user.name,
      });
      Alert.alert('🎉 Favor Posted!', 'Your favor is now live.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Need ride to airport Friday"
              placeholderTextColor={colors.gray4}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Leaving Evanston around 5 PM, heading to O'Hare"
              placeholderTextColor={colors.gray4}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Compensation</Text>
            <View style={styles.compensationContainer}>
              <Text style={styles.dollarSign}>$</Text>
              <TextInput
                style={styles.compensationInput}
                placeholder="0"
                placeholderTextColor={colors.gray4}
                value={compensation}
                onChangeText={setCompensation}
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.inputHint}>
              You choose the amount. The helper chooses whether to accept.
            </Text>
          </View>
        </View>

        <View style={styles.paymentNote}>
          <Text style={styles.paymentNoteText}>
            💰 Payment is handled outside the app via Venmo, Zelle, Cash App, or cash.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handlePost}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Posting...' : 'Post Favor'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  form: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  inputWrapper: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray2,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    fontSize: 16,
    color: colors.black,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  compensationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    paddingLeft: spacing.md,
  },
  dollarSign: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginRight: spacing.xs,
  },
  compensationInput: {
    flex: 1,
    padding: spacing.md,
    fontSize: 20,
    fontWeight: '700',
    color: colors.black,
  },
  inputHint: {
    fontSize: 12,
    color: colors.gray3,
    marginTop: spacing.xs,
  },
  paymentNote: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  paymentNoteText: {
    fontSize: 13,
    color: colors.gray1,
    lineHeight: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.xxl,
    ...shadows.card,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});