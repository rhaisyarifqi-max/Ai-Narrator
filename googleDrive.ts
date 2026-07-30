export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  createdTime?: string;
  size?: string;
}

export async function listDriveVideos(accessToken: string): Promise<DriveFileItem[]> {
  const query = encodeURIComponent("mimeType contains 'video/' and trashed = false");
  const fields = encodeURIComponent('files(id, name, mimeType, thumbnailLink, webViewLink, createdTime, size)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=30&orderBy=createdTime desc`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Gagal mengambil daftar video dari Google Drive (${response.status})`);
  }

  const data = await response.json();
  return data.files || [];
}

export async function downloadDriveVideoFile(accessToken: string, fileId: string, fileName: string): Promise<File> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Gagal mengunduh video dari Google Drive (${response.status})`);
  }

  const blob = await response.blob();
  return new File([blob], fileName, { type: blob.type || 'video/mp4' });
}

export async function getOrCreateStudioFolder(accessToken: string): Promise<string> {
  const folderName = 'AI Studio Narasi Video';
  const query = encodeURIComponent(`name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id)`;

  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (searchRes.ok) {
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }
  }

  // Create folder
  const createUrl = 'https://www.googleapis.com/drive/v3/files';
  const metadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
  };

  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!createRes.ok) {
    throw new Error('Gagal membuat folder di Google Drive');
  }

  const folderData = await createRes.json();
  return folderData.id;
}

export async function uploadToGoogleDrive(
  accessToken: string,
  fileName: string,
  mimeType: string,
  data: string | Blob,
  folderId?: string
): Promise<{ id: string; webViewLink?: string }> {
  const metadata: any = {
    name: fileName,
    mimeType: mimeType,
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  const fileBlob = typeof data === 'string' 
    ? new Blob([data], { type: mimeType })
    : data;

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataContentType = 'application/json; charset=UTF-8';

  // Read blob as ArrayBuffer for multipart upload
  const arrayBuffer = await fileBlob.arrayBuffer();

  const multipartRequestBody = new Uint8Array(
    await new Blob([
      delimiter,
      `Content-Type: ${metadataContentType}\r\n\r\n`,
      JSON.stringify(metadata),
      delimiter,
      `Content-Type: ${mimeType}\r\n\r\n`,
      arrayBuffer,
      closeDelimiter
    ]).arrayBuffer()
  );

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary="${boundary}"`,
      },
      body: multipartRequestBody,
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gagal mengunggah file ke Google Drive (${response.status})`);
  }

  return await response.json();
}
