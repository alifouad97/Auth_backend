const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


const register = async (req, res) => {
    const {first_Name, last_Name, email, password} = req.body;
      if(!first_Name || !last_Name || !email || !password){
        return res.status(400).json({message: "All fields are required"});
    }
    const foundUser = await User.findOne({email}).exec();
    if(foundUser){
        return res.status(401).json({message: "User already exists"});
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({first_Name, last_Name, email, password: hashedPassword});
    const token = jwt.sign(
        {
            UserInfo: {
                id: user._id,
                first_Name: user.first_Name,
                last_Name: user.last_Name,
                email: user.email,
            }
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' }
    );
const refreshToken = jwt.sign({
    UserInfo: {
        id: user._id,
    }
}, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

res.cookie("jwt", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    maxAge: 7 * 24 * 60 * 60 * 1000
})

 res.json({token, first_Name:user.first_Name, last_Name:user.last_Name, email:user.email});

    if(user){
        return res.status(201).json({message: "User created successfully"});
    }
};

const login = async (req, res) => {
    const { email, password} = req.body;
      if(!email || !password){
        return res.status(400).json({message: "All fields are required"});
    }
    const foundUser = await User.findOne({email}).exec();
    if(!foundUser){
        return res.status(401).json({message: "User does not exist"});
    }
    
    const match = await bcrypt.compare(password, foundUser.password);

    if(!match){
        return res.status(401).json({message: "wrong password"});
    }

    
    const token = jwt.sign(
        {
            UserInfo: {
                id: foundUser._id,
                
            }
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' }
    );
const refreshToken = jwt.sign({
    UserInfo: {
        id: foundUser._id,
    }
}, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

res.cookie("jwt", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    maxAge: 7 * 24 * 60 * 60 * 1000
})

 res.json({token, email:foundUser.email});

    if(foundUser){
        return res.status(201).json({message: "login successfully"});
    }
};

const refresh = async (req, res) => {
    const cookies = req.cookies;
    if(!cookies?.jwt){
        return res.status(401).json({message: "Unauthorized"});
    }
    const refreshToken = cookies.jwt;
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, async(err, decoded) =>{
        if(err){
            return res.status(403).json({message: "forbidden"});
        }
        const foundUser = await User.findOne({id: decoded.UserInfo.id}).exec();
        if(!foundUser){
            return res.status(401).json({message: "Unauthorized"});
        }
         const accessToken = jwt.sign(
            {
                UserInfo: {
                    id: foundUser._id,
                    
                }
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );
    
        res.json({accessToken});
    })
}

const logout = (req, res) =>{
 const cookies = req.cookies;
 if(!cookies?.jwt){
    return res.status(204).json({message: "No cookie found"});
 }
 res.clearCookie("jwt", {
    httpOnly: true,
    secure: true,
    sameSite: "None",
   
 })
 res.json({message: "User logged out successfully"});
}

module.exports = {register, login, refresh, logout};