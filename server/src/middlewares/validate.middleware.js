import { ApiError } from "../utils/ApiError.js";

import { HTTP_STATUS }
    from "../constants/httpStatus.js";

export const validate = (schema, source = "body") => {

    return async (req, res, next) => {

        const result = await schema.safeParseAsync(
            req[source]
        );

        if (!result.success) {

            const errors = result.error.issues.map(
                (issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                })
            );

            return next(
                new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    "Request validation failed",
                    errors
                )
            );
        }

        req.validated = {
            ...req.validated,
            [source]: result.data
        };

        next();
    };
};