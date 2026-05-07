const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing
  await prisma.payment.deleteMany()
  await prisma.invoiceItem.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.client.deleteMany()
  await prisma.user.deleteMany()

  // 1. Create User
  const password = await bcrypt.hash('password123', 12)
  const user = await prisma.user.create({
    data: {
      name: 'abdelkhalek ait baissa ',
      email: 'admin@fatora.com',
      password,
      businessName: 'مؤسسة الابتكار لتقنية المعلومات',
      vatNumber: '300012345600003',
      currency: 'SAR',
    }
  })
  console.log('✅ User created:', user.email)

  // 2. Create Clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        userId: user.id,
        name: 'شركة الأفق التجارية',
        phone: '0501234567',
        email: 'info@horizon.com',
        city: 'الرياض',
      }
    }),
    prisma.client.create({
      data: {
        userId: user.id,
        name: 'أحمد سالم',
        phone: '0559876543',
        city: 'جدة',
      }
    }),
    prisma.client.create({
      data: {
        userId: user.id,
        name: 'مؤسسة النهضة للتدريب',
        phone: '0541122334',
        email: 'contact@nahda.edu',
        city: 'الدمام',
      }
    })
  ])
  console.log('✅ Clients created')

  // 3. Create Invoices
  const today = new Date()
  const lastMonth = new Date(today)
  lastMonth.setMonth(today.getMonth() - 1)
  const nextWeek = new Date(today)
  nextWeek.setDate(today.getDate() + 7)
  const lastWeek = new Date(today)
  lastWeek.setDate(today.getDate() - 7)

  // Invoice 1: Paid (Last month)
  await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[0].id,
      invoiceNumber: 'INV-001',
      subtotal: 5000,
      vatAmount: 750,
      totalAmount: 5750,
      status: 'paid',
      dueDate: new Date(lastMonth.getTime() + 7 * 24 * 60 * 60 * 1000),
      createdAt: lastMonth,
      notes: 'شكرًا لتعاملكم معنا',
      items: {
        create: [
          { description: 'تصميم موقع تعريفي', quantity: 1, unitPrice: 3000, total: 3000 },
          { description: 'استضافة سنوية', quantity: 1, unitPrice: 2000, total: 2000 }
        ]
      },
      payment: {
        create: {
          amount: 5750,
          method: 'bank_transfer',
          paidAt: lastMonth
        }
      }
    }
  })

  // Invoice 2: Overdue (Last week)
  await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[1].id,
      invoiceNumber: 'INV-002',
      subtotal: 1200,
      vatAmount: 180,
      totalAmount: 1380,
      status: 'overdue',
      dueDate: lastWeek,
      createdAt: new Date(lastWeek.getTime() - 7 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          { description: 'صيانة أجهزة حاسب', quantity: 4, unitPrice: 300, total: 1200 }
        ]
      }
    }
  })

  // Invoice 3: Unpaid (Due next week)
  await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: clients[2].id,
      invoiceNumber: 'INV-003',
      subtotal: 8500,
      vatAmount: 1275,
      totalAmount: 9775,
      status: 'unpaid',
      dueDate: nextWeek,
      createdAt: today,
      notes: 'دفعة أولى لتطوير النظام',
      items: {
        create: [
          { description: 'تطوير تطبيق جوال', quantity: 1, unitPrice: 8500, total: 8500 }
        ]
      }
    }
  })

  console.log('✅ Invoices created')
  console.log('🎉 Seed completed successfully!')
  console.log('\nLogin credentials:')
  console.log('Email: admin@fatora.com')
  console.log('Password: password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
