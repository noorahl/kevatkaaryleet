import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { addUser, findUserByUsername } from "./auth-model.js";
import "dotenv/config";

const postLogin = async (req, res) => {
  const user = await findUserByUsername(req.body.username);

  console.log(user);

  if (!user) {
    const newError = new Error("No user was found!");
    newError.status = 401;
    return next(newError);
  }

  const passwordMatch = await bcrypt.compare(
    req.body.password,
    user.password_hash,
  );

  if (!passwordMatch) {
    const newError = new Error("Password doesn't match");
    newError.status = 401;
    return next(newError);
  }

  const userWithNoPassword = {
    user_id: user.user_id,
    username: user.username,
    email: user.email,
  };

  const token = jwt.sign(userWithNoPassword, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });

  res.json({ user: userWithNoPassword, token });
};

const postUser = async (req, res) => {
  if (!req.body) {
    const error = new Error("No user data!");
    error.status = 400;
    return next(error);
  }

  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hashSync(password, 10);

  const userId = await addUser({
    username,
    email,
    password: hashedPassword,
  });

  if (userId.error) {
    return next(new Error(userId.error));
  }

  res.status(201).json({ message: "User added successfully", User: userId });
};

const postLogout = (req, res) => {
  res.json({ message: "Logout successfull!" });
};

export { postLogin, postLogout, postUser };
