import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import { nanoid } from "nanoid";
import Url from "./models/Url.js";

console.log("MONGO_URI =", process.env.MONGO_URI);

const app = express();
const PORT = process.env.PORT || 1234;

app.use(express.json());
app.use(express.static("public"));

if (!process.env.MONGO_URI) {
  console.log("ERROR: MONGO_URI not found in .env file");
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((err) => {
    console.error("MongoDB Error:", err.message);
  });

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/public/index.html");
});

app.post("/shorten", async (req, res) => {
  try {
    const { longUrl } = req.body;

    if (!longUrl) {
      return res.status(400).json({
        msg: "Please provide a URL"
      });
    }

    const shortCode = nanoid(6);

    await Url.create({
      shortCode,
      longUrl
    });

    res.status(201).json({
      shortUrl: `http://localhost:${PORT}/url/${shortCode}`
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      msg: error.message
    });
  }
});

app.get("/url/:code", async (req, res) => {
  try {
    const url = await Url.findOne({
      shortCode: req.params.code
    });

    if (!url) {
      return res.status(404).json({
        msg: "URL Not Found"
      });
    }

    res.redirect(url.longUrl);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      msg: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});