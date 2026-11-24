import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
} from 'react';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';

const bgMusicSource = require('../../assets/audio/bg-music.wav');
const tapSfxSource = require('../../assets/audio/tap-sfx.wav');

interface MediaContextValue {
  isMusicPlaying: boolean;
  toggleMusic: () => void;
  playTapSound: () => void;
}

const MediaContext = createContext<MediaContextValue>({
  isMusicPlaying: false,
  toggleMusic: () => {},
  playTapSound: () => {},
});

export function MediaProvider({ children }: { children: React.ReactNode }) {
  const bgPlayer = useAudioPlayer(bgMusicSource);
  const bgStatus = useAudioPlayerStatus(bgPlayer);
  const sfxPlayer = useAudioPlayer(tapSfxSource);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bgPlayer.loop = true;
    bgPlayer.volume = 0.45;
  }, [bgPlayer]);

  useEffect(() => {
    sfxPlayer.volume = 0.7;
  }, [sfxPlayer]);

  const playTapSound = useCallback(() => {
    try {
      void sfxPlayer.seekTo(0);
      sfxPlayer.play();
    } catch {
      // Ignore transient playback errors on rapid taps
    }
  }, [sfxPlayer]);

  const toggleMusic = useCallback(() => {
    try {
      if (bgStatus.playing) {
        bgPlayer.pause();
      } else {
        bgPlayer.play();
      }
    } catch {
      // Ignore playback errors
    }
  }, [bgPlayer, bgStatus.playing]);

  return (
    <MediaContext.Provider
      value={{
        isMusicPlaying: bgStatus.playing,
        toggleMusic,
        playTapSound,
      }}
    >
      {children}
    </MediaContext.Provider>
  );
}

export function useMedia() {
  return useContext(MediaContext);
}
