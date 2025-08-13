'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('assessment_sessions', {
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
      respondentId: {
        type: Sequelize.DataTypes.STRING(128),
        allowNull: true,
      },
      status: {
        type: Sequelize.DataTypes.ENUM('in_progress', 'submitted'),
        allowNull: false,
        defaultValue: 'in_progress',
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

    await queryInterface.createTable('answers', {
      id: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()')
      },
      sessionId: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        references: { model: 'assessment_sessions', key: 'id' },
        onDelete: 'CASCADE',
      },
      questionId: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        references: { model: 'questions', key: 'id' },
        onDelete: 'CASCADE',
      },
      value: {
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

    await queryInterface.addConstraint('answers', {
      fields: ['sessionId', 'questionId'],
      type: 'unique',
      name: 'answers_session_question_unique'
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('answers');
    await queryInterface.dropTable('assessment_sessions');
  }
};
