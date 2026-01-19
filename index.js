require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const imageRoutes = require("./routes/imageRoutes");
const app = express();

connectDB();

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));


app.use("/api/admin", adminRoutes);
app.use("/api/image",imageRoutes);


const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`The server is running at ${PORT}`);
});
