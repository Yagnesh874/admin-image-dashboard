const cloudinary = require("../config/cloudinary");
const Image = require("../modal/ImageSchema");
const fs = require("fs");

const uploadImage = async (req, res) => {
  try {
    const { title } = req.body;

    if (!req.file || !title) {
      return res.status(400).json({ message: "Image and title required" });
    }

    const result = await cloudinary.uploader.upload(req.file.path);

    const image = await Image.create({
      title,
      imageUrl: result.secure_url,
      publicId: result.public_id,
      createdBy: req.admin._id,
    });

    fs.unlinkSync(req.file.path);

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      image,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in upload image  api",
      error,
    });
  }
};

const deleteImage = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    await cloudinary.uploader.destroy(image.publicId);
    await image.deleteOne();

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in delete image  api",
      error,
    });
  }
};



module.exports = {
  uploadImage,
  deleteImage
};
