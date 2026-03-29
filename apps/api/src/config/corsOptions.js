import allowedOrigins from './allowedOrigins.js';

const corsOptions = {
    origin: (origin, callback) => {
        const isAllowedOrigin = !origin || allowedOrigins.some((allowedOrigin) => {
            if (allowedOrigin === '*') {
                return true;
            }

            if (allowedOrigin instanceof RegExp) {
                return allowedOrigin.test(origin);
            }

            return allowedOrigin === origin;
        });

        if (isAllowedOrigin) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    optionsSuccessStatus: 200
};

export default corsOptions;
