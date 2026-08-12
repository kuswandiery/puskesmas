import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import {
  listUsers,
  createUser,
  updateUser,
  resetPassword,
  deleteUser,
} from "../controllers/userController";
import { getSettings, updateSettings } from "../controllers/settingsController";
import { listAuditLogs } from "../controllers/auditLogController";
import {
  listNotifications,
  markAllRead,
  markRead,
} from "../controllers/notificationController";

const router = Router();

router.use(authenticate);

// Pengguna — ADMIN saja
router.get("/users", authorize("ADMIN"), listUsers);
router.post("/users", authorize("ADMIN"), createUser);
router.put("/users/:id", authorize("ADMIN"), updateUser);
router.put("/users/:id/reset-password", authorize("ADMIN"), resetPassword);
router.delete("/users/:id", authorize("ADMIN"), deleteUser);

// Pengaturan — ADMIN
router.get("/settings", authorize("ADMIN"), getSettings);
router.put("/settings", authorize("ADMIN"), updateSettings);

// Audit log — ADMIN & KEPALA
router.get("/audit-logs", authorize("ADMIN", "KEPALA_PUSKESMAS"), listAuditLogs);

// Notifikasi — semua user terautentikasi
router.get("/notifications", listNotifications);
router.put("/notifications/read-all", markAllRead);
router.put("/notifications/:id/read", markRead);

export default router;
