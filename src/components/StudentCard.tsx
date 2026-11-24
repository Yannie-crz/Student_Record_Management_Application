import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Student } from '../types/student';
import { useAppTheme } from '../theme/theme';
import { AnimatedButton } from './AnimatedButton';
import { FadeInView } from './FadeInView';

interface StudentCardProps {
  student: Student;
  isGridItem?: boolean;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function StudentCard({
  student,
  isGridItem = false,
  onEdit,
  onDelete,
}: StudentCardProps) {
  const { colors } = useAppTheme();

  return (
    <FadeInView
      duration={260}
      slideOffset={8}
      style={isGridItem ? styles.gridCard : undefined}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.mainRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {getInitials(student.name)}
            </Text>
          </View>

          <View style={styles.info}>
            <Text
              style={[styles.name, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {student.name}
            </Text>
            <Text
              style={[styles.meta, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {student.course} · Age {student.age}
            </Text>
          </View>

          <View style={styles.actions}>
            <AnimatedButton
              onPress={() => onEdit(student)}
              hitSlop={6}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.surfaceMuted },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${student.name}`}
            >
              <Text style={[styles.editText, { color: colors.textPrimary }]}>
                Edit
              </Text>
            </AnimatedButton>

            <AnimatedButton
              onPress={() => onDelete(student)}
              hitSlop={6}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.dangerSoft },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${student.name}`}
            >
              <Text style={[styles.deleteText, { color: colors.danger }]}>
                Delete
              </Text>
            </AnimatedButton>
          </View>
        </View>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  gridCard: {
    flex: 1,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  meta: {
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    minHeight: 34,
    justifyContent: 'center',
  },
  editText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
