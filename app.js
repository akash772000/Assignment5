require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const app = express();
const database = require("./app/config/db");
const authRoute = require("./app/router/authRoute");
database();

//middleware
app.use(express.json());
app.use(cookieParser());

//authRoutes

app.use("/auth", authRoute);

//userRoute
const userRoute = require("./app/router/userRoute");
app.use("/users", userRoute);

//taskRoute
const taskRoutes = require("./app/router/taskRoute");
app.use("/tasks", taskRoutes);





const port = 3889;
app.listen(port, () => {
  console.log(`Server is runnig at ${port}`);
});
