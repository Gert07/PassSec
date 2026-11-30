import type { Request, Response, NextFunction } from "express";
declare const checkRequestBody: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export default checkRequestBody;
//# sourceMappingURL=checkRequestBody.d.ts.map