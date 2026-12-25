import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt), COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 };

/** Hasilnya tanpa tanda $ supaya aman ditulis di docker-compose dan variabel lingkungan. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `scrypt.${salt.toString("base64url")}.${(await derive(password, salt, 32, COST)).toString("base64url")}`;
}
export const isHash = (v) => /^scrypt\.[\w-]{22}\.[\w-]{43}$/.test(v ?? "");
export async function verifyPassword(password, hash) {
  const [, salt, key] = hash.split(".");
  return timingSafeEqual(await derive(password, Buffer.from(salt, "base64url"), 32, COST), Buffer.from(key, "base64url"));
}
