// Questions come from the public Truth or Dare API (https://api.truthordarebot.xyz): free, no key.
const API = 'https://api.truthordarebot.xyz/v1';

// EXPO_PUBLIC_MOCK=1 is for automated tests only: fixed questions, no network.
export const MOCK = process.env.EXPO_PUBLIC_MOCK === '1';
let mockCount = 0;

export class QuestionError extends Error {}

export async function fetchQuestion(topicId, seenIds, rating = 'pg') {
  if (MOCK) {
    mockCount++;
    return { id: `mock${mockCount}`, question: `Test question ${mockCount}` };
  }
  // The API returns one random question per call; retry a few times to skip ones already shown.
  for (let i = 0; i < 3; i++) {
    let res;
    try {
      res = await fetch(`${API}/${topicId}?rating=${rating}`);
    } catch {
      throw new QuestionError('Could not reach the question service. Check your internet connection.');
    }
    if (res.status === 429) throw new QuestionError('Too fast, wait a second and try again.');
    if (!res.ok) throw new QuestionError(`Question service error (${res.status}).`);
    const q = await res.json();
    if (!seenIds.has(q.id) || i === 2) return q;
  }
}
