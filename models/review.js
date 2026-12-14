const Sequelize = require('sequelize');

module.exports = class Review extends Sequelize.Model {
  static init(sequelize) {
    return super.init({
      rating: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 5,
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      semester: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: '2026-2',
      },
    }, {
      sequelize,
      timestamps: true,
      underscored: false,
      modelName: 'Review',
      tableName: 'reviews',
      paranoid: false,
      charset: 'utf8mb4',
      collate: 'utf8mb4_general_ci',
    });
  }

  static associate(db) {
    db.Review.belongsTo(db.User, { foreignKey: 'userId', targetKey: 'id' });
    db.Review.belongsTo(db.Course, { foreignKey: 'courseId' });
  }
};