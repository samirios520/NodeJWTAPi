
import prisma from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async ({ name, email, password }) => {

    const existingUser = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    if (existingUser) {
        throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
        }
    });

    return user;
};


export const loginUser = async ({ email, password }) => {

    // 1. Find user by email
    const user = await prisma.user.findUnique({
        where: { email }
    });

    // 2. Check whether user exists
    if (!user) {
        throw new Error("Invalid email or password");
    }

    // 3. Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    // 4. Generate JWT token
    const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    // 5. Return safe user details and token
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    };
};
