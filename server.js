require('dotenv').config()
const express = require("express");
const app = express();
const connectDB = require("./config/dbconn");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const PORT = process.env.PORT || 8080;
const corsOptions = require('./config/corsOptions');
const path = require("path");


connectDB();

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use("/",express.static(path.join(__dirname, 'public')));
app.use("/", require("./routes/root"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/users", require("./routes/userRoutes"));


// معالجة المسارات غير الموجودة (404)
app.use((req, res) => {
    if (req.accepts('html')) {
        res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
    } else if (req.accepts('json')) {
        res.json({ message: 'Page Not Found' });
    } else {
        res.type('txt').send('Page Not Found');
    }
});

mongoose.connection.once('open', () => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})
});
mongoose.connection.on('error', (err) => {
    console.log(err);
});
