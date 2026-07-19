const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Click = sequelize.define('Click', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  urlId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'url_id'
  },
  ipAddress: {
    type: DataTypes.STRING(45),
    field: 'ip_address'
  },
  userAgent: {
    type: DataTypes.TEXT,
    field: 'user_agent'
  },
  referrer: {
    type: DataTypes.TEXT,
    field: 'referrer'
  },
  clickedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'clicked_at'
  }
}, {
  tableName: 'clicks',
  timestamps: false
});

module.exports = Click;
