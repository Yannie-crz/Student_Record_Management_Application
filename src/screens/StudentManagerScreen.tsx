import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import {
  addStudent,
  deleteStudent,
  getAllStudents,
  updateStudent,
} from '../database/studentDb';
import type { Student, StudentInput } from '../types/student';
import { StudentCard } from '../components/StudentCard';
import { StudentFormModal } from '../components/StudentFormModal';
import { AnimatedButton } from '../components/AnimatedButton';
import { useAppTheme, useResponsive } from '../theme/theme';
import { useMedia } from '../context/MediaContext';

type SortOption = 'newest' | 'name' | 'age';

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Recent',
  name: 'A–Z',
  age: 'Age',
};

export function StudentManagerScreen() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const { isMusicPlaying, toggleMusic, playTapSound } = useMedia();
  const {
    insets,
    isCompact,
    isWide,
    numColumns,
    horizontalPadding,
    contentMaxWidth,
  } = useResponsive();

  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const loadStudents = useCallback(async () => {
    try {
      const rows = await getAllStudents(db);
      setAllStudents(rows);
    } catch (err) {
      Alert.alert(
        'Database Error',
        err instanceof Error ? err.message : 'Failed to load students.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [db]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const uniqueCourses = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of allStudents) {
      const key = s.course.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, s.course.trim());
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [allStudents]);

  useEffect(() => {
    if (
      selectedCourse !== 'All' &&
      !uniqueCourses.some(
        (c) => c.toLowerCase() === selectedCourse.toLowerCase()
      )
    ) {
      setSelectedCourse('All');
    }
  }, [selectedCourse, uniqueCourses]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allStudents.filter((student) => {
      const matchesCourse =
        selectedCourse === 'All' ||
        student.course.trim().toLowerCase() === selectedCourse.toLowerCase();
      const matchesQuery =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.course.toLowerCase().includes(q) ||
        String(student.age).includes(q);
      return matchesCourse && matchesQuery;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'age') {
      return [...list].sort((a, b) => a.age - b.age);
    }
    return list;
  }, [allStudents, searchQuery, selectedCourse, sortBy]);

  const cycleSort = () => {
    setSortBy((prev) =>
      prev === 'newest' ? 'name' : prev === 'name' ? 'age' : 'newest'
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    void loadStudents();
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setModalVisible(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setModalVisible(true);
  };

  const handleSubmitForm = async (input: StudentInput) => {
    if (editingStudent) {
      await updateStudent(db, editingStudent.id, input);
    } else {
      await addStudent(db, input);
    }
    await loadStudents();
  };

  const performDelete = async (student: Student) => {
    try {
      await deleteStudent(db, student.id);
      await loadStudents();
    } catch (err) {
      Alert.alert(
        'Delete Failed',
        err instanceof Error ? err.message : 'Could not delete student record.'
      );
    }
  };

  const handleDeletePress = (student: Student) => {
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined' &&
        window.confirm(`Remove ${student.name} from student records?`);
      if (confirmed) {
        void performDelete(student);
      }
      return;
    }

    Alert.alert(
      'Delete Student',
      `Are you sure you want to delete ${student.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void performDelete(student);
          },
        },
      ]
    );
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCourse !== 'All';

  const listHeader = (
    <View style={styles.headerSection}>
      {/* Minimal Header */}
      <View style={styles.topBar}>
        <View style={styles.titleBlock}>
          <Text
            style={[
              styles.title,
              isCompact && styles.titleCompact,
              { color: colors.textPrimary },
            ]}
          >
            Students
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {allStudents.length}{' '}
            {allStudents.length === 1 ? 'record' : 'records'}
            {uniqueCourses.length > 0
              ? ` · ${uniqueCourses.length} ${
                  uniqueCourses.length === 1 ? 'course' : 'courses'
                }`
              : ''}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <AnimatedButton
            onPress={toggleMusic}
            style={[
              styles.musicButton,
              {
                backgroundColor: isMusicPlaying
                  ? colors.primarySoft
                  : colors.surface,
                borderColor: isMusicPlaying ? colors.primary : colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              isMusicPlaying ? 'Pause background music' : 'Play background music'
            }
          >
            <Text
              style={[
                styles.musicButtonText,
                {
                  color: isMusicPlaying
                    ? colors.primary
                    : colors.textSecondary,
                },
              ]}
            >
              {isMusicPlaying ? '⏸ Music' : '♪ Music'}
            </Text>
          </AnimatedButton>

          <AnimatedButton
            onPress={openAddModal}
            style={[
              styles.addButton,
              { backgroundColor: colors.primary },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Add student"
          >
            <Text style={[styles.addButtonText, { color: colors.primaryText }]}>
              + Add
            </Text>
          </AnimatedButton>
        </View>
      </View>

      {/* Search + Sort */}
      <View style={styles.controlsRow}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search students..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Text style={[styles.clearText, { color: colors.textMuted }]}>
                ✕
              </Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={() => {
            playTapSound();
            cycleSort();
          }}
          style={({ pressed }) => [
            styles.sortButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${SORT_LABELS[sortBy]}`}
        >
          <Text style={[styles.sortText, { color: colors.textSecondary }]}>
            {SORT_LABELS[sortBy]}
          </Text>
        </Pressable>
      </View>

      {/* Course Filter Pills (only when 2+ courses exist) */}
      {uniqueCourses.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {['All', ...uniqueCourses].map((courseName) => {
            const active = selectedCourse === courseName;
            return (
              <Pressable
                key={courseName}
                onPress={() => setSelectedCourse(courseName)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.primarySoft
                      : 'transparent',
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: active ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  {courseName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <View style={[styles.responsiveShell, { maxWidth: contentMaxWidth }]}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            key={`columns-${numColumns}`}
            data={filteredStudents}
            numColumns={numColumns}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={listHeader}
            columnWrapperStyle={isWide ? styles.gridRow : undefined}
            renderItem={({ item }) => (
              <StudentCard
                student={item}
                isGridItem={isWide}
                onEdit={openEditModal}
                onDelete={handleDeletePress}
              />
            )}
            contentContainerStyle={[
              styles.listContent,
              {
                paddingHorizontal: horizontalPadding,
                paddingBottom: insets.bottom + 28,
              },
              filteredStudents.length === 0 && styles.emptyGrow,
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text
                  style={[styles.emptyTitle, { color: colors.textPrimary }]}
                >
                  {hasActiveFilters
                    ? 'No matching records'
                    : 'No students yet'}
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  {hasActiveFilters
                    ? 'Try adjusting your search or course filter.'
                    : 'Tap + Add to register a student record.'}
                </Text>
                {hasActiveFilters ? (
                  <Pressable
                    onPress={() => {
                      setSearchQuery('');
                      setSelectedCourse('All');
                    }}
                    style={styles.resetButton}
                  >
                    <Text
                      style={[styles.resetText, { color: colors.primary }]}
                    >
                      Clear filters
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            }
          />
        )}
      </View>

      <StudentFormModal
        visible={modalVisible}
        editingStudent={editingStudent}
        existingCourses={uniqueCourses}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmitForm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  responsiveShell: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  headerSection: {
    paddingTop: 18,
    paddingBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  titleCompact: {
    fontSize: 23,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  musicButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
  musicButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minHeight: 40,
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
    paddingLeft: 8,
  },
  sortButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 13,
    minHeight: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sortText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipsRow: {
    gap: 6,
    paddingTop: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingTop: 0,
  },
  gridRow: {
    gap: 10,
  },
  emptyGrow: {
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 56,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  resetButton: {
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
