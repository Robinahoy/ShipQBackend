const path = require('path');
const fs = require('fs');

const storeFile = (file) => {
    // Ensure upload directory exists
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

    // Construct file path
    const filePath = path.join(uploadDir, file.originalname);

    // Move or copy the uploaded file (from multer's temp location)
    fs.renameSync(file.path, filePath);

    return filePath; // This will be your videoUrl
};


module.exports = storeFile; // ✅ or { storeFile } if you want named export
