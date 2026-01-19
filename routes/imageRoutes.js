const express = require("express");
const router = express.Router();
const authMiddlware = require("../middlware/authMiddlware");
const upload = require("../middlware/multer");
const { uploadImage, deleteImage } = require("../controller/imageController");

router.post("/upload", authMiddlware, upload.single("image"), uploadImage);
router.delete("/delete/:id",authMiddlware,deleteImage);

module.exports = router;
