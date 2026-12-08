import multer from "multer";

/**
 * Storage configuration for uploaded images.
 */

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images");
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

/**
 * Multer middleware for image uploads.
 */

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      const error = new Error("Only images are allowed!");
      error.status = 400;
      cb(error, false);
    }
  },
});

export { upload };
