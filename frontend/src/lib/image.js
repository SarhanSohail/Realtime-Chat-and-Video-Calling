const DEFAULT_MAX_DIMENSION = 400;
const DEFAULT_JPEG_QUALITY = 0.82;
const DEFAULT_MAX_FILE_SIZE_MB = 8;

/**
 * Reads an image file selected from the device, downscales it, and
 * returns a compressed JPEG data URL. Shared by avatar upload, chat
 * wallpaper upload, and post image upload — each just passes its own
 * target size/quality.
 */
export function fileToImageDataUrl(file, options = {}) {
  const {
    maxDimension = DEFAULT_MAX_DIMENSION,
    quality = DEFAULT_JPEG_QUALITY,
    maxFileSizeMb = DEFAULT_MAX_FILE_SIZE_MB,
  } = options;

  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided"));
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }

    if (file.size > maxFileSizeMb * 1024 * 1024) {
      reject(new Error(`Image must be smaller than ${maxFileSizeMb}MB`));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the selected file"));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("Could not load the selected image"));

      img.onload = () => {
        let { width, height } = img;

        if (width > height && width > maxDimension) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else if (height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

/** Backward-compatible alias used by profile picture upload flows. */
export function fileToAvatarDataUrl(file) {
  return fileToImageDataUrl(file, { maxDimension: 400, quality: 0.82 });
}
