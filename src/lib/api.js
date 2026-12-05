// Sends the numbered note sections to OUR server (not straight to Google),
// so the API key is never exposed in the browser.
export async function requestStudySet({ sections, readingLevel }) {
  let res;
  try {
    res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sections, readingLevel }),
    });
  } catch {
    throw new Error('Could not reach the app server. Make sure it is running (npm run dev), then try again.');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* handled below */
  }
  if (!res.ok) throw new Error(data?.error || `The server returned an error (${res.status}). Please try again.`);
  if (!data) throw new Error('The server sent an empty answer. Please try again.');
  return data;
}
