import { Sequelize } from "sequelize";
declare const connect: () => Promise<void>;
declare const db: {
    Sequelize: typeof Sequelize;
    sequelize: Sequelize;
    users: typeof import("./models/User.ts").User;
    passwords: typeof import("./models/Password.ts").Password;
    securityQuestions: typeof import("./models/SecurityQuestion.ts").SecurityQuestion;
    securityAnswers: typeof import("./models/SecurityAnswer.ts").SecurityAnswer;
    securityLevels: typeof import("./models/SecurityLevel.ts").SecurityLevel;
    deleteApplications: typeof import("./models/DeleteApplication.ts").DeleteApplication;
};
declare const sync: () => Promise<void>;
export { db, sync, connect };
//# sourceMappingURL=db.d.ts.map