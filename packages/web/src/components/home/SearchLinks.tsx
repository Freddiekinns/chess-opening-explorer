import React from 'react';
import { ExternalLink } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';
import { useResources } from '../../lib/boardResources';
import styles from './SearchLinks.module.css';

interface SearchLinksProps {
  /** The opening's page. Null until it is worth asking for. */
  fen: string | null;
  name: string;
}

/** Somewhere else to look, for whoever has seen what is here. */
export const SearchLinks: React.FC<SearchLinksProps> = ({ fen, name }) => {
  const links = useResources(fen).answer?.courses?.searchLinks;
  if (!links) return null;
  const youtube = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} chess opening`)}`;
  return (
    <div className={styles.search} role="group" aria-labelledby="search-elsewhere">
      <span id="search-elsewhere">Search for more on</span>
      {[
        ['YouTube', youtube],
        ['Lichess', links.lichess],
        ['Chessable', links.chessable],
      ].map(([site, href]) => (
        <a
          key={site}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('page_action', { what: 'search_elsewhere' })}
        >
          {site}
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
};
