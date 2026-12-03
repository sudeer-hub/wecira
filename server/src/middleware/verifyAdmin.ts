import { Request, Response, NextFunction } from "express";
import { supabase } from "../lib/supabase";

export async function verifyAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user || data.user.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({
        success: false,
        message: "Admin access denied.",
      });
    }

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication.",
    });
  }
}
