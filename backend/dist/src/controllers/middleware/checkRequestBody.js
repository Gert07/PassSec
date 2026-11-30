const checkRequestBody = (req, res, next) => {
    if (req.body === undefined) {
        return res.status(400).json({ error: "Request body not found" });
    }
    next();
};
export default checkRequestBody;
//# sourceMappingURL=checkRequestBody.js.map