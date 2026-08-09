import { getAccessToken } from '../services/api';

/** Opens an auth-protected PDF endpoint in a new tab (browser's built-in viewer, with
 * print/download icons) — plain <a href> can't carry the Bearer token, so this fetches
 * the blob with the token attached first. */
export function viewPdf(url) {
  const token = getAccessToken();
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load PDF');
      return res.blob();
    })
    .then((blob) => {
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    })
    .catch(() => window.alert('Could not load the receipt. Please try again.'));
}
