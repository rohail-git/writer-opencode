import React, { useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Plus, Volume2 } from 'lucide-react';

const TRACKS = [
  { name: 'None', url: '' },
  { name: 'Ambient Rain', url: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_204124976c.mp3?filename=gentle-rain-16215.mp3' },
  { name: 'Calm Piano', url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf756.mp3?filename=lofi-study-112191.mp3' }
];

export const MusicPlayer: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const handleTrackChange = (index: number) => {
    if (audio) {
      audio.pause();
    }
    setCurrentTrackIndex(index);
    const track = TRACKS[index];
    if (track.url) {
      const newAudio = new Audio(track.url);
      newAudio.loop = true;
      newAudio.play().catch(() => {});
      setAudio(newAudio);
      setIsPlaying(true);
    } else {
      setAudio(null);
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (!audio) {
      if (TRACKS[currentTrackIndex].url) {
        handleTrackChange(currentTrackIndex);
      }
      return;
    }
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 bg-[#181818] p-2 rounded border border-[#333] text-xs text-gray-300">
      <span className="flex items-center gap-1 font-medium text-gray-400">
        <Volume2 size={14} /> music —
      </span>
      <button
        onClick={() => handleTrackChange((currentTrackIndex - 1 + TRACKS.length) % TRACKS.length)}
        className="p-1 bg-[#252525] hover:bg-[#333] rounded"
        title="Previous Track"
      >
        <SkipBack size={14} />
      </button>
      <button
        onClick={togglePlay}
        className="px-2 py-1 bg-[#252525] hover:bg-[#333] rounded font-medium flex items-center gap-1"
      >
        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
        {TRACKS[currentTrackIndex].name}
      </button>
      <button
        onClick={() => handleTrackChange((currentTrackIndex + 1) % TRACKS.length)}
        className="p-1 bg-[#252525] hover:bg-[#333] rounded"
        title="Next Track"
      >
        <SkipForward size={14} />
      </button>
    </div>
  );
};
