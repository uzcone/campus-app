const Sequelize = require('sequelize');

module.exports = class Course extends Sequelize.Model {
  static init(sequelize) {
    return super.init({
      title: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      professor: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: '미정',
      },
      room: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: '미정',
      },
      credits: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 3,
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
      modelName: 'Course',
      tableName: 'courses',
      paranoid: false,
      charset: 'utf8mb4',
      collate: 'utf8mb4_general_ci',
    });
  }

  static associate(db) {
    db.Course.belongsToMany(db.User, { through: 'Enrollments', foreignKey: 'courseId', otherKey: 'userId' });
    db.Course.hasMany(db.Assignment, { foreignKey: 'CourseId', onDelete: 'CASCADE' });
    db.Course.hasMany(db.Review, { foreignKey: 'courseId', onDelete: 'CASCADE' });
  }
};