const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const asyncHandler = require("express-async-handler");
const isAuthenticated = require("../middlewares/isAuthenticated");

//* -- Registration --
const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  //* validate
  if (!username || !email || !password) {
    res.status(400);
    throw new Error("Please fill all fields");
  }

  //* check if email is already taken
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("Email already taken");
  }

  //* hash the user password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  //* create the user
  const newUser = new User({
    username,
    password: hashedPassword,
    email,
    subscription: "Trial",
  });

  //* add the date the trial ends (3 days from now)
  newUser.trialExpires = new Date(
    new Date().getTime() + 3 * 24 * 60 * 60 * 1000,
  );

  //* save the new user
  await newUser.save();

  res.status(201).json({
    status: true,
    message: "Registration successful",
    user: { username, email },
  });
});

//* -- Login --
const login = asyncHandler(async (req, res) => {
  console.log("=== LOGIN HIT ===");
  console.log("Body:", req.body);
  console.log("JWT_SECRET:", process.env.JWT_SECRET);

  const { email, password } = req.body;

  const user = await User.findOne({ email });
  console.log("User found:", user);

  if (!user) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user?.password);
  console.log("Password match:", isMatch);

  if (!isMatch) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  console.log("Generating token...");
  const token = jwt.sign(
    { id: user?._id },
    process.env.JWT_SECRET, // ✅ back to env variable
    { expiresIn: "3d" },
  );
  console.log("Token generated:", token);

  //* set the token into cookie

  const isProd =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: process.env.CROSS_SITE_COOKIES === "true" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000, // 1day only
  });

  res.json({
    status: "success",
    _id: user?._id,
    message: "Login successful",
    username: user?.username,
    email: user?.email,
    token,
  });
});

//* -- Logout --
const logout = asyncHandler(async (req, res) => {
  res.cookie("token", "", { maxAge: 1 });
  res.status(200).json({ message: "Logged out successfully" });
});

const maskApiKey = (key) => {
  if (!key || typeof key !== "string") return "";
  const trimmed = key.trim();
  if (trimmed.length <= 8) return "****";
  return `${trimmed.slice(0, 5)}...${trimmed.slice(-4)}`;
};

const sanitizeUser = (userDoc) => {
  const userObj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  const rawKey = userObj.customApiKey || "";
  delete userObj.password;
  delete userObj.customApiKey;
  return {
    ...userObj,
    hasCustomApiKey: Boolean(rawKey),
    apiKeyPreview: maskApiKey(rawKey),
  };
};

//* == User Profile Controller ==
const userProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req?.user?.id)
    .select("-password")
    .populate("payments")
    .populate("history");

  if (user) {
    res.status(200).json({
      status: "success",
      user: sanitizeUser(user),
    });
  } else {
    res.status(404);
    throw new Error("user not found");
  }
});

//* == Update User Profile & API Key Settings ==
const updateUserProfile = asyncHandler(async (req, res) => {
  const {
    username,
    email,
    contactNumber,
    bio,
    profilePhoto,
    aiProvider,
    customApiKey,
    clearApiKey,
  } = req.body;

  const user = await User.findById(req?.user?.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (email && email.trim() !== user.email) {
    const emailTaken = await User.findOne({
      email: email.trim(),
      _id: { $ne: user._id },
    });
    if (emailTaken) {
      res.status(400);
      throw new Error("Email is already in use by another account");
    }
    user.email = email.trim();
  }

  if (typeof username === "string" && username.trim()) {
    user.username = username.trim();
  }
  if (typeof contactNumber === "string") {
    user.contactNumber = contactNumber.trim();
  }
  if (typeof bio === "string") {
    user.bio = bio.trim();
  }
  if (typeof profilePhoto === "string") {
    if (profilePhoto === "" || profilePhoto.startsWith("data:image/")) {
      user.profilePhoto = profilePhoto;
    } else {
      res.status(400);
      throw new Error("Invalid image format for profile photo");
    }
  }
  if (typeof aiProvider === "string" && aiProvider.trim()) {
    user.aiProvider = aiProvider.trim();
  }

  if (clearApiKey === true) {
    user.customApiKey = "";
  } else if (typeof customApiKey === "string" && customApiKey.trim()) {
    user.customApiKey = customApiKey.trim();
  }

  await user.save();

  const updatedUser = await User.findById(user._id)
    .select("-password")
    .populate("payments")
    .populate("history");

  res.status(200).json({
    status: "success",
    message: "Settings updated successfully",
    user: sanitizeUser(updatedUser),
  });
});

//* == Controller to check user authentication status ==
const checkAuth = asyncHandler(async(req, res)=>{
  const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
  if(decoded){
    res.json({
      isAuthenticated: true,
    });
  }
  else{
        res.json({
      isAuthenticated: false,
    });
  }

});

module.exports = { register, login, logout, userProfile, updateUserProfile, checkAuth };
