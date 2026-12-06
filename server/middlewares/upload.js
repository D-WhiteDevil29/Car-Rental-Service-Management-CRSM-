const { GridFsStorage } = require('multer-gridfs-storage');
const multer = require('multer');
const path = require('path');

const storage = new GridFsStorage({
    url: "mongodb+srv://WhiteDevil:Devil@cluster0.slfssf4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0/CRSM",
    file: (req, file) => {
        return {
            bucketName: 'uploads', // Collection name in GridFS
            filename: `${Date.now()}-${file.originalname}`
        };
    }
});

const upload = multer({ storage });

module.exports = upload;
