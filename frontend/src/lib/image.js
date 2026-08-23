const MAX_DIMENSION = 400;
const JPEG_QUALITY = 0.82;
const MAX_FILE_SIZE_MB = 8;

/**
 * Reads an image file selected from the device, downscales it to a
 * reasonable avatar size, and returns a compressed JPEG data URL that
 * can be stored directly as the user's profilePic.
 */
export function fileToAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided"));
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      reject(new Error(`Image must be smaller than ${MAX_FILE_SIZE_MB}MB`));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the selected file"));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("Could not load the selected image"));

      img.onload = () => {
        let { width, height } = img;

        if (width > height && width > MAX_DIMENSION) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else if (height > MAX_DIMENSION) {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
