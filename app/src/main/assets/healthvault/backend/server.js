require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);

app.use(express.json());
app.use("/healthvault", express.static(path.join(__dirname, "..")));

app.get("/test-supabase", async (req, res) => {
  try {
    const { error } = await supabase
      .from("medications")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase test failed:", error.message);
      return res.status(500).json({
        connected: false,
        message: "Supabase request failed. Check the backend terminal."
      });
    }

    res.json({
      connected: true,
      message: "Supabase request succeeded!"
    });
  } catch (err) {
    console.error("Supabase test error:", err.message);
    res.status(500).json({
      connected: false,
      message: "Could not complete the Supabase request."
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "HealthVault backend is running!"
  });
});

app.listen(PORT, () => {
  console.log(`HealthVault backend running at http://localhost:${PORT}`);
});
