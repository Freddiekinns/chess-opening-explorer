import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { OpeningForLookup } from '../../../../shared/src';
import styles from './PersonalOpeningStats.module.css';
import { usePersonalGames, useFormStatePersistence } from './usePersonalGames';
import { useFamiliesDict } from './useFamilyRollups';
import { formatSampleDate, SAMPLE_REPORTS } from './sampleReports';
import { GearIcon, PlatformRadioGroup, UserIcon } from './PersonalStatsControls';

// The board view comes with a result, not with the landing screen.
const AnalyseBoard = lazy(() =>
  import('./AnalyseBoard').then((m) => ({ default: m.AnalyseBoard }))
);

/* ==============================
   MAIN COMPONENT
   ============================== */
export const PersonalOpeningStats: React.FC<{
  /** Lazy loader for the openings search-index — called only when an analysis
      actually starts, so idle visitors never download it. */
  getOpeningsData: () => Promise<OpeningForLookup[]>;
  prefillUsername?: string;
}> = ({ getOpeningsData, prefillUsername }) => {
  const {
    platform,
    setPlatform,
    username,
    setUsername,
    limit,
    setLimitSafe,
    step,
    stepText,
    progress,
    processed,
    total,
    error,
    dashboard,
    displayedUsername,
    displayedPlatform,
    canAnalyse,
    isBusy,
    handleAnalyse,
    handleCancel,
    sample,
    loadSample,
  } = usePersonalGames(getOpeningsData, prefillUsername);

  const [showSettings, setShowSettings] = useState(false);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);

  const settingsRef = useRef<HTMLDivElement>(null);

  const familiesDict = useFamiliesDict();

  // The board keeps one side for the whole page, and starts on White each visit.
  useFormStatePersistence(username, platform, limit, 'white');

  // Close settings popover on outside click
  useEffect(() => {
    if (!showSettings) return;
    const handleClick = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showSettings]);

  const startAnalyse = () =>
    handleAnalyse({
      onDone: () => setShowSearchOverlay(false),
    });

  const handleEnterToAnalyse: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key !== 'Enter') return;
    if (isBusy) {
      handleCancel();
      return;
    }
    void startAnalyse();
  };

  const showHero = !dashboard && step !== 'done';

  const renderSearchForm = ({ showGear }: { showGear: boolean }) => (
    <>
      <div className={styles.inputBar}>
        <PlatformRadioGroup value={platform} onChange={setPlatform} disabled={isBusy} />

        <div className={`${styles.inputFields} ${isBusy ? styles.fieldsDim : ''}`}>
          <label className={styles.userIcon} htmlFor="analyse-username">
            <UserIcon />
            <span className={styles.srOnly}>Username</span>
          </label>

          <input
            id="analyse-username"
            className={styles.usernameInput}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleEnterToAnalyse}
            placeholder="Enter username..."
            inputMode="text"
            autoComplete="off"
            disabled={isBusy}
          />
        </div>

        <div className={styles.inputActions}>
          {/* Games-count control. Off the blank screen entirely — it lives with
              the dashboard-side form, beside the Analyse button that reads it. */}
          {showGear && (
            <div ref={settingsRef} className={styles.settingsAnchor}>
              <button
                type="button"
                className={`${styles.gearBtn} ${showSettings ? styles.gearBtnActive : ''}`}
                onClick={() => setShowSettings(!showSettings)}
                aria-label={`Games to analyse: ${limit}`}
                aria-expanded={showSettings}
                title={`Analysing last ${limit} games`}
              >
                <GearIcon />
              </button>
              {showSettings && (
                <div
                  className={styles.settingsPopover}
                  role="dialog"
                  aria-label="Games to analyse settings"
                >
                  <div className={styles.settingsLabel}>Games to analyse</div>
                  <div
                    className={styles.stepper}
                    role="group"
                    aria-label="Number of games to analyse"
                  >
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={(e) => setLimitSafe(limit - (e.shiftKey ? 10 : 1))}
                      disabled={isBusy || limit <= 1}
                      aria-label="Decrease games"
                      title="Hold Shift for -10"
                    >
                      -
                    </button>
                    <input
                      className={styles.stepperInput}
                      type="number"
                      min={1}
                      max={500}
                      step={1}
                      aria-label="Games to analyse"
                      value={limit}
                      onChange={(e) => setLimitSafe(Number(e.target.value))}
                      onKeyDown={handleEnterToAnalyse}
                      disabled={isBusy}
                    />
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={(e) => setLimitSafe(limit + (e.shiftKey ? 10 : 1))}
                      disabled={isBusy || limit >= 500}
                      aria-label="Increase games"
                      title="Hold Shift for +10"
                    >
                      +
                    </button>
                  </div>
                  <p className={styles.settingsHint}>
                    Choose between 1 and 500 recent rated games.
                  </p>
                </div>
              )}
            </div>
          )}

          <button
            className={styles.analyseBtn}
            onClick={isBusy ? handleCancel : startAnalyse}
            disabled={!isBusy && !canAnalyse}
          >
            {isBusy && <span className={styles.spinner} aria-hidden="true" />}
            <span>{isBusy ? 'Cancel' : 'Analyse'}</span>
          </button>
        </div>
      </div>

      <p className={styles.inputNote}>
        Reads your public rated games — rapid, blitz &amp; classical. Bullet excluded. Nothing is
        stored.
      </p>
    </>
  );

  // Progress and error belong directly under the form they describe. The
  // landing column is centred at 65vh, so rendering them after it stranded both
  // a third of a viewport below the input bar.
  const renderProgress = () =>
    step === 'fetching' || step === 'analysing' ? (
      <div className={styles.progress} aria-live="polite">
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className={styles.progressMeta}>
          <span>{stepText}</span>
          {total > 0 && (
            <span>
              {processed}/{total}
            </span>
          )}
        </div>
      </div>
    ) : null;

  const renderError = () =>
    step === 'error' && error ? (
      <div className={styles.error} role="alert">
        {error}
      </div>
    ) : null;

  return (
    <div>
      {/* ===== LANDING (hero + search, centred in viewport when no results) ===== */}
      {!dashboard && (
        <div className={`${styles.landing} ${showHero ? styles.landingCentered : ''}`}>
          {showHero && (
            <div className={styles.hero}>
              <h1 className={styles.heroTitle}>Analyse your games</h1>
              <p className={styles.heroSubtitle}>
                See which openings you actually play, and how they score — from your recent rated
                games.
              </p>
            </div>
          )}

          {renderSearchForm({ showGear: false })}
          {renderProgress()}
          {renderError()}

          {/* The payoff, before you have to type anything. Buttons, not links:
              they load committed data in place rather than navigating. */}
          {showHero && (
            <p className={styles.sampleOffer}>
              See a sample report —{' '}
              {SAMPLE_REPORTS.map((entry, i) => (
                <React.Fragment key={entry.id}>
                  {i > 0 && <span className={styles.sampleSep}> · </span>}
                  <button
                    type="button"
                    className={styles.sampleLink}
                    onClick={() => void loadSample(entry.id)}
                    disabled={isBusy}
                  >
                    {entry.label}
                  </button>
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
      )}

      {/* ===== SEARCH OVERLAY (when dashboard is showing) ===== */}
      {showSearchOverlay && (
        <div
          className={styles.searchOverlay}
          onClick={() => setShowSearchOverlay(false)}
          onKeyDown={(e) => e.key === 'Escape' && setShowSearchOverlay(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search for a player"
        >
          <div className={styles.searchOverlayContent} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.searchOverlayClose}
              onClick={() => setShowSearchOverlay(false)}
              aria-label="Close"
            >
              &times;
            </button>
            <h3 className={styles.searchOverlayTitle}>Analyse another player</h3>
            {renderSearchForm({ showGear: true })}
            {/* The overlay carries its own copy: it sits above the dashboard, so
                a failure reported outside it would be hidden behind it. */}
            {renderProgress()}
            {renderError()}
          </div>
        </div>
      )}

      {/* ===== DASHBOARD: your games on the board ===== */}
      {dashboard && (
        <Suspense fallback={null}>
          <AnalyseBoard
            key={`${displayedPlatform}:${displayedUsername}:${dashboard.totalGames}`}
            dashboard={dashboard}
            username={displayedUsername}
            platform={displayedPlatform}
            familiesDict={familiesDict}
            onAnother={() => setShowSearchOverlay(true)}
            note={
              // A snapshot of real games goes stale, so the date is part of the claim.
              sample &&
              `Sample report · ${sample.username}’s ${sample.dashboard.totalGames} most recent rated games, as of ${formatSampleDate(sample.generatedAt)}.`
            }
          />
        </Suspense>
      )}
    </div>
  );
};

export default PersonalOpeningStats;
