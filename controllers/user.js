import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/user.js";

const signToken = ({ email, id, name }) =>
  jwt.sign({ email, id, name }, process.env.SECRET_KEY, { expiresIn: "1h" });

export const signin = async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ message: "Invalid Credentials." });

  try {
    const existingUser = await User.findOne({ email });

    if (!existingUser)
      return res.status(404).json({ message: "User doesn't exist." });

    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password
    );

    if (!isPasswordCorrect)
      return res.status(400).json({ message: "Invalid Credentials." });

    const token = signToken({
      email: existingUser.email,
      id: existingUser._id.toString(),
      name: existingUser.name,
    });

    res.status(200).json({ result: existingUser, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// The client sends the Google access token, never the profile itself. The
// server checks with Google that the token is valid and was issued to this
// app, then reads the profile from Google.
export const googleSignin = async (req, res) => {
  const { accessToken } = req.body;

  if (typeof accessToken !== "string")
    return res.status(400).json({ message: "Invalid Google token." });

  try {
    const tokenInfo = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    const { aud } = await tokenInfo.json();

    if (!tokenInfo.ok || aud !== process.env.GOOGLE_CLIENT_ID)
      return res.status(401).json({ message: "Invalid Google token." });

    const userInfo = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!userInfo.ok)
      return res.status(401).json({ message: "Invalid Google token." });

    const { sub, email, name, picture } = await userInfo.json();
    const token = signToken({ email, id: sub, name });

    res.status(200).json({
      result: { _id: sub, email, name, picture },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const signup = async (req, res) => {
  const { email, password, confirmPassword, firstName, lastName } = req.body;

  if (
    [email, password, confirmPassword, firstName, lastName].some(
      (value) => typeof value !== "string" || !value.trim()
    )
  )
    return res.status(400).json({ message: "All fields are required." });

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser)
      return res.status(404).json({ message: "User already exists." });

    if (password !== confirmPassword)
      return res.status(400).json({ message: "Passwords don't match." });

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await User.create({
      email,
      password: hashedPassword,
      name: `${firstName} ${lastName}`,
    });

    const token = signToken({
      email: result.email,
      id: result._id.toString(),
      name: result.name,
    });

    res.status(200).json({ result, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
};
