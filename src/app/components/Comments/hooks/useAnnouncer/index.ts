import { useCallback, useEffect, useRef, useState } from 'react';
import { TIMERS_MS } from '../../constants';

const INVISIBLE_CHARACTER = '\u200B';

const useAnnouncer = () => {
  const [announcement, setAnnouncement] = useState('');
  const lastMessageRef = useRef('');
  const isRepeatToggledRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const announce = useCallback((message: string) => {
    clearTimeout(timerRef.current);

    isRepeatToggledRef.current =
      message === lastMessageRef.current && !isRepeatToggledRef.current;
    lastMessageRef.current = message;

    // Changing the live region content is what prompts screen readers to speak
    const content = isRepeatToggledRef.current
      ? `${message}${INVISIBLE_CHARACTER}`
      : message;

    setAnnouncement('');
    timerRef.current = setTimeout(
      () => setAnnouncement(content),
      TIMERS_MS.announcementDelay,
    );
  }, []);

  return { announcement, announce };
};

export default useAnnouncer;
