
'use client';

export const playSfx = (sound: 'ui_click' | 'notification_alert' | 'mission_accepted' | 'mission_success' | 'mission_fail' | 'level_up') => {
  if (typeof window !== 'undefined') {
    try {
      const audio = new Audio(`/sounds/${sound}.mp3`);
      audio.play().catch(e => {
        // Autoplay was prevented, which is common. Silently fail.
      });
    } catch (error) {
      console.error(`Failed to play sound: ${sound}`, error);
    }
  }
};
