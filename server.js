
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

// Allowed frontend origins.
// Add your Vercel website URL to CLIENT_ORIGIN in Render later.
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean)
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header and configured origins.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return callback(new Error("CORS origin not allowed"));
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

// Additional health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy"
  });
});

// Roboflow image detection route
app.post(
  "/api/detect",
  upload.single("image"),
  async (req, res) => {
    try {
      console.log("Image detection request received");

      if (!req.file) {
        return res.status(400).json({
          error: "Please upload an image."
        });
      }

      console.log("Uploaded image:", req.file.originalname);
      console.log("Image size:", req.file.size, "bytes");

      if (!process.env.ROBOFLOW_API_KEY) {
        console.error("Roboflow API key is missing");

        return res.status(500).json({
          error: "Roboflow API key is missing"
        });
      }

      const imageBase64 = req.file.buffer.toString("base64");

      console.log("Sending image to Roboflow...");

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

  if (err instanceof multer.MulterError) {
    return res.status(
      err.code === "LIMIT_FILE_SIZE" ? 413 : 400
    ).json({
      error: err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 10 MB or smaller."
        : err.message
    });
  }

  return res.status(500).json({
    error: err.message || "Internal server error"
  });
});

// Start backend
app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("ACCESS AI backend started");
  console.log(`Listening on port: ${PORT}`);
  console.log("CORS allowed origins:", allowedOrigins);
  console.log("-----------------------------------");
});
