import { Model } from "sequelize";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize";
export declare class SecurityLevel extends Model<InferAttributes<SecurityLevel>, InferCreationAttributes<SecurityLevel>> {
    ID: CreationOptional<string>;
    Name: string;
    Details: string | null;
}
export default function initSecurityLevelModel(sequelize: Sequelize): typeof SecurityLevel;
//# sourceMappingURL=SecurityLevel.d.ts.map