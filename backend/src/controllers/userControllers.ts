import { Request, Response } from "express";
import {
  UserSignup,
  userType,
  UserSignin,
  userTypeSingin,
  UpdateUser,
} from "../model/zodModel";
import bcrypt from "bcrypt";
import { User } from "../model/invoiceModel";
import jwt from "jsonwebtoken";

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const body: userType = req.body;
    const { success } = UserSignup.safeParse(body);
    if (!success) {
      res.status(401).json({ msg: "Invalid Input!" });
      return;
    }

    const userExist = await User.findOne({
      fullName: body.fullName,
      email: body.email,
    });
    if (userExist) {
      res.status(409).json({ msg: "User Araedy Exist!" });
      return;
    }

    const hashPassword = await bcrypt.hash(body.password, 10);

    const newUser = await User.create({
      fullName: body.fullName,
      email: body.email,
      password: hashPassword,
      phoneNumber: body.phoneNumber,
    });
    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET as string
    );

    res.status(200).json({ msg: "Successfully Created!", token: token });
  } catch (error) {
    console.log(error);
  }
};

export const signin = async (req: Request, res: Response): Promise<void> => {
  try {
    const body: userTypeSingin = req.body;
    const { success } = UserSignin.safeParse(body);
    if (!success) {
      res.status(401).json({ msg: "Invalid Input!" });
      return;
    }

    const userExist = await User.findOne({ email: body.email });
    if (!userExist) {
      res.status(400).json({ msg: "User Don't Exist!" });
      return;
    }

    const verifyPassword = await bcrypt.compare(
      body.password,
      userExist.password
    );
    if (!verifyPassword) {
      res.status(401).json({ msg: "Invaild Password!" });
      return;
    }

    const token = jwt.sign(
      { userId: userExist._id },
      process.env.JWT_SECRET as string
    );

    res.status(200).json({ token: token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Internal Server Error" });
  }
};

export const update = async (req: Request, res: Response): Promise<void> => {
  try {
    const body: userType = req.body;
    const { success } = UpdateUser.safeParse(body);
    if (!success) {
      res.status(401).json({ msg: "Invalid Input!" });
      return;
    }

    const updateData: Partial<userType> = {
      fullName: body.fullName,
      email: body.email,
      phoneNumber: body.phoneNumber,
    };

    if (body.password) {
      updateData.password = await bcrypt.hash(body.password, 10);
    }

    const userId = req.userID;

    await User.findByIdAndUpdate(userId, updateData);
    res.status(200).json({ msg: "Upadted Successfully!" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Serevr Issue!" });
  }
};

export const getuser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userID;
    const user = await User.findById(userId);
    res.status(200).json({ user: user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Serevr Error!" });
  }
};
