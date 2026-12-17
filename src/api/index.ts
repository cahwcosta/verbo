import axios from 'axios';

export type WordSource = 'BFF do professor' | 'BFF do grupo';

export const sources: Record<WordSource, string> = {
  'BFF do professor': import.meta.env.VITE_CLASS_API_URL || 'https://one1aojr-bff.onrender.com',
  'BFF do grupo': import.meta.env.VITE_API_URL || 'http://localhost:3000',
};

export const api = axios.create({ timeout: 60000, headers: { Accept: 'application/json' } });
