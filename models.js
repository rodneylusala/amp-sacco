const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  logging: false
});

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  account_number: DataTypes.STRING,
  password_hash: DataTypes.STRING,
  role: { type: DataTypes.STRING, defaultValue: 'member' }
}, { tableName: 'users', timestamps: false });

const Loan = sequelize.define('Loan', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: DataTypes.INTEGER,
  amount: DataTypes.DECIMAL(12,2),
  outstanding: DataTypes.DECIMAL(12,2),
  status: DataTypes.STRING,
  created_at: DataTypes.DATE
}, { tableName: 'loans', timestamps: false });

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: DataTypes.INTEGER,
  loanId: DataTypes.INTEGER,
  amount: DataTypes.DECIMAL(12,2),
  payment_date: DataTypes.DATE
}, { tableName: 'payments', timestamps: false });

User.hasMany(Loan, { foreignKey: 'userId' });
User.hasMany(Payment, { foreignKey: 'userId' });
Loan.hasMany(Payment, { foreignKey: 'loanId' });

module.exports = { sequelize, User, Loan, Payment };
