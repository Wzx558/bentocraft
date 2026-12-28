/**
 * Crops an uploaded image to a centered square and compresses it to a compact Data URL
 * so it works offline in localStorage, single-file HTML export, and Cloudflare KV.
 */
export async function compressAvatarFile(file: File, maxSize = 280): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('请选择图片格式的文件（JPG / PNG / WebP）');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('无法解析这张图片'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = maxSize;
  canvas.height = maxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持图片裁剪');

  const side = Math.min(img.width, img.height);
  const sx = Math.floor((img.width - side) / 2);
  const sy = Math.floor((img.height - side) / 2);

  ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);

  const webp = canvas.toDataURL('image/webp', 0.86);
  if (webp.startsWith('data:image/webp') && webp.length <= 150000) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', 0.84);
}
