import type { Optional, Sequelize } from 'sequelize';
import { DataTypes, Model } from 'sequelize';

export type AssessmentSessionStatus = 'in_progress' | 'submitted';

export interface AssessmentSessionAttributes {
  id: string;
  assessmentId: string;
  respondentId: string | null;
  status: AssessmentSessionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type AssessmentSessionCreationAttributes = Optional<AssessmentSessionAttributes, 'id' | 'respondentId' | 'status' | 'createdAt' | 'updatedAt'>;

export class AssessmentSession extends Model<AssessmentSessionAttributes, AssessmentSessionCreationAttributes> implements AssessmentSessionAttributes {
  public id!: string;
  public assessmentId!: string;
  public respondentId!: string | null;
  public status!: AssessmentSessionStatus;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initAssessmentSessionModel(sequelize: Sequelize): typeof AssessmentSession {
  AssessmentSession.init(
    {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      assessmentId: { type: DataTypes.UUID, allowNull: false },
      respondentId: { type: DataTypes.STRING(128), allowNull: true },
      status: { type: DataTypes.ENUM('in_progress', 'submitted'), allowNull: false, defaultValue: 'in_progress' },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { sequelize, tableName: 'assessment_sessions', modelName: 'AssessmentSession' },
  );
  return AssessmentSession;
}
