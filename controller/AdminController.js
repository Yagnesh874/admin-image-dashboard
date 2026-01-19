const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AdminSchema = require("../modal/AdminSchema");

const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const existingAdmin = await AdminSchema.findOne({ email });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await AdminSchema.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      messsage: "Admin registered successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in register admin api",
      error,
    });
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    const admin = await AdminSchema.findOne({ email });

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const accessToken = jwt.sign(
      { adminId: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: "20m" },
    );

    const refreshToken = jwt.sign(
      { adminId: admin._id },
      process.env.REFRESH_SECRET,
      { expiresIn: "10d" },
    );

    admin.refreshToken = refreshToken;

    await admin.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production (https)
      sameSite: "strict",
      maxAge: 10 * 24 * 60 * 60 * 1000, // 10 days
    });

    res.status(200).json({
      success: true,
      message: "Login successfully",
      accessToken,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in login admin api",
      error,
    });
  }
};

const refreshAccessToken = async (req, res) => {
  try {
    const  refreshToken  = req.cookies.refreshToken;

    console.log(refreshToken);
    

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token required",
      });
    }

    const admin = await AdminSchema.findOne({ refreshToken });
    if (!admin) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, decoded) => {
      if (err) return res.status(403).json({ message: "Token expired" });

      const newAccessToken = jwt.sign(
        { adminId: decoded.adminId },
        process.env.JWT_SECRET,
        { expiresIn: "15m" },
      );

      res.json({ accessToken: newAccessToken });
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in refresh admin api",
      error,
    });
  }
};

const logoutAdmin = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await AdminSchema.findOneAndUpdate(
        { refreshToken },
        { refreshToken: null },
      );
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
      secure: false, // true in production
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Error in logout admin api",
      error,
    });
  }
};


module.exports = {
  registerAdmin,
  loginAdmin,
  refreshAccessToken,
  logoutAdmin
};
