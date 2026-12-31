/**
 * Client-side image compression helpers so uploaded avatars, gallery images,
 * card covers, wallpapers, and QR codes work offline in localStorage,
 * standalone HTML exports, and Cloudflare KV.
 */

async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  if (!file.type.startsWith('image/')) {
    throw new Error('请选择图片格式的文件（JPG / PNG / WebP）');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('无法解析这张图片'));
    el.src = dataUrl;
  });
}

function encodeCanvas(canvas: HTMLCanvasElement, quality = 0.84, maxBytes = 160000): string {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp') && webp.length <= maxBytes) {
    return webp;
  }
  const jpeg = canvas.toDataURL('image/jpeg', Math.max(0.62, quality - 0.06));
  if (jpeg.length <= maxBytes) {
    return jpeg;
  }
  return canvas.toDataURL('image/jpeg', 0.56);
}

export async function compressAvatarFile(file: File, maxSize = 280): Promise<string> {
  const img = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = maxSize;
  canvas.height = maxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持图片裁剪');

  const side = Math.min(img.width, img.height);
  const sx = Math.floor((img.width - side) / 2);
  const sy = Math.floor((img.height - side) / 2);

  ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
  return encodeCanvas(canvas, 0.86, 150000);
}

export async function compressGeneralImageFile(
  file: File,
  maxEdge = 920,
  maxBytes = 240000
): Promise<string> {
  const img = await loadImageFromFile(file);
  const ratio = Math.min(1, maxEdge / Math.max(img.width, img.height));
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持图片处理');

  ctx.drawImage(img, 0, 0, targetW, targetH);
  return encodeCanvas(canvas, 0.82, maxBytes);
}

export async function compressQrImageFile(file: File, maxEdge = 460): Promise<string> {
  const img = await loadImageFromFile(file);
  const ratio = Math.min(1, maxEdge / Math.max(img.width, img.height));
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持图片处理');

  // QR codes require crisp white background and higher quality for scanning
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return encodeCanvas(canvas, 0.9, 180000);
}
