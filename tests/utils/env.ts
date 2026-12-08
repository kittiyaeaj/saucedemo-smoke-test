// อ่านค่าจาก env ถ้าไม่มี ให้ fail ทันทีพร้อมบอกว่าขาดตัวไหน
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env variable: ${name}. Copy .env.example to .env and fill in the values.`);
  }
  return value;
}