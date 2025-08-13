import type { Optional, Sequelize } from 'sequelize';
import { DataTypes, Model } from 'sequelize';

export interface AssessmentAttributes {
  id: string;
  code: string;
  title: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type AssessmentCreationAttributes = Optional<AssessmentAttributes, 'id' | 'description' | 'isActive' | 'createdAt' | 'updatedAt'>;

export class Assessment extends Model<AssessmentAttributes, AssessmentCreationAttributes> implements AssessmentAttributes {
  public id!: string;
  public code!: string;
  public title!: string;
  public description!: string | null;
  public isActive!: boolean;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initAssessmentModel(sequelize: Sequelize): typeof Assessment {
  Assessment.init(
    {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      code: { type: DataTypes.STRING(64), allowNull: false, unique: true },
      title: { type: DataTypes.STRING(255), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { sequelize, tableName: 'assessments', modelName: 'Assessment' },
  );
  return Assessment;
}
