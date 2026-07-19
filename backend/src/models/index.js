const Url = require('./url.model');
const Click = require('./click.model');

// Define relationships
Url.hasMany(Click, {
  foreignKey: 'urlId',
  as: 'clicks',
  onDelete: 'CASCADE'
});

Click.belongsTo(Url, {
  foreignKey: 'urlId',
  as: 'url'
});

module.exports = {
  sequelize: require('../config/db'),
  Url,
  Click
};
