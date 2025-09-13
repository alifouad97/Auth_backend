const mongoose = require("mongoose");


// id generte auto
const UserSchema = new mongoose.Schema(
    {
    first_Name: {type: String, required: true},
    last_Name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
   }
, {timestamps: true})

module.exports = mongoose.model("User", UserSchema);

