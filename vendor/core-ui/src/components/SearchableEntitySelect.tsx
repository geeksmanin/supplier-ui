import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  SearchableEntitySelect as SearchableEntitySelectDesktop,
  normalizeSearchToken,
  type SearchableEntitySelectProps,
} from './SearchableEntitySelect.desktop';
import { SearchableEntitySelect as SearchableEntitySelectMobile } from './SearchableEntitySelect.mobile';

export { normalizeSearchToken };
export type { SearchableEntitySelectProps };

export function SearchableEntitySelect<T>(props: SearchableEntitySelectProps<T>): React.ReactElement {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <SearchableEntitySelectDesktop<T> {...props} />
  ) : (
    <SearchableEntitySelectMobile<T> {...props} />
  );
}
