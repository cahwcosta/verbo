import axios from 'axios';

import { api, sources, type WordSource } from '@/api';

import type { WordEntry } from './response';

const isWordEntry = (value: unknown): value is WordEntry => {
  if (!value || typeof value !== 'object') return false;

  return ['word', 'description', 'useCase'].every((key) => {
    const field = Reflect.get(value, key);

    return typeof field === 'string' && field.trim().length > 0;
  });
};

export const getWords = async (source: WordSource, signal: AbortSignal): Promise<WordEntry[]> => {
  try {
    const { data } = await api.get<unknown>('/ask', { baseURL: sources[source], signal });

    if (!Array.isArray(data) || !data.every(isWordEntry))
      throw new Error('A fonte retornou uma coleção inválida.');

    if (data.length === 0) throw new Error('A fonte não retornou palavras.');

    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        const delay = error.response.headers['retry-after'];

        throw new Error(
          delay && /^\d+$/.test(String(delay))
            ? `Limite de buscas atingido. Tente novamente em ${delay} segundos.`
            : 'Limite de buscas atingido. Aguarde antes de tentar novamente.',
        );
      }

      throw new Error(
        error.code === 'ECONNABORTED' ||
          error.code === 'ETIMEDOUT' ||
          error.response?.status === 504
          ? 'A fonte demorou a responder. Tente novamente.'
          : 'Não foi possível buscar palavras nesta fonte. Tente novamente.',
      );
    }

    throw error;
  }
};
