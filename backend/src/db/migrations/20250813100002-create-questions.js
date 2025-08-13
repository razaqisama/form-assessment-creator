'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('questions', {
      id: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()')
      },
      assessmentId: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        references: { model: 'assessments', key: 'id' },
        onDelete: 'CASCADE',
      },
      slug: {
        type: Sequelize.DataTypes.STRING(128),
        allowNull: false,
      },
      type: {
        type: Sequelize.DataTypes.ENUM('text', 'select', 'likert'),
        allowNull: false,
      },
      label: {
        type: Sequelize.DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: Sequelize.DataTypes.TEXT,
        allowNull: true,
      },
      order: {
        type: Sequelize.DataTypes.INTEGER,
        allowNull: false,
      },
      metadata: {
        type: Sequelize.DataTypes.JSONB,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
    await queryInterface.addConstraint('questions', {
      fields: ['assessmentId', 'slug'],
      type: 'unique',
      name: 'questions_assessment_slug_unique'
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('questions');
  }
};
