import React from 'react';
import { FacetOptionList, FacetSelect } from '../filters/FacetSelect';
import { trackEvent } from '../../lib/analytics';
import { MOVE_SORTS, type MoveSort } from '../../lib/moveSort';
import styles from './MoveSortSelect.module.css';

interface MoveSortSelectProps {
  sort: MoveSort;
  onChange: (sort: MoveSort) => void;
}

/** How Next moves is ranked. Shared by the desktop card and the phone's. */
export const MoveSortSelect: React.FC<MoveSortSelectProps> = ({ sort, onChange }) => (
  <FacetSelect
    label="Sort"
    display={MOVE_SORTS.find((option) => option.value === sort)?.label ?? ''}
    active={false}
    menuLabel="Sort next moves"
    align="end"
    className={styles.sort}
  >
    {(close) => (
      <FacetOptionList
        options={MOVE_SORTS}
        value={sort}
        anyLabel={null}
        onSelect={(value) => {
          const next = value as MoveSort;
          if (next !== sort) {
            onChange(next);
            trackEvent('moves_sorted', { by: next });
          }
          close();
        }}
      />
    )}
  </FacetSelect>
);
