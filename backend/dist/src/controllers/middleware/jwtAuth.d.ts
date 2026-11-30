import type { Request, Response, NextFunction } from "express";
declare const jwtAuth: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export default jwtAuth;
//# sourceMappingURL=jwtAuth.d.ts.map