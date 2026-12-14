/**
 * Round 15 (spec 2.8, NV-T8): text typed in the search palette that reads as a question ends the
 * results with "Ask the concierge: '…'".
 */
import { describe, expect, it } from 'vitest';
import { readsAsQuestion } from './question';

describe('readsAsQuestion', () => {
  it('finds questions in English and Malay', () => {
    for (const text of [
      'where can I pray at klia',
      'How do I get from Terminal 1 to Terminal 2',
      'is there free wifi',
      'can I bring a power bank',
      'parking klia?',
      'di mana surau',
      'bagaimana ke KL Sentral',
      'berapa harga teksi',
      'adakah wifi percuma',
      'Bilakah kaunter dibuka',
    ]) {
      expect(readsAsQuestion(text), text).toBe(true);
    }
  });

  it('leaves searches alone', () => {
    for (const text of ['surau', 'where', 'MH 2626', 'klia parking', 'tandas OKU', 'kl sentral', 'is', 'ab', '']) {
      expect(readsAsQuestion(text), text).toBe(false);
    }
  });
});
