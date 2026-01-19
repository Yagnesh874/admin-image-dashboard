const mongoose = require("mongoose");

const adminSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      unique: true,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    refreshToken: {
      type: String, // 👈 store refresh token
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Admin", adminSchema);
