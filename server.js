
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Image upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

// CORS configuration for local development
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // and local Vite development servers.
      const isLocalOrigin =
        !origin ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

      if (isLocalOrigin) {
        callback(null, true);
      } else {
        console.error("Blocked CORS origin:", origin);
        callback(new Error("CORS origin not allowed"));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Parse JSON requests
app.use(express.json());

// Backend health check
app.get("/", (req, res) => {
  res.json({
    message: "ACCESS AI backend is running successfully!"
  });
});

// Roboflow image detection route
app.post(
  "/api/detect",
  upload.single("image"),
  async (req, res) => {
    try {
      console.log("Image detection request received");

      // Check uploaded image
      if (!req.file) {
        return res.status(400).json({
          error: "Please upload an image."
        });
      }

      console.log("Uploaded image:", req.file.originalname);
      console.log("Image size:", req.file.size, "bytes");

      // Check API key
      if (!process.env.ROBOFLOW_API_KEY) {
        console.error("Roboflow API key is missing");

        return res.status(500).json({
          error: "Roboflow API key is missing from .env"
        });
      }

      // Convert image to Base64
      const imageBase64 = req.file.buffer.toString("base64");

      console.log("Sending image to Roboflow...");

      // Send image to Roboflow
      const response = await fetch(
        "https://serverless.roboflow.com/bhavanas-workspace-3pdnz/workflows/access-ai-image-detection-1797172764000",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.ROBOFLOW_API_KEY}`
          },
          body: JSON.stringify({
            inputs: {
              image: {
                type: "base64",
                value: imageBase64
              }
            }
          })
        }
      );

      // Read response safely
      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        result = {
          message: responseText
        };
      }

      console.log("Roboflow status:", response.status);

      // Handle Roboflow errors
      if (!response.ok) {
        console.error("Roboflow error:", result);

        return res.status(502).json({
          error: "Roboflow request failed",
          upstreamStatus: response.status,
          details: result
        });
      }

      console.log("Image detection completed successfully");

      return res.status(200).json(result);

    } catch (error) {
      console.error("Detection error:", error);

      return res.status(500).json({
        error: "Image detection failed",
        details: error.message
      });
    }
  }
);

// Handle upload and other Express errors
app.use((err, req, res, next) => {
  console.error("Backend error:", err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    error: err.message || "Internal server error"
  });
});

// Start backend
app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("ACCESS AI backend started");
  console.log(`Backend URL: http://localhost:${PORT}`);
  console.log("CORS: Local development origins allowed");
  console.log("-----------------------------------");
});
