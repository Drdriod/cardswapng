import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ── Admin user ────────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@cardswapng.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456'
  const adminName = process.env.ADMIN_NAME || 'CardSwap Admin'

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } })

  if (!existing) {
    const hashed = await bcrypt.hash(adminPassword, 12)
    await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        password: hashed,
        role: 'ADMIN',
        isVerified: true,
      },
    })
    console.log(`✅ Admin created: ${adminEmail}`)
  } else {
    console.log(`ℹ️  Admin already exists: ${adminEmail}`)
  }

  // ── Default rates ─────────────────────────────────────────────────────────
  const defaultRates = [
    { cardType: 'amazon',    rate: 0.82 },
    { cardType: 'itunes',    rate: 0.79 },
    { cardType: 'steam',     rate: 0.76 },
    { cardType: 'google',    rate: 0.77 },
    { cardType: 'visa',      rate: 0.80 },
    { cardType: 'nordstrom', rate: 0.75 },
  ]

  for (const r of defaultRates) {
    await prisma.rate.upsert({
      where: { cardType: r.cardType },
      update: {},
      create: { cardType: r.cardType, rate: r.rate, isActive: true, updatedAt: new Date() },
    })
    console.log(`✅ Rate set: ${r.cardType} → ${r.rate * 100}%`)
  }

  console.log('\n🎉 Seed complete!')
  console.log(`\n📋 Admin login:\n   Email:    ${adminEmail}\n   Password: ${adminPassword}\n`)
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
