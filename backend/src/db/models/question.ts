import type { QuestionMetadata } from '@app/shared/dist/index';
import type { Optional, Sequelize } from 'sequelize';
import { DataTypes, Model } from 'sequelize';

export type QuestionType = 'text' | 'select' | 'likert';

export interface QuestionAttributes {
  id: string;
  assessmentId: string;
  slug: string;
  type: QuestionType;
  label: string;
  description: string | null;
  order: number;
  metadata: QuestionMetadata | null;
  createdAt: Date;
  updatedAt: Date;
}

export type QuestionCreationAttributes = Optional<QuestionAttributes, 'id' | 'description' | 'metadata' | 'createdAt' | 'updatedAt'>;

export class Question extends Model<QuestionAttributes, QuestionCreationAttributes> implements QuestionAttributes {
  public id!: string;
  public assessmentId!: string;
  public slug!: string;
  public type!: QuestionType;
  public label!: string;
  public description!: string | null;
  public order!: number;
  public metadata!: QuestionMetadata | null;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initQuestionModel(sequelize: Sequelize): typeof Question {
  Question.init(
    {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      assessmentId: { type: DataTypes.UUID, allowNull: false },
      slug: { type: DataTypes.STRING(128), allowNull: false },
      type: { type: DataTypes.ENUM('text', 'select', 'likert'), allowNull: false },
      label: { type: DataTypes.STRING(255), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      order: { type: DataTypes.INTEGER, allowNull: false },
      metadata: { type: DataTypes.JSONB, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { sequelize, tableName: 'questions', modelName: 'Question' },
  );
  return Question;
}
