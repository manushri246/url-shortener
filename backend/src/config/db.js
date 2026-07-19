const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'url_shortener',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'manu@123',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false, // Set to console.log to output SQL queries
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      underscored: true, // Use snake_case in tables as specified
      timestamps: true
    }
  }
);

module.exports = sequelize;
