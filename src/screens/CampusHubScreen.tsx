import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAppTheme, useResponsive } from '../theme/theme';
import { useMedia } from '../context/MediaContext';
import { FadeInView } from '../components/FadeInView';
import { AnimatedButton } from '../components/AnimatedButton';

const campusBanner = require('../../assets/campus-banner.jpg');
const appIcon = require('../../assets/icon.png');

// Short 15-second sample MP4 video for embedded video playback
const CAMPUS_VIDEO_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

interface CampusHubScreenProps {
  onOpenStudents: () => void;
}

export function CampusHubScreen({ onOpenStudents }: CampusHubScreenProps) {
  const { colors } = useAppTheme();
  const {
    insets,
    isCompact,
    isWide,
    horizontalPadding,
    contentMaxWidth,
  } = useResponsive();
  const { isMusicPlaying, toggleMusic, playTapSound } = useMedia();

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  const bannerScale = useRef(new Animated.Value(1)).current;

  const videoPlayer = useVideoPlayer(CAMPUS_VIDEO_URL, (player) => {
    player.loop = true;
    player.muted = false;
  });

  useEffect(() => {
    const subscription = videoPlayer.addListener(
      'playingChange',
      ({ isPlaying }) => {
        setIsVideoPlaying(isPlaying);
      }
    );
    return () => {
      subscription.remove();
    };
  }, [videoPlayer]);

  const handleBannerTap = () => {
    playTapSound();
    Animated.sequence([
      Animated.spring(bannerScale, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 40,
        bounciness: 4,
      }),
      Animated.spring(bannerScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 22,
        bounciness: 12,
      }),
    ]).start();
  };

  const handleToggleVideo = () => {
    if (isVideoPlaying) {
      videoPlayer.pause();
    } else {
      videoPlayer.play();
    }
  };

  const handleReplayVideo = () => {
    videoPlayer.currentTime = 0;
    videoPlayer.play();
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    videoPlayer.muted = nextMuted;
    setIsMuted(nextMuted);
  };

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
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: 28,
            maxWidth: contentMaxWidth,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Minimal Screen Header */}
        <FadeInView delay={0}>
          <View style={styles.headerRow}>
            <View>
              <Text
                style={[
                  styles.title,
                  isCompact && styles.titleCompact,
                  { color: colors.textPrimary },
                ]}
              >
                Campus Hub
              </Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Media, Audio & Interactive Controls
              </Text>
            </View>

            <AnimatedButton
              onPress={onOpenStudents}
              style={[
                styles.iconPillButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Image source={appIcon} style={styles.smallIcon} />
              <Text
                style={[styles.iconPillText, { color: colors.textPrimary }]}
              >
                Directory
              </Text>
            </AnimatedButton>
          </View>
        </FadeInView>

        {/* 1. Animated Image Banner */}
        <FadeInView delay={60}>
          <Animated.View style={{ transform: [{ scale: bannerScale }] }}>
            <Pressable
              onPress={handleBannerTap}
              accessibilityRole="button"
              accessibilityLabel="Campus banner, tap for bounce animation"
            >
              <ImageBackground
                source={campusBanner}
                style={[
                  styles.banner,
                  {
                    height: isWide ? 220 : isCompact ? 155 : 180,
                    borderColor: colors.border,
                  },
                ]}
                imageStyle={styles.bannerImage}
                resizeMode="cover"
              >
                <View style={styles.bannerOverlay}>
                  <Text style={styles.bannerKicker}>STUDENT PORTAL</Text>
                  <Text style={styles.bannerTitle}>
                    Academic Media & Orientation
                  </Text>
                  <Text style={styles.bannerHint}>
                    Tap banner to bounce
                  </Text>
                </View>
              </ImageBackground>
            </Pressable>
          </Animated.View>
        </FadeInView>

        {/* 2. Audio Controls & Image-Based Buttons */}
        <FadeInView delay={120}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            AUDIO & SOUND EFFECTS
          </Text>

          <View style={[styles.audioGrid, isWide && styles.audioGridWide]}>
            {/* Background Music Toggle */}
            <View
              style={[
                styles.card,
                isWide && styles.gridCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text
                    style={[styles.cardTitle, { color: colors.textPrimary }]}
                  >
                    Background Music
                  </Text>
                  <Text
                    style={[
                      styles.cardSubtext,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Ambient study loop ·{' '}
                    {isMusicPlaying ? 'Playing' : 'Paused'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isMusicPlaying
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                />
              </View>

              <AnimatedButton
                onPress={toggleMusic}
                style={[
                  styles.primaryAction,
                  {
                    backgroundColor: isMusicPlaying
                      ? colors.primarySoft
                      : colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.primaryActionText,
                    {
                      color: isMusicPlaying
                        ? colors.primary
                        : colors.primaryText,
                    },
                  ]}
                >
                  {isMusicPlaying ? '⏸  Pause Music' : '▶  Play Music'}
                </Text>
              </AnimatedButton>
            </View>

            {/* Image-Based Tap Sound Button */}
            <View
              style={[
                styles.card,
                isWide && styles.gridCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.flexOne}>
                  <Text
                    style={[styles.cardTitle, { color: colors.textPrimary }]}
                  >
                    Tap Sound Effect
                  </Text>
                  <Text
                    style={[
                      styles.cardSubtext,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Plays on button taps · Triggered {tapCount}{' '}
                    {tapCount === 1 ? 'time' : 'times'}
                  </Text>
                </View>
              </View>

              <AnimatedButton
                onPress={() => setTapCount((c) => c + 1)}
                scaleTo={0.93}
                style={[
                  styles.imageButton,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Image source={campusBanner} style={styles.imageButtonThumb} />
                <Text
                  style={[
                    styles.imageButtonText,
                    { color: colors.textPrimary },
                  ]}
                >
                  Tap for Sound & Bounce
                </Text>
              </AnimatedButton>
            </View>
          </View>
        </FadeInView>

        {/* 3. Embedded Short Video Player */}
        <FadeInView delay={180}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            CAMPUS VIDEO PREVIEW
          </Text>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.videoFrame,
                {
                  borderColor: colors.border,
                  height: isWide ? 320 : isCompact ? 185 : 210,
                },
              ]}
            >
              <VideoView
                style={styles.video}
                player={videoPlayer}
                contentFit="cover"
                nativeControls
              />
            </View>

            <View style={styles.videoControls}>
              <AnimatedButton
                onPress={handleToggleVideo}
                style={[
                  styles.videoPrimaryBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.videoPrimaryText,
                    { color: colors.primaryText },
                  ]}
                >
                  {isVideoPlaying ? '⏸  Pause Video' : '▶  Play Video'}
                </Text>
              </AnimatedButton>

              <AnimatedButton
                onPress={handleReplayVideo}
                style={[
                  styles.videoSecondaryBtn,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.videoSecondaryText,
                    { color: colors.textPrimary },
                  ]}
                >
                  ↺ Replay
                </Text>
              </AnimatedButton>

              <AnimatedButton
                onPress={handleToggleMute}
                style={[
                  styles.videoSecondaryBtn,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.videoSecondaryText,
                    { color: colors.textPrimary },
                  ]}
                >
                  {isMuted ? 'Unmute' : 'Mute'}
                </Text>
              </AnimatedButton>
            </View>
          </View>
        </FadeInView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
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
  iconPillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  smallIcon: {
    width: 20,
    height: 20,
    borderRadius: 5,
  },
  iconPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  banner: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  bannerImage: {
    borderRadius: 14,
  },
  bannerOverlay: {
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bannerKicker: {
    color: '#BFDBFE',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  bannerHint: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12,
    marginTop: 3,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  audioGrid: {
    gap: 10,
    marginBottom: 20,
  },
  audioGridWide: {
    flexDirection: 'row',
  },
  gridCard: {
    flex: 1,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  flexOne: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  cardSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  primaryAction: {
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  imageButtonThumb: {
    width: 34,
    height: 28,
    borderRadius: 6,
  },
  imageButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  videoFrame: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#0B0F17',
    marginBottom: 12,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoControls: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  videoPrimaryBtn: {
    minHeight: 40,
    borderRadius: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoPrimaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  videoSecondaryBtn: {
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
