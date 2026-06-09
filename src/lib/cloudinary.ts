// src/lib/cloudinary.ts
import { v2 as cloudinary } from "cloudinary";

let cloudinaryInitialized = false;

export function getCloudinary() {
  if (!cloudinaryInitialized) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET is missing. Check setting credentials."
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });

    cloudinaryInitialized = true;
  }
  return cloudinary;
}

/**
 * Upload an image buffer or base64 stream onto Cloudinary premium CDN.
 */
export async function uploadImageToCloudinary(
  fileStr: string,
  folder = "neelu_vora_fashion"
): Promise<{ url: string; publicId: string }> {
  const cld = getCloudinary();
  try {
    const uploadResponse = await cld.uploader.upload(fileStr, {
      folder,
      resource_type: "auto",
    });
    return {
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
    };
  } catch (err: any) {
    console.error("Cloudinary upload failure:", err);
    throw new Error(`Media upload failed: ${err.message}`);
  }
}
