const express = require("express");
const bcrypt = require("bcrypt");
const catalyst = require("zcatalyst-sdk-node");

const app = express();
const PORT = process.env.PORT || 9000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

// Route to hash password and store in data store
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    // Initialize Catalyst SDK
    const catalystApp = catalyst.initialize(req);

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get the data store table (replace 'Users' with your table name)
    const table = catalystApp.datastore().table("2317000000014954");

    // Insert the user data
    const rowData = {
      Email: email,
      Password: hashedPassword,
    };

    const insertedRow = await table.insertRow(rowData);

    res.json({
      success: true,
      message: "User registered successfully",
      data: {
        id: insertedRow.ROWID,
        email: email,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Registration failed",
      message: error.message,
    });
  }
});

// Route to get user by email
app.get("/user/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const catalystApp = catalyst.initialize(req);
    const table = catalystApp.datastore().table("Users");

    // Query to find user by email
    const rows = await table.getRows({
      criteria: `Email='${email}'`,
    });

    if (rows.length === 0) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.json({
      success: true,
      user: {
        id: rows[0].ROWID,
        email: rows[0].Email,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch user",
      message: error.message,
    });
  }
});

// Route to verify password
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    const catalystApp = catalyst.initialize(req);
    const table = catalystApp.datastore().table("Users");

    const rows = await table.getRows({
      criteria: `Email='${email}'`,
    });

    if (rows.length === 0) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.Password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.ROWID,
        email: user.Email,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Login failed",
      message: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
