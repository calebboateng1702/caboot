import "dotenv/config";
import { db } from "@/lib/db";

// Usage: npm run make-admin -- someone@example.com
const email = process.argv[2]?.trim().toLowerCase();
const { count } = email ? await db.user.updateMany({ where: { email }, data: { isPlatformAdmin: true } }) : { count: 0 };
if (count) await db.auditLog.create({ data: { action: "user.make-admin", resourceType: "User", resourceId: email! } });
console.log(count ? `${email} is now an administrator.` : "No account found with that email.");
await db.$disconnect();
