const mongoose = require("mongoose");

const dbConnection = async () => {
  try {
    dbcon = await mongoose.connect("mongodb+srv://iamakashchowdhury9547:lDKZ971LIKpno8Qg@cluster0.bv27yyi.mongodb.net/Assignment5");
    if (dbcon) {
      console.log("Database connected");
    }
  } catch (error) {
    console.log("Connection error",error);
    
  }
};

module.exports=dbConnection;