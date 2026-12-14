const Sequelize = require('sequelize');

module.exports = class User extends Sequelize.Model {
  static init(sequelize) {
    return super.init({
      id: {
        type: Sequelize.STRING(100),
        allowNull: false,
        primaryKey: true,
      },
      password: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      name: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
    }, {
      sequelize,
      timestamps: false,
      underscored: false,
      modelName: 'User',
      tableName: 'users',
      paranoid: false,
      charset: 'utf8mb4',
      collate: 'utf8mb4_general_ci',
    });
  }

  static associate(db) {
    db.User.belongsToMany(db.Course, { through: 'Enrollments', foreignKey: 'userId', otherKey: 'courseId' });
    db.User.hasMany(db.Review, { foreignKey: 'userId', sourceKey: 'id', onDelete: 'CASCADE' });
    db.User.hasMany(db.Assignment, { foreignKey: 'userId', sourceKey: 'id', onDelete: 'CASCADE' });
    db.User.hasMany(db.Activity, { foreignKey: 'userId', sourceKey: 'id', onDelete: 'CASCADE' });
    db.User.hasMany(db.Certificate, { foreignKey: 'userId', sourceKey: 'id', onDelete: 'CASCADE' });
  }
};