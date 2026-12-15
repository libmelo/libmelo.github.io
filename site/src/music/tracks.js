// Only add audio and artwork cleared for publication. A timed LRC file is optional.
export const tracks = [
  {
    title: '潮汐来信', titleEn: 'Tidal Letters', instrument: 'Piano', subtitle: '海边手记 · 钢琴', duration: 74,
    art: '/covers/glider.webp', position: '74% 50%',
    audio: '/music/tide.mp3', lyrics: '/music/tide.lrc', lyricsEn: '/music/tide.en.lrc'
  },
  {
    title: '夏日列车', titleEn: 'Summer Train', instrument: 'Plucked strings', subtitle: '海边手记 · 拨弦', duration: 62,
    art: '/sections/essays.webp', position: '78% 50%',
    audio: '/music/train.mp3', lyrics: '/music/train.lrc', lyricsEn: '/music/train.en.lrc'
  },
  {
    title: '月亮停靠时', titleEn: 'Moon at the Pier', instrument: 'Music box', subtitle: '海边手记 · 八音盒', duration: 58,
    art: '/moonlight.webp', position: '75% 48%',
    audio: '/music/moon.mp3', lyrics: '/music/moon.lrc', lyricsEn: '/music/moon.en.lrc'
  }
];
