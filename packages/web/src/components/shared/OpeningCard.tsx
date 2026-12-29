import React from 'react';
import { Link } from 'react-router-dom';
import { StarButton } from './StarButton';
import { MiniBoard } from './MiniBoard';
import { ResultBar } from './ResultBar';
import { StyleTags } from './StyleTags';
import { plainClick } from '../../lib/plainClick';
import type { StyleProfile } from '../../lib/styleProfile';

interface Opening {
  fen: string;
  name: string;
  eco: string;
  moves: string;
  src: string;
  scid?: string;
  aliases?: Record<string, string>;
  analysis?: {
    description?: string;
    style_tags?: string[];
    popularity?: number;
    complexity?: string;
  };
  analysis_json?: {
    description?: string;
    style_tags?: string[];
    popularity?: number;
    complexity?: string;
  };
  games_analyzed?: number;
  popularity_rank?: number;
  /* Nullable, because /api/openings/browse says `null` rather than omitting the
     key when a position has no games behind it. */
  white_win_rate?: number | null;
  black_win_rate?: number | null;
  draw_rate?: number | null;
  style_profile?: StyleProfile | null;
  /** Set only when other openings share this name: the move that reaches this one. */
  name_qualifier?: string;
}

interface OpeningCardProps {
  opening: Opening;
  showEco?: boolean;
  showBoard?: boolean;
  variant?: 'card' | 'list-item';
  className?: string;
  showStar?: boolean;
  showTags?: boolean;
  isStarred?: boolean;
  onStarClick?: (opening: Opening) => void;
  /** Takes a plain click on the name's link; a new tab still gets the page. */
  onOpen?: () => void;
}

export const OpeningCard: React.FC<OpeningCardProps> = ({
  opening,
  showEco = true,
  showBoard = false,
  variant = 'card',
  className = '',
  showStar = false,
  showTags = true,
  isStarred = false,
  onStarClick,
  onOpen,
}) => {
  // A real link (not div role="button"): Space/middle-click/new-tab work and
  // every card grid contributes crawlable internal links (design review #2).
  const openingHref = `/opening/${encodeURIComponent(opening.fen)}`;

  // Real Lichess stats or nothing — never fabricate numbers for a data product.
  // `!= null`, not `!== undefined`: /api/openings/browse reports a position with
  // no games as an explicit `null` rate, and `Math.round(null * 100)` is 0 — so
  // the strict check drew a "White 0% · Draw 0% · Black 0%" bar for openings we
  // have no data on at all.
  const getGameStats = () => {
    if (
      opening.white_win_rate != null &&
      opening.black_win_rate != null &&
      opening.draw_rate != null
    ) {
      return {
        white: Math.round(opening.white_win_rate * 100),
        draw: Math.round(opening.draw_rate * 100),
        black: Math.round(opening.black_win_rate * 100),
      };
    }

    return null;
  };

  const movePattern = /(\d+\.\s*\S+(?:\s+\S+)?)/g;
  const moveMatches = opening.moves.trim().match(movePattern) || [];

  const getFirstMovesDisplay = (): string => moveMatches.slice(0, 2).join(' ');

  // The qualifier tells apart openings that share a name, but when the moves
  // line already shows the whole line ("1. e4") it would only say it twice.
  const qualifier = moveMatches.length > 2 ? opening.name_qualifier : undefined;

  const formatGamesPlayed = (count: number): string => {
    if (count >= 1_000_000_000) return `${(count / 1_000_000_000).toFixed(1)}B`;
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(0)}K`;
    return count.toString();
  };

  const gameStats = getGameStats();
  const firstMoves = getFirstMovesDisplay();
  const gamesPlayed = opening.games_analyzed;

  // List-item variant (mobile layout)
  if (variant === 'list-item') {
    return (
      <Link to={openingHref} className={`opening-card-list-item ${className}`}>
        <MiniBoard fen={opening.fen} size={80} className="list-item-board" />
        <div className="list-item-info">
          <div className="list-item-header">
            <h3 className="list-item-name">
              <span className="list-item-name-text">{opening.name}</span>
              {qualifier && <span className="name-qualifier">{qualifier}</span>}
            </h3>
          </div>
          <div className="list-item-meta">
            <StyleTags profile={opening.style_profile} maxWords={2} size="sm" />
            {showEco && <span className="eco-pill">{opening.eco}</span>}
          </div>
          <span className="list-item-moves">{firstMoves}</span>
          <ResultBar stats={gameStats} />
        </div>
      </Link>
    );
  }

  // Card variant (default — desktop grid)
  // The card is a box, not an <a>: the star is a button, and a button inside
  // a link is invalid and announced confusingly. The name's link stretches
  // over the whole card instead (.stretched-link).
  return (
    <div className={`opening-card compact ${showBoard ? 'has-board' : ''} ${className}`}>
      {showBoard && (
        <div className="card-board-wrapper">
          <MiniBoard fen={opening.fen} size={280} className="card-board" />
        </div>
      )}

      <div className="card-info-column">
        {/* 1. Name — dominant, full width */}
        <div className="card-header" data-testid="card-header">
          <h3 className="title-subsection">
            <Link
              to={openingHref}
              className="stretched-link"
              onClick={(e) => {
                if (!onOpen || !plainClick(e)) return;
                e.preventDefault();
                onOpen();
              }}
            >
              <span className="card-title-name">{opening.name}</span>
              {showTags && qualifier && <span className="name-qualifier">{qualifier}</span>}
            </Link>
          </h3>
          {showStar && (
            <StarButton filled={isStarred} onClick={() => onStarClick?.(opening)} size="sm" />
          )}
        </div>

        {/* 2. Metadata row — the first three style words + ECO code. No words for
            positions with no tags: the level pill used to default to
            "Beginner" there, which stated something nobody had judged. */}
        <div className="card-meta-row">
          {showTags && <StyleTags profile={opening.style_profile} maxWords={3} size="sm" />}
          {showEco && <span className="eco-pill">{opening.eco}</span>}
          {/* Beside it without the tags, so that every card is one height. */}
          {!showTags && qualifier && <span className="name-qualifier">{qualifier}</span>}
        </div>

        {/* 3. Moves + games count */}
        <div className="card-body">
          <div className="card-moves-line">
            <span className="card-moves">{firstMoves}</span>
            {gamesPlayed && gamesPlayed > 0 && (
              <span className="card-games">{formatGamesPlayed(gamesPlayed)} games</span>
            )}
          </div>

          {/* 4. Win rate bar — anchored to bottom, only when real stats exist */}
          <ResultBar stats={gameStats} className="card-winrate" />
        </div>
      </div>
    </div>
  );
};
