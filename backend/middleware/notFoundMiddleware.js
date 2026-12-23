const notFoundMiddleware = (req, _res, next) => {
    const error = new Error(`Route not found: ${req.method} ${req.path}`);
    error.statusCode = 404;
    error.code = "NOT_FOUND";
    next(error);
};

export default notFoundMiddleware;
