'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [assessment] = await queryInterface.bulkInsert('assessments', [
      {
        id: queryInterface.sequelize.literal('gen_random_uuid()'),
        code: 'demo',
        title: 'Demo Assessment',
        description: 'Sample assessment with various question types',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], { returning: ['id'] });

    // Get inserted assessment id
    let assessmentId;
    if (assessment && assessment.id) {
      assessmentId = assessment.id;
    } else {
      const row = await queryInterface.sequelize.query("SELECT id FROM assessments WHERE code = 'demo' LIMIT 1", { type: Sequelize.QueryTypes.SELECT });
      assessmentId = row[0].id;
    }

    await queryInterface.bulkInsert('questions', [
      {
        id: queryInterface.sequelize.literal('gen_random_uuid()'),
        assessmentId,
        slug: 'your-name',
        type: 'text',
        label: 'What is your name?',
        description: null,
        order: 1,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: queryInterface.sequelize.literal('gen_random_uuid()'),
        assessmentId,
        slug: 'favorite-color',
        type: 'select',
        label: 'Choose your favorite color',
        description: null,
        order: 2,
        metadata: JSON.stringify({ type: 'select', config: { options: [
          { value: 'red', label: 'Red' },
          { value: 'green', label: 'Green' },
          { value: 'blue', label: 'Blue' }
        ] } }),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: queryInterface.sequelize.literal('gen_random_uuid()'),
        assessmentId,
        slug: 'satisfaction',
        type: 'likert',
        label: 'How satisfied are you with our product?',
        description: null,
        order: 3,
        metadata: JSON.stringify({ type: 'likert', config: { scale: [1,2,3,4,5], labels: {1:'Very unhappy', 5:'Very happy'} } }),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('questions', { }, {});
    await queryInterface.bulkDelete('assessments', { code: 'demo' }, {});
  }
};
