import type { WordEntry } from '@/api/get-words/response';
import type { WordSource } from '@/api';

export interface CollectionPanelProps {
  words: WordEntry[];
  index: number;
  onSelect: (index: number) => void;
  origin: WordSource | null;
  source: WordSource;
  onSource: (source: WordSource) => void;
  onFetch: () => void;
  isLoading: boolean;
  message: string;
}
