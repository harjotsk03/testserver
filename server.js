const express = require("express");
const bcrypt = require("bcrypt");

const app = express();
const PORT = process.env.PORT || 9000;

// Middleware to parse JSON bodies
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

// Route to hash password
app.post("/hash-password", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    // Hash the password with salt rounds of 10
    const hashedPassword = await bcrypt.hash(password, 10);

    res.json({
      email: email,
      password: password,
      hashedPassword: hashedPassword,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to hash password",
      message: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
