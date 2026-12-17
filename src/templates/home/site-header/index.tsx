import S from './styles.module.scss';
import { C } from './constants';
import type { SiteHeaderProps } from './props';

export const SiteHeader = ({ isDark, onToggleMode }: SiteHeaderProps) => (
  <header className={S['site-header']}>
    <span className={S['header-bar']}>
      <span className={S['brand-lockup']}>
        <span className={S['brand-mark-surface']}>
          <span className={S['icon-book-open']} aria-hidden="true"></span>
        </span>

        <span className={S['brand-wordmark']}>
          <span className={S['brand-name']}>{C.brandName}</span>
          <span className={S['brand-period']}>{C.brandPeriod}</span>
        </span>
      </span>

      <span className={S['header-actions']}>
        <span className={S['site-category-badge']}>
          <span className={S['site-category-dot']}></span>
          <span className={S['site-category-label']}>{C.siteCategoryLabel}</span>
        </span>

        <button
          type="button"
          className={S['mode-toggle']}
          aria-label={isDark ? C.activateLight : C.activateDark}
          onClick={onToggleMode}
        >
          <img className={S['mode-icon']} src={isDark ? C.assets.sun : C.assets.moon} alt="" />
        </button>
      </span>
    </span>

    <span className={S['header-divider']}></span>
  </header>
);
