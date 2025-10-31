const { sequelize, User, Loan, Payment } = require('./models');
const bcrypt = require('bcrypt');

async function seed(){
  await sequelize.sync({ force: true });

  const adminPass = await bcrypt.hash('AdminPass123', 10);
  const memberPass = await bcrypt.hash('Password123', 10);

  const admin = await User.create({ name: 'Admin User', email: 'admin@amp.com', account_number: 'ADM001', password_hash: adminPass, role: 'admin' });
  const member = await User.create({ name: 'Test Member', email: 'member@amp.com', account_number: 'AC12345', password_hash: memberPass, role: 'member' });

  const loan = await Loan.create({ userId: member.id, amount: 50000.00, outstanding: 30000.00, status: 'active', created_at: new Date() });
  await Payment.create({ userId: member.id, loanId: loan.id, amount: 20000.00, payment_date: new Date() });

  console.log('seeded');
  process.exit();
}
seed();
