import "dotenv/config";
import express from "express";
import cors from "cors";
import { supabase } from "./lib/supabase";
import adminRoutes from "./routes/adminRoutes";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
}));
app.use(express.json({ limit: "10kb" }));

app.get("/", (_req, res) => {
  res.json({ message: "WECIRA Backend is running successfully!" });
});

app.post("/api/enquiries", async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body ?? {};

    if (
      typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255 ||
      (phone !== undefined && (typeof phone !== "string" || phone.length > 20)) ||
      typeof service !== "string" || !service.trim() || service.length > 100 ||
      typeof message !== "string" || !message.trim() || message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid enquiry details.",
      });
    }

    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: typeof phone === "string" ? phone.trim() || null : null,
        service: service.trim(),
        message: message.trim(),
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Enquiry database error:", error.message);
      return res.status(500).json({
        success: false,
        message: "Unable to save your enquiry right now.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully!",
      enquiry: data,
    });
  } catch (error) {
    console.error("Enquiry API error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});

app.use("/api/admin", adminRoutes);

app.listen(PORT, () => {
  console.log(`WECIRA server running on port ${PORT}`);
});

