
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDirectory = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const allowedTypes = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;
        cb(null, uniqueName);
    }
});

function fileFilter(req, file, cb) {
    if (!allowedTypes[file.mimetype]) {
        return cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }

    cb(null, true);
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 3
    }
});

// Verify actual file content after Multer saves it.
async function validateImageContent(req, res, next) {
    const uploadedFiles = req.files || [];

    try {
        const { fileTypeFromFile } = await import("file-type");

        for (const file of uploadedFiles) {
            const detectedType = await fileTypeFromFile(file.path);

            const expectedExtension = allowedTypes[file.mimetype];

            if (
                !detectedType ||
                detectedType.mime !== file.mimetype ||
                detectedType.ext !== expectedExtension.replace(".", "")
            ) {
                throw new Error("Invalid image content. Please upload a genuine JPG, PNG or WEBP image.");
            }
        }

        next();

    } catch (error) {
        for (const file of uploadedFiles) {
            try {
                await fs.promises.unlink(file.path);
            } catch (cleanupError) {
                console.error("File cleanup failed:", cleanupError.message);
            }
        }

        return res.status(400).json({
            message: error.message
        });
    }
}

module.exports = {
    upload,
    validateImageContent
};
