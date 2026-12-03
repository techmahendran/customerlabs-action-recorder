import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import actionsRoutes from "./routes/actions.js";

const app = express();

// app.use(
//   cors({
//     origin: [
//       "http://localhost:3000",
//       "http://localhost:5173",
//     ],
//   })
// );

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

app.use("/api/actions", actionsRoutes);
const PORT = process.env.PORT || 5000;

// Connect database first, then start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
