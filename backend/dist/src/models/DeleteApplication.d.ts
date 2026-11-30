import { Model } from "sequelize";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize";
export declare class DeleteApplication extends Model<InferAttributes<DeleteApplication>, InferCreationAttributes<DeleteApplication>> {
    ID: CreationOptional<string>;
    UserID: string;
    AdminID: string | null;
    State: string;
    Reason: string | null;
    Requested: CreationOptional<Date>;
    Processed: Date | null;
}
export default function initDeleteApplicationModel(sequelize: Sequelize): typeof DeleteApplication;
//# sourceMappingURL=DeleteApplication.d.ts.map