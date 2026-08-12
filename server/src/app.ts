import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import authRoutes from "./routes/authRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import pasienRoutes from "./routes/pasienRoutes";
import poliRoutes from "./routes/poliRoutes";
import tenagaMedisRoutes from "./routes/tenagaMedisRoutes";
import obatRoutes from "./routes/obatRoutes";
import diagnosisRoutes from "./routes/diagnosisRoutes";
import tindakanRoutes from "./routes/tindakanRoutes";
import kunjunganRoutes from "./routes/kunjunganRoutes";
import antreanRoutes from "./routes/antreanRoutes";
import pemeriksaanRoutes from "./routes/pemeriksaanRoutes";
import resepRoutes from "./routes/resepRoutes";
import laboratoriumRoutes from "./routes/laboratoriumRoutes";
import laporanRoutes from "./routes/laporanRoutes";
import adminRoutes from "./routes/adminRoutes";
import { notFound, errorHandler } from "./middleware/errorHandler";

const app: Application = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true, message: "EPUSKESMAS API sehat", data: { status: "UP" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/pasien", pasienRoutes);
app.use("/api/poli", poliRoutes);
app.use("/api/tenaga-medis", tenagaMedisRoutes);
app.use("/api/obat", obatRoutes);
app.use("/api/diagnosis", diagnosisRoutes);
app.use("/api/tindakan", tindakanRoutes);
app.use("/api/kunjungan", kunjunganRoutes);
app.use("/api/antrean", antreanRoutes);
app.use("/api/pemeriksaan", pemeriksaanRoutes);
app.use("/api/resep", resepRoutes);
app.use("/api/laboratorium", laboratoriumRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
