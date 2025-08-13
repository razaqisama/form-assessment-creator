import type { Optional, Sequelize } from 'sequelize';
import { DataTypes, Model } from 'sequelize';

export interface AnswerAttributes {
  id: string;
  sessionId: string;
  questionId: string;
  value: unknown | null;
  createdAt: Date;
  updatedAt: Date;
}

export type AnswerCreationAttributes = Optional<AnswerAttributes, 'id' | 'value' | 'createdAt' | 'updatedAt'>;

export class Answer extends Model<AnswerAttributes, AnswerCreationAttributes> implements AnswerAttributes {
  public id!: string;
  public sessionId!: string;
  public questionId!: string;
  public value!: unknown | null;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initAnswerModel(sequelize: Sequelize): typeof Answer {
  Answer.init(
    {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      sessionId: { type: DataTypes.UUID, allowNull: false },
      questionId: { type: DataTypes.UUID, allowNull: false },
      value: { type: DataTypes.JSONB, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { sequelize, tableName: 'answers', modelName: 'Answer' },
  );
  return Answer;
}
