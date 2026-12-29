import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './FacetSelect.module.css';

/**
 * A facet button that states its own value — "Level: All", "Style: Gambit" —
 * instead of the unlabelled pill row it replaces, where ten pills read as one
 * row of ten and nothing said what any of them filtered.
 *
 * The menu body is a render prop so Family can supply a searchable list while
 * Level, Style and Sort supply a plain option list, without this component
 * knowing about either.
 */

export interface FacetOption {
  value: string;
  label: string;
  count?: number;
  /** Muted text in the count's place, such as a level's rating range. */
  detail?: string;
}

interface FacetSelectProps {
  label: string;
  display: string;
  active: boolean;
  menuLabel: string;
  align?: 'start' | 'end';
  className?: string;
  /** Words and a chevron, for a menu that sits in a line of text. */
  plain?: boolean;
  children: (close: () => void) => React.ReactNode;
}

export const FacetSelect: React.FC<FacetSelectProps> = ({
  label,
  display,
  active,
  menuLabel,
  align = 'start',
  className = '',
  plain = false,
  children,
}) => {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  /** The row pressed goes with the menu, and would take the focus with it. */
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className={`${styles.root} ${className}`.trim()}>
      <button
        ref={trigger}
        type="button"
        className={
          plain ? styles.plain : `${styles.trigger} ${active ? styles.triggerActive : ''}`.trim()
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {/* The explicit space is load-bearing for the accessible name. These
            spans are flex items, so a browser blockifies them and joins the
            name with a space — but that depends on CSS the test environment
            never loads, where the two run together as "LevelAll". A real space
            makes the name the same either way, and flex layout does not render
            whitespace between items, so nothing moves. */}
        <span className={plain ? styles.unseen : styles.label}>{label}</span>{' '}
        <span className={active || plain ? styles.valueActive : styles.value}>{display}</span>
        <ChevronDown size={plain ? 16 : 13} className={styles.chevron} aria-hidden="true" />
      </button>

      {open && (
        <>
          <div className={styles.backdrop} aria-hidden="true" onClick={() => setOpen(false)} />
          <div
            className={`${styles.menu} ${align === 'end' ? styles.menuEnd : ''}`.trim()}
            role="dialog"
            aria-label={menuLabel}
          >
            {children(close)}
          </div>
        </>
      )}
    </div>
  );
};

interface FacetOptionListProps {
  options: FacetOption[];
  value: string | null;
  /** Label for the reset row, or null for a facet that always has a value. */
  anyLabel: string | null;
  onSelect: (value: string | null) => void;
}

export const FacetOptionList: React.FC<FacetOptionListProps> = ({
  options,
  value,
  anyLabel,
  onSelect,
}) => (
  <ul className={styles.optionList} role="listbox">
    {anyLabel !== null && (
      <li role="presentation">
        <button
          type="button"
          role="option"
          aria-selected={value === null}
          className={`${styles.option} ${value === null ? styles.optionActive : ''}`.trim()}
          onClick={() => onSelect(null)}
        >
          <span>{anyLabel}</span>
          {value === null && <Check size={15} className={styles.check} aria-hidden="true" />}
        </button>
      </li>
    )}
    {options.map((option) => (
      <li key={option.value} role="presentation">
        <button
          type="button"
          role="option"
          aria-selected={value === option.value}
          className={`${styles.option} ${value === option.value ? styles.optionActive : ''}`.trim()}
          onClick={() => onSelect(option.value)}
        >
          <span>{option.label}</span>
          {option.count !== undefined && (
            <span className={styles.optionCount}>{option.count.toLocaleString()}</span>
          )}
          {option.detail && (
            <>
              {' '}
              <span className={styles.optionCount}>{option.detail}</span>
            </>
          )}
          {value === option.value && (
            <Check size={15} className={styles.check} aria-hidden="true" />
          )}
        </button>
      </li>
    ))}
  </ul>
);
