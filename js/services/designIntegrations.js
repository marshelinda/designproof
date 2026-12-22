/**
 * Integrasi Figma REST API Sungguhan
 * Membutuhkan Figma Personal Access Token dari menu Integrasi.
 */
export async function fetchFigmaFileMetadata(figmaUrl, figmaToken) {
  const match = figmaUrl.match(/(?:file|design)\/([a-zA-Z0-9]+)/);
  if (!match) throw new Error('URL Figma tidak valid. Gunakan link /file/ atau /design/.');
  if (!figmaToken) throw new Error('Masukkan Figma Access Token di menu Profil & Integrasi.');

  const fileKey = match[1];
  const res = await fetch(`https://api.figma.com/v1/files/${fileKey}?depth=1`, {
    headers: { 'X-Figma-Token': figmaToken }
  });
  if (!res.ok) throw new Error(`Figma API error (${res.status}). Pastikan token memiliki akses ke file ini.`);

  const data = await res.json();
  return {
    name: data.name,
    lastModified: data.lastModified,
    thumbnailUrl: data.thumbnailUrl,
    embedUrl: buildEmbedUrl('Figma', figmaUrl)
  };
}

export function buildEmbedUrl(platform, url) {
  if (!url) return '';
  if (platform === 'Figma') {
    return `https://www.figma.com/embed?embed_host=designproof&url=${encodeURIComponent(url)}`;
  }
  if (platform === 'Canva') {
    const clean = url.split('?')[0];
    return `${clean}${clean.endsWith('/view') ? '?embed' : '/view?embed'}`;
  }
  return url;
}