import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Student, StudentInput } from '../types/student';
import { useAppTheme, useResponsive } from '../theme/theme';

interface StudentFormModalProps {
  visible: boolean;
  editingStudent: Student | null;
  existingCourses: string[];
  onClose: () => void;
  onSubmit: (input: StudentInput) => Promise<void>;
}

export function StudentFormModal({
  visible,
  editingStudent,
  existingCourses,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const { colors } = useAppTheme();
  const { isWide, isCompact, insets } = useResponsive();

  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [age, setAge] = useState('');
  const [focusedField, setFocusedField] = useState<'name' | 'course' | 'age' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = editingStudent !== null;

  useEffect(() => {
    if (visible) {
      if (editingStudent) {
        setName(editingStudent.name);
        setCourse(editingStudent.course);
        setAge(String(editingStudent.age));
      } else {
        setName('');
        setCourse('');
        setAge('');
      }
      setError(null);
      setFocusedField(null);
      setSubmitting(false);
    }
  }, [visible, editingStudent]);

  const handleSave = async () => {
    const trimmedName = name.trim();
    const trimmedCourse = course.trim();
    const parsedAge = Number(age.trim());

    if (!trimmedName) {
      setError('Please enter the student name.');
      return;
    }

    if (!trimmedCourse) {
      setError('Please enter the student course.');
      return;
    }

    if (
      !age.trim() ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 1 ||
      parsedAge > 120
    ) {
      setError('Please enter a valid age (1–120).');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        course: trimmedCourse,
        age: parsedAge,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save student record.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType={isWide ? 'fade' : 'slide'}
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={[
          styles.backdrop,
          isWide && styles.backdropCentered,
          { backgroundColor: colors.backdrop },
        ]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.keyboardContainer, isWide && styles.dialogWrapper]}
        >
          <Pressable
            style={[
              styles.sheet,
              isWide ? styles.dialogSheet : styles.bottomSheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                paddingHorizontal: isCompact ? 18 : 22,
                paddingBottom: isWide
                  ? 22
                  : Math.max(insets.bottom + 16, 22),
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            {!isWide ? (
              <View
                style={[styles.handle, { backgroundColor: colors.border }]}
              />
            ) : null}

            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {isEditing ? 'Edit Student' : 'Add Student'}
              </Text>
              <Pressable
                onPress={onClose}
                hitSlop={8}
                style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
              >
                <Text style={[styles.closeText, { color: colors.textMuted }]}>
                  ✕
                </Text>
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Name
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      borderColor:
                        focusedField === 'name'
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  placeholder="Full name"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Course
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      borderColor:
                        focusedField === 'course'
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  placeholder="e.g. BS Computer Science"
                  placeholderTextColor={colors.textMuted}
                  value={course}
                  onChangeText={setCourse}
                  onFocus={() => setFocusedField('course')}
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="words"
                  returnKeyType="next"
                />

                {existingCourses.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.suggestionsRow}
                    keyboardShouldPersistTaps="handled"
                  >
                    {existingCourses.slice(0, 6).map((c) => {
                      const active =
                        course.trim().toLowerCase() === c.toLowerCase();
                      return (
                        <Pressable
                          key={c}
                          onPress={() => setCourse(c)}
                          style={[
                            styles.suggestionChip,
                            {
                              backgroundColor: active
                                ? colors.primarySoft
                                : colors.surfaceMuted,
                              borderColor: active
                                ? colors.primary
                                : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.suggestionText,
                              {
                                color: active
                                  ? colors.primary
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {c}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Age
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      borderColor:
                        focusedField === 'age'
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  placeholder="e.g. 20"
                  placeholderTextColor={colors.textMuted}
                  value={age}
                  onChangeText={(text) => setAge(text.replace(/[^0-9]/g, ''))}
                  onFocus={() => setFocusedField('age')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="number-pad"
                  maxLength={3}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                />
              </View>

              {error ? (
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              ) : null}

              <View style={styles.actions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.cancelButton,
                    {
                      backgroundColor: colors.surfaceMuted,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={onClose}
                  disabled={submitting}
                >
                  <Text
                    style={[
                      styles.cancelButtonText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.submitButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: submitting ? 0.6 : pressed ? 0.85 : 1,
                    },
                  ]}
                  onPress={handleSave}
                  disabled={submitting}
                >
                  <Text
                    style={[
                      styles.submitButtonText,
                      { color: colors.primaryText },
                    ]}
                  >
                    {submitting
                      ? 'Saving...'
                      : isEditing
                        ? 'Update'
                        : 'Save'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropCentered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  keyboardContainer: {
    width: '100%',
  },
  dialogWrapper: {
    maxWidth: 460,
    alignSelf: 'center',
  },
  sheet: {
    borderWidth: 1,
    paddingTop: 12,
    maxHeight: '88%',
  },
  bottomSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomWidth: 0,
  },
  dialogSheet: {
    borderRadius: 16,
    paddingTop: 20,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
  },
  suggestionsRow: {
    gap: 6,
    paddingTop: 8,
  },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  cancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1.4,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
