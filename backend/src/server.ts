import { buildApp } from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { User } from "./models/User";
import { hashPassword } from "./utils/hash";

const seedAdmin = async () => {
  const existing = await User.findOne({ email: env.adminEmail }).lean();
  if (existing) return;
  await User.create({
    name: env.adminName,
    email: env.adminEmail,
    password: await hashPassword(env.adminPassword),
    role: "admin",
  });
  console.log(`[seed] Admin created -> ${env.adminEmail}`);
};

const start = async () => {
  await connectDB();
  await seedAdmin();
  const app = buildApp();
  app.listen(env.port, () => {
    console.log(`[server] listening on http://localhost:${env.port}`);
    // ──────────────────────────────────────────────────────────────
    // DEFAULT ADMIN CREDENTIALS (for development only)
    //   email:    admin@spendwise.local (or env.ADMIN_EMAIL)
    //   password: ChangeMe@123          (or env.ADMIN_PASSWORD)
    // ──────────────────────────────────────────────────────────────
  });
};

start().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});
