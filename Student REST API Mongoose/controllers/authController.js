const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// POST /auth/register
const registerUser = async (req, res) => {
  try {
     if(req.body === undefined){
        return res.status(400).json({
            message: "Request body is required",
        });
    }

    let { name, email, password } = req.body;

    // 1. Validate input — what if name/email/password is missing?
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email,and password are required",
      });
    }

    if(typeof name !== "string")
      {
        return res.status(400).json({ message: "Name must be a string" });
  } // type check


    if(name.trim() === ""){
      return res.status(400).json({ message: "Name cannot be blank" });
    }// blank ya sirf spaces

    if(typeof password !== "string")
      {
        return res.status(400).json({ message: "password must be a string" });
  } // type check


    if(password.length < 8){
      return res.status(400).json({ message: "Password must contain at least 8 characters" });
    }// length check

    if(typeof email !== "string")
      {
        return res.status(400).json({ message: "email must be a string" });
  } // type check

  email = email.trim();
  email = email.toLowerCase();


    if(!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))){
      return res.status(400).json({ message: "Invalid email format" });
    }   // email ka basic shape

    // 2. Check existing email — User.findOne({ email })
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "This user already exist! try another email",
      });
    }



    // 3. Hash password — await bcrypt.hash(...)
    const hashedPassword = await bcrypt.hash(password, 8);
    // 4. Create + save user — new User({...}) then .save()
    //    OR User.create({...}) — look up the difference between these two
    name = name.trim();
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    // 5. Send response — what should the response body contain?
    //    (Hint: should it include the password hash? Think about it.)
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Registration failed",
    });
  }
};

// POST /auth/login
const loginUser = async (req, res) => {
  try {
     if(req.body === undefined){
        return res.status(400).json({
            message: "Request body is required",
        });
    }

    let { email, password } = req.body;

    // 1. Validate input — what if email/password is missing?
    if (!email || !password) {
      return res.status(400).json({
        message: "email,and password are required",
      });
    }

    if(typeof email !== "string")
      {
        return res.status(400).json({ message: "email must be a string" });
  } // type check

    if(typeof password !== "string")
      {
        return res.status(400).json({ message: "password must be a string" });
  } // type check

    // 2. Check existing email — User.findOne({ email })
    email = email.trim();
    email = email.toLowerCase();
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(401).json({
        message: "Authentication Failed!",
      });
    }

    // 1. Use await and assign the boolean result to a variable
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    // 2. Use the boolean in an if-check to handle the client response
    if (isPasswordValid) {
      const token = jwt.sign({ id: existingUser._id }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });
      res.status(200).json({
        message: "Login successful and token recived!",
        user: {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
        },
        token: token,
      });
    } else {
      // Handle the failure case for the client
      res.status(401).json({ message: "Authentication Failed!" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Login failed",
    });
  }
};

const getProfile = async (req, res) => {
  try {
    // 1. Find the user by the id the middleware gave you
    const currentUser = await User.findById(req.user.id);
    // 2. If no user came back -> 404, return
    if(!currentUser){
      return res.status(404).json({message :"User not found!"})
    }

    // 3. Send back { id, name, email } only
    res.status(200).json({
      message: "User Profile founded",
      user: {
        id: currentUser._id,
        name: currentUser.name,
        email: currentUser.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
};
