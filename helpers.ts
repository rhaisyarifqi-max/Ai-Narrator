// Helper to extract representative video frames from an HTML5 video object
export async function extractFramesFromVideo(videoFile: File, frameCount = 6): Promise<string[]> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const videoUrl = URL.createObjectURL(videoFile);
    video.src = videoUrl;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;

    const frames: string[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.onloadedmetadata = async () => {
      canvas.width = 640;
      canvas.height = Math.round((640 * video.videoHeight) / (video.videoWidth || 1)) || 360;

      const duration = video.duration || 10;
      const step = duration / (frameCount + 1);

      for (let i = 1; i <= frameCount; i++) {
        const time = step * i;
        await seekToTime(video, time);
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          frames.push(dataUrl);
        }
      }

      URL.revokeObjectURL(videoUrl);
      resolve(frames);
    };

    video.onerror = () => {
      URL.revokeObjectURL(videoUrl);
      resolve([]);
    };
  });
}

function seekToTime(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = time;
  });
}

// Download helpers
export function downloadTextFile(filename: string, content: string) {
  const element = document.createElement('a');
  const file = new Blob([content], { type: 'text/plain;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export function downloadAudioFile(filename: string, base64Audio: string) {
  try {
    const cleanBase64 = base64Audio.replace(/^data:audio\/\w+;base64,/, '');
    const byteCharacters = atob(cleanBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'audio/mp3' });
    
    const element = document.createElement('a');
    element.href = URL.createObjectURL(blob);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  } catch (err) {
    console.error('Failed to download audio file:', err);
  }
}

/**
 * Generates a descriptive project title automatically based on the first few words of the generated narration text.
 * @param narrationText The full narration or script text.
 * @param fallbackTitle Fallback title if narration text is empty (e.g. video file name).
 * @param wordCount Number of words to include in the generated title (default: 6).
 * @returns A formatted title string.
 */
export function generateProjectTitleFromNarration(
  narrationText?: string,
  fallbackTitle?: string,
  wordCount: number = 6
): string {
  if (!narrationText || !narrationText.trim()) {
    return fallbackTitle || 'Proyek Narasi';
  }

  // Remove Markdown formatting, tags, newlines, and unwanted symbols
  const cleanedText = narrationText
    .replace(/#+\s*/g, '')
    .replace(/\*+/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[^\w\s\u00C0-\u024F\u1E00-\u1EFF]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanedText) {
    return fallbackTitle || 'Proyek Narasi';
  }

  const words = cleanedText.split(' ').filter(Boolean);
  if (words.length === 0) {
    return fallbackTitle || 'Proyek Narasi';
  }

  const selectedWords = words.slice(0, wordCount);
  let title = selectedWords
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  if (words.length > wordCount) {
    title += '...';
  }

  return title;
}
