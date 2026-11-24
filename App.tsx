import React, { Suspense, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DATABASE_NAME, initializeDatabase } from './src/database/studentDb';
import { StudentManagerScreen } from './src/screens/StudentManagerScreen';
import { CampusHubScreen } from './src/screens/CampusHubScreen';
import { MediaProvider, useMedia } from './src/context/MediaContext';
import { useAppTheme, useResponsive } from './src/theme/theme';

type TabKey = 'students' | 'hub';

function DatabaseFallback() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.fallback, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.fallbackText, { color: colors.textSecondary }]}>
        Initializing SQLite database...
      </Text>
    </View>
  );
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<TabKey>('students');
  const { colors } = useAppTheme();
  const { insets } = useResponsive();
  const { playTapSound } = useMedia();

  const switchTab = (tab: TabKey) => {
    if (tab !== activeTab) {
      playTapSound();
      setActiveTab(tab);
    }
  };

  return (
    <View style={[styles.shell, { backgroundColor: colors.background }]}>
      <View style={styles.screenArea}>
        {activeTab === 'students' ? (
          <StudentManagerScreen />
        ) : (
          <CampusHubScreen onOpenStudents={() => switchTab('students')} />
        )}
      </View>

      {/* Minimal Adaptive Bottom Tab Bar */}
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        <Pressable
          onPress={() => switchTab('students')}
          style={({ pressed }) => [
            styles.tabItem,
            activeTab === 'students' && {
              backgroundColor: colors.primarySoft,
            },
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'students' }}
        >
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === 'students'
                    ? colors.primary
                    : colors.textSecondary,
              },
            ]}
          >
            Students
          </Text>
        </Pressable>

        <Pressable
          onPress={() => switchTab('hub')}
          style={({ pressed }) => [
            styles.tabItem,
            activeTab === 'hub' && {
              backgroundColor: colors.primarySoft,
            },
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'hub' }}
        >
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === 'hub'
                    ? colors.primary
                    : colors.textSecondary,
              },
            ]}
          >
            Campus Hub
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const { isDark } = useAppTheme();

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <MediaProvider>
        <Suspense fallback={<DatabaseFallback />}>
          <SQLiteProvider
            databaseName={DATABASE_NAME}
            onInit={initializeDatabase}
            useSuspense
          >
            <AppShell />
          </SQLiteProvider>
        </Suspense>
      </MediaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  tabItem: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  fallbackText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
