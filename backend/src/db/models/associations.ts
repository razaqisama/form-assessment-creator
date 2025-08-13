import type { Sequelize } from 'sequelize';

import { initAnswerModel } from './answer';
import { initAssessmentModel } from './assessment';
import { initAssessmentSessionModel } from './assessmentSession';
import { initQuestionModel } from './question';
import { initUserModel } from './user';

export function initModels(sequelize: Sequelize) {
  const User = initUserModel(sequelize);
  const Assessment = initAssessmentModel(sequelize);
  const Question = initQuestionModel(sequelize);
  const AssessmentSession = initAssessmentSessionModel(sequelize);
  const Answer = initAnswerModel(sequelize);

  Assessment.hasMany(Question, { foreignKey: 'assessmentId', as: 'questions' });
  Question.belongsTo(Assessment, { foreignKey: 'assessmentId', as: 'assessment' });

  Assessment.hasMany(AssessmentSession, { foreignKey: 'assessmentId', as: 'sessions' });
  AssessmentSession.belongsTo(Assessment, { foreignKey: 'assessmentId', as: 'assessment' });

  AssessmentSession.hasMany(Answer, { foreignKey: 'sessionId', as: 'answers' });
  Answer.belongsTo(AssessmentSession, { foreignKey: 'sessionId', as: 'session' });

  Question.hasMany(Answer, { foreignKey: 'questionId', as: 'answers' });
  Answer.belongsTo(Question, { foreignKey: 'questionId', as: 'question' });

  return { User, Assessment, Question, AssessmentSession, Answer };
}
