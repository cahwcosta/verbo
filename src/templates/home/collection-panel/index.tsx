import S from './styles.module.scss';
import { C } from './constants';
import type { CollectionPanelProps } from './props';

export const CollectionPanel = ({
  words,
  index,
  onSelect,
  origin,
  source,
  onSource,
  onFetch,
  isLoading,
  message,
}: CollectionPanelProps) => (
  <section className={S['collection-panel']} aria-labelledby="collection-title">
    <div className={S['collection-header']}>
      <h2 className={S['collection-heading']} id="collection-title">
        {C.collectionHeading}
      </h2>

      {origin && (
        <div className={S['collection-status-badge']}>
          <span className={S['collection-status-label']}>{origin}</span>
        </div>
      )}
    </div>

    <ul className={S['collection-list']} aria-busy={isLoading && !origin ? true : undefined}>
      {words.map((item, position) => (
        <li key={item.word + position}>
          <button
            className={position === index ? S['option-selected'] : S['option-default']}
            type="button"
            aria-pressed={position === index}
            onClick={() => onSelect(position)}
          >
            <span className={S['collection-option-content']}>
              <span className={S['collection-option-index-badge']}>
                <span className={S['collection-option-index']}>
                  {String(position + 1).padStart(2, '0')}
                </span>
              </span>

              <span className={S['collection-option-label']} lang="en">
                {item.word}
              </span>
            </span>

            {position === index && <span className={S['icon-check']} aria-hidden="true"></span>}
          </button>
        </li>
      ))}
    </ul>

    <div className={S['collection-divider']}></div>
    <form
      aria-busy={isLoading}
      className={S['source-form']}
      onSubmit={(event) => {
        event.preventDefault();
        onFetch();
      }}
    >
      <label className={S['source-label']} htmlFor="word-source">
        {C.sourceLabel}
      </label>

      <div className={S['source-select']}>
        <span className={S['source-value']}>{source}</span>
        <span className={S['icon-chevron-down']} aria-hidden="true"></span>
        <select
          id="word-source"
          className={S['source-input']}
          value={source}
          onChange={(e) =>
            onSource(e.target.selectedIndex === 0 ? 'BFF do professor' : 'BFF do grupo')
          }
          disabled={isLoading}
        >
          <option>BFF do professor</option>
          <option>BFF do grupo</option>
        </select>
      </div>

      <button className={S['button-fetch-words']} type="submit" disabled={isLoading}>
        <span className={S['fetch-words-label']}>
          {isLoading ? C.loadingLabel : origin ? C.fetchWordsLabel : C.retryLabel}
        </span>

        <span className={S['icon-refresh']} aria-hidden="true"></span>
      </button>
    </form>

    <p className={S.status} role="status">
      {message}
    </p>
  </section>
);
