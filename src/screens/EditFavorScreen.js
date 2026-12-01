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
import { editFavor } from '../services/favorService';
import { colors, spacing, borderRadius, shadows } from '../theme';

export default function EditFavorScreen({ route, navigation }) {
  const { favor } = route.params;
  const [title, setTitle] = useState(favor.title);
  const [description, setDescription] = useState(favor.description);
  const [compensation, setCompensation] = useState(
    favor.compensation.replace('$', '')
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title || !description || !compensation) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await editFavor(favor.id, title, description, compensation);
      Alert.alert('Saved!', 'Your favor has been updated.', [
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
              placeholder="e.g. Leaving Evanston around 5 PM"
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
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Saving...' : 'Save Changes'}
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