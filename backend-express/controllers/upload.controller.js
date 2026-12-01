import multer from "multer";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

// Store temporarily in memory instead of local disk
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!allowedTypes.includes(file.mimetype)) {
    const error = new Error("Upload a JPG, PNG, or WebP image");
    error.statusCode = 415;
    return cb(error);
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Image is required",
      });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      return res.status(500).json({
        message: "Cloudinary configuration is missing",
      });
    }

    const formData = new FormData();

    formData.append(
      "file",
      new Blob([req.file.buffer], {
        type: req.file.mimetype,
      }),
      req.file.originalname,
    );

    formData.append("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Cloudinary upload failed:", result);

      return res.status(500).json({
        message: "Image upload failed",
      });
    }

    return res.status(201).json({
      photo_url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload error:", error);

    return res.status(500).json({
      message: "Unable to upload image",
    });
  }
};
