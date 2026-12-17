import S from './styles.module.scss';
import { C } from './constants';
import type { FlashcardProps } from './props';

export const Flashcard = ({ entry, index, count, onSelect }: FlashcardProps) => (
  <article className={S.flashcard} aria-labelledby="active-word">
    <div className={S['flashcard-hero']}>
      <div className={S['decor-hero-mist']} aria-hidden="true"></div>
      <div className={S['decor-hero-glass']} aria-hidden="true"></div>
      <div key={index} className={S['decor-orb-position']} aria-hidden="true">
        <div className={S['decor-orb']} aria-hidden="true"></div>
      </div>

      <div className={S['flashcard-hero-content']}>
        <div className={S['flashcard-meta']}>
          <div className={S['flashcard-type-badge']}>
            <div className={S['flashcard-type-dot']}></div>
            <span className={S['flashcard-type-label']}>{C.flashcardTypeLabel}</span>
          </div>

          <div className={S['flashcard-position-badge']}>
            <span className={S['flashcard-position-label']}>
              {String(index + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0')}
            </span>
          </div>
        </div>

        <h2
          key={`${index}-${entry.word}`}
          className={S['flashcard-word']}
          lang="en"
          id="active-word"
        >
          {entry.word}
        </h2>
      </div>
    </div>

    <div
      key={JSON.stringify([index, entry.word, entry.description, entry.useCase])}
      className={S['flashcard-body']}
    >
      <div className={S['definition-section']}>
        <span className={S['definition-label']}>{C.definitionLabel}</span>
        <span className={S['definition-copy']}>{entry.description}</span>
      </div>

      <div className={S['example-section']}>
        <span className={S['example-label']}>{C.exampleLabel}</span>
        <div className={S['example-callout']}>
          <span className={S['example-copy']} lang="en">
            {entry.useCase}
          </span>
        </div>
      </div>
    </div>

    <div className={S['flashcard-divider']}></div>
    <div className={S['flashcard-pagination']}>
      <button
        className={S['button-previous']}
        type="button"
        aria-label="Ficha anterior"
        disabled={index === 0}
        onClick={() => onSelect(index - 1)}
      >
        <span className={S['icon-arrow-left']} aria-hidden="true"></span>
      </button>

      <span
        className={S['pagination-status']}
        aria-live="polite"
      >{`Ficha ${index + 1} de ${count}`}</span>

      <button
        className={S['button-next']}
        type="button"
        aria-label="Próxima ficha"
        disabled={index + 1 === count}
        onClick={() => onSelect(index + 1)}
      >
        <span className={S['icon-arrow-right']} aria-hidden="true"></span>
      </button>
    </div>
  </article>
);
