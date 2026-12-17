import type { WordEntry } from '@/api/get-words/response';

export interface FlashcardProps {
  entry: WordEntry;
  index: number;
  count: number;
  onSelect: (index: number) => void;
}
