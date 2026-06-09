/**
 * Converts a standard image URL (like from a database) to a Cloudinary optimized URL
 * using fetch/upload mapping or URL mapping features if Cloudinary was configured.
 * For this mock, if it's a generic picsum URL we just return it, otherwise we'd append
 * the f_auto,q_auto,w_400 parameters.
 */
export function getOptimizedImageUrl(url: string, width = 400): string {
  if (!url) return '';
  // Mocking Cloudinary transformation logic
  if (url.includes('cloudinary.com')) {
    // If it's already a cloudinary URL, inject transformations
    const uploadPath = '/upload/';
    const index = url.indexOf(uploadPath);
    if (index !== -1) {
      const start = url.substring(0, index + uploadPath.length);
      const end = url.substring(index + uploadPath.length);
      return `${start}f_auto,q_auto,w_${width}/${end}`;
    }
  }
  
  // If it's picsum, just add WebP fake params or ignore since Picsum handles dimensions
  if (url.includes('picsum.photos')) {
     return url + '?fmt=webp';
  }

  // Fallback for demo
  return url;
}
