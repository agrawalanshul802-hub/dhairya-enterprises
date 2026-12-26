// Client-side image compression to WebP (max 1200px) for fast mobile loads
export function compressImageToWebP(file, { maxSize = 1200, quality = 0.82 } = {}) {
  return new Promise(resolve => {
    if (!file || !file.type?.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => resolve(file);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          blob => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = (file.name || 'product').replace(/\.[^.]+$/, '');
            const compressed = new File([blob], `${baseName}.webp`, {
              type: 'image/webp',
              lastModified: Date.now()
            });
            resolve(compressed.size < file.size ? compressed : file);
          },
          'image/webp',
          quality
        );
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
