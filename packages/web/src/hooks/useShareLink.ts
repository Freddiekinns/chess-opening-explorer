import { useCallback, useEffect, useState } from 'react';
import { trackEvent } from '../lib/analytics';

const MESSAGE_MS = 4000;

/** Hands a link to the phone's share sheet, or copies it. `message` says how the
 *  copy went; the share sheet speaks for itself. */
export function useShareLink(sheet: boolean) {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  const copy = useCallback(async (text: string, copied: string, failed: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(copied);
    } catch {
      setMessage(failed);
    }
  }, []);
  const share = useCallback(
    async (url: string, text: string) => {
      if (sheet && typeof navigator.share === 'function') {
        trackEvent('board_share', { how: 'sheet' });
        // Rejects when the visitor closes the sheet, which needs no message.
        await navigator.share({ text, url }).catch(() => {});
        return;
      }
      trackEvent('board_share', { how: 'copy' });
      await copy(
        url,
        'Link copied',
        'Couldn’t copy the link. The one in the address bar works too.'
      );
    },
    [sheet, copy]
  );
  return { share, copy, message };
}
