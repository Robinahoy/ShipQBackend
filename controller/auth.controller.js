const userModel = require("../model/users");
const jwt = require("../utils/jwt");
const bcrypt = require("bcrypt");
require("dotenv").config();
const sendMail = require("../service/mailService");
const { set } = require("../config/mail.config");
const { findByUserId } = require("../model/notification");
const userService = require("../service/userService");

//Function to check the user login
const loginUser = async (req, res) => {
  
  const { email, password } = req.body;

  try {
    const user = await userModel.findByEmail(email);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Compare the password with the hashed password stored in DB
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid password" });
    }
    
  // Function to Fetch the user's default club and the role associated with it !
  const userDefaults = await userService.userDefaults(user.id);

  console.log('The user defaults are:',userDefaults);

    const token = jwt.signToken(
      {
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        clubId : userDefaults.clubId,
        roleId : userDefaults.role.id,
        provider: "Local", // Assuming local login
      },
      "10h"
    );

    return res.json({
      message: "User login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        clubId : userDefaults.clubId,
        roleId : userDefaults.role.id,
      },
      token: token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to create an new user
const signupUser = async (req, res) => {
  const { email, name, password, clubId, provider } = req.body;

  try {
    // Validate required fields
    if (!email || !password || !name || !clubId) {
      return res.status(400).json({ error: "Required fields are missing!" });
    }

    // Check if the user already exists
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: "User already exists!" }); // 409 = Conflict
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = await userModel.create({
      email,
      password: hashedPassword,
      name,
      clubId,
      provider : "Local",
    });
    
    // create settings
    const userSettings = await userModel.createUserSettings(newUser.id, clubId);

    // assign club default roles to user
    const userClubRole = await userModel.assignDefaultRoles(userSettings.userId, userSettings.defaultClubId)

    console.log("New user created:", newUser);

    //Generate JWT token
    const token = jwt.signToken(
      {
        userId: newUser.id,
        userEmail: newUser.email,
        userName: newUser.name,
        clubId : userSettings.defaultClubId,
        roleId : userClubRole.roleId,
        provider: newUser.provider,
      },
      "10h"
    );

    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      },
      token: token,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//Function to handle google Oauth callback
const handleGoogleOauthCallback = async (req, res) => {
  const user = req.user;
  let token;
  if (!user) {
    return res.status(500).json({ error: "Something went wrong !" });
  }

  //Check if the user already exists
  const existingUser = await userModel.findByEmail(user.email);

  if (existingUser) {
    console.log("The returned user data from db is :", existingUser);
    token = jwt.signToken(
      {
        userEmail: existingUser.email,
        userName: existingUser.name,
        provider: existingUser.provider,
      },
      "10h"
    );
    return res
      .status(200)
      .json({ message: "User successfully login", token: token });
  }

  const newUser = await userModel.create({
    email: user.email,
    name: user.name,
    provider: "Google",
  });
  token = jwt.signToken(
    {
      userEmail: newUser.email,
      userName: newUser.name,
      provider: newUser.provider,
    },
    "10h"
  );
  return res
    .status(200)
    .json({ message: "User successfully login", token: token });
};

// Function to handle forgot-password
const forgetPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Check whether the user exists in the DB
    const user = await userModel.findByEmail(email);

    if (!user) {
      return res.status(404).json({ error: "User not found!" });
    }

    // Generate temporary token (15-minute expiry)
    const tempToken = jwt.signToken(
      {
        userEmail: user.email,
        userName: user.name,
        provider: user.provider,
      },
      "15m"
    );

    console.log("The temp token is:", tempToken);

    // Static email content
    const htmlContent = `
      <h2>Reset Your Password</h2>
      <p>Hi ${user.name},</p>
      <p>We received a request to reset your password for your account.</p>
      <p>
        Click the link below to reset your password:<br/>
        <a href="https://yourdomain.com/reset-password?token=${tempToken}">Reset Password</a>
      </p>
      <p>If you didn’t request this, just ignore this email.</p>
      <p>Thanks,<br/>ShipQ Team</p>
    `;

    // Send the reset email
    await sendMail(
      process.env.APP_MAIL,
      user.email,
      "Reset password link - ShipQ",
      htmlContent
    );

    return res.json({
      message: `Reset link sent to ${user.email} successfully!`,
    });
  } catch (error) {
    console.error("Error in forgetPassword:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong. Please try again later." });
  }
};

//function to reset the password
const resetPassword = async (req, res) => {
  try {
    const decodedToken = await jwt.verifyToken(req);
    console.log("The decoded token is:", decodedToken);

    // 2. Get new password from request
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: "Password is required" });
    }

    // 3. Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Update the password in DB
    const updatedUser = await userModel.updatePasswordByEmail(
      decodedToken.userEmail,
      hashedPassword
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found or update failed" });
    }

    // 5. Respond with success
    return res.json({ message: "Password reset has been successful!" });
  } catch (error) {
    console.error("Error in resetPassword:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong. Please try again later." });
  }
};

module.exports = {
  loginUser,
  signupUser,
  handleGoogleOauthCallback,
  forgetPassword,
  resetPassword,
};

// Note : Have to change the reposne for login and signUp so that it should return userId, default clubId and then the roleId
