
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import auth from "./routes/auth.js";
import projects from "./routes/projects.js";
import tasks from "./routes/tasks.js";
import dashboard from "./routes/dashboard.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (_q, r) =>
  r.json({ status: "ok", app: "DevFlow" })
);

app.use("/api/auth", auth);
app.use("/api/projects", projects);
app.use("/api/tasks", tasks);
app.use("/api/dashboard", dashboard);

app.use((e, _q, r, _n) => {
  console.error(e);
  r.status(e.status || 500).json({
    message: e.message || "Server error"
  });
});

const startServer = async () => {
  await connectDB();

  app.listen(process.env.PORT || 5000, () => {
    console.log("DevFlow API ready");
  });
};

startServer();
