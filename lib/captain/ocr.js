export async function verifyDocumentOcr(file, expectedNumber, docLabel = 'Document') {
  const cleanExpected = String(expectedNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleanExpected || cleanExpected.length < 4) {
    throw new Error(`Enter a valid ${docLabel} number before uploading photo.`);
  }

  try {
    const Tesseract = (await import('tesseract.js')).default || (await import('tesseract.js'));
    const result = await Tesseract.recognize(file, 'eng');
    const rawText = String(result?.data?.text || '');
    const cleanText = rawText.toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (cleanText.length < 6) {
      throw new Error(`Photo is blurry or unreadable. Please take a clear photo of your ${docLabel}.`);
    }

    if (!cleanText.includes(cleanExpected)) {
      throw new Error(`${docLabel} number (${expectedNumber}) does not match the uploaded photo! Upload the real ${docLabel} photo.`);
    }

    return { verified: true, matched: cleanExpected };
  } catch (e) {
    throw new Error(e?.message || `Could not verify ${docLabel} photo. Please upload a clearer photo.`);
  }
}
