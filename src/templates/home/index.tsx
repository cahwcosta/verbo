import { useCallback, useEffect, useRef, useState } from 'react';
import type { WordSource } from '@/api';
import { getWords } from '@/api/get-words';
import type { WordEntry } from '@/api/get-words/response';
import { C } from './constants';
import { SiteHeader } from './site-header';
import { PageIntro } from './page-intro';
import { Flashcard } from './flashcard';
import { CollectionPanel } from './collection-panel';
import S from './styles.module.scss';
export const HomeTemplate = () => {
  const [isDark, setIsDark] = useState(false);
  const [words, setWords] = useState<WordEntry[]>([]);
  const [index, setIndex] = useState(0);
  const [source, setSource] = useState<WordSource>(C.initialSource);
  const [origin, setOrigin] = useState<WordSource | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const requestRef = useRef<AbortController | null>(null);
  const fetchWords = useCallback(async (source: WordSource) => {
    if (requestRef.current) return;
    const request = new AbortController();
    requestRef.current = request;
    setIsLoading(true);
    setMessage('');
    try {
      const next = await getWords(source, request.signal);
      if (request.signal.aborted) return;
      setWords(next);
      setOrigin(source);
      setIndex(0);
    } catch (error) {
      if (!request.signal.aborted)
        setMessage(error instanceof Error ? error.message : C.fetchFailed);
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setIsLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    // Defer the initial request so StrictMode cleanup can cancel its first setup.
    const initialFetch = window.setTimeout(() => void fetchWords(C.initialSource), 0);
    return () => {
      window.clearTimeout(initialFetch);
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [fetchWords]);
  const entry = words[index];
  return (
    <div
      className={S.caderno}
      data-mode={isDark ? 'dark' : 'light'}
      data-theme={C.themes[index % C.themes.length]}
    >
      <div aria-hidden="true" className={S['decor-background-glow']} />
      <div aria-hidden="true" className={S['decor-background-halos']} />
      <div className={S['page-shell']}>
        <SiteHeader isDark={isDark} onToggleMode={() => setIsDark((current) => !current)} />
        <main className={S.main}>
          <PageIntro />
          <div className={S['study-layout']}>
            {entry ? (
              <Flashcard entry={entry} index={index} count={words.length} onSelect={setIndex} />
            ) : (
              <p
                className={S['empty-collection']}
                data-loading={isLoading || undefined}
                role="status"
              >
                {isLoading ? C.initialLoading : C.emptyCollection}
              </p>
            )}
            <CollectionPanel
              words={words}
              index={index}
              onSelect={setIndex}
              origin={origin}
              source={source}
              onSource={setSource}
              onFetch={() => void fetchWords(source)}
              isLoading={isLoading}
              message={message}
            />
          </div>
        </main>
      </div>
    </div>
  );
};
