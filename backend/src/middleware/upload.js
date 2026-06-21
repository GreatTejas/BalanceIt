import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../Config/cloudinary.js";

// Factory so we can point different routes at different Cloudinary folders
// without creating a separate multer instance file for each one.
function makeUploader(folder) {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 800, height: 800, crop: "limit" }],
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB cap
  });
}

// Existing default export — used by itemsRoutes.js, keeps that import working unchanged
const upload = makeUploader("balance-it/items");

// New uploader for user profile photos
export const uploadUserPhoto = makeUploader("balance-it/users");

export default upload;
