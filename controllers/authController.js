
import { z } from "zod";
import { registerUser, loginUser } from "../services/authService.js";



export const register = async (req, res) => {
 console.log("REQUEST BODY:", req.body);
    try {

        // Validate request body
        const schema = z.object({
            name: z.string().trim().min(2, "Name must contain at least 2 characters"),
            email: z.string().trim().email("Invalid email address"),
            password: z.string().min(8, "Password must contain at least 8 characters")
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        // Extract validated data
        const { name, email, password } = validation.data;

        // Call service
        const user = await registerUser({
            name,
            email: email.toLowerCase(),
            password
        });

        // Send success response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });

    } catch (error) {

        console.error("Register error:", error);

        if (error.message === "Email already registered" || error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



export const login = async (req, res) => {
    try {
        // 1. Validate request body
        const schema = z.object({
            email: z.string().trim().email("Invalid email address"),
            password: z.string().min(8, "Password must contain at least 8 characters")
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        // 2. Extract validated data
        const { email, password } = validation.data;

        // 3. Call login service
        const result = await loginUser({
            email: email.toLowerCase(),
            password
        });

        // 4. Send successful response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {
        console.error("Login error:", error);

        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
