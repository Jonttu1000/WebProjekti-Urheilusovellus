import multer from 'multer';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 3 * 1024 * 1024, // Limit file size to 3MB
        files: 1, // Limit to 1 file
        fields: 10,
    },
});

export const uploadProductImage = upload.single('image');