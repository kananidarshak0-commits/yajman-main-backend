const app = require('./app');
const { env, connectDB } = require('./config');
const logger = require('./utils/logger');

const startServer = async () => {
    try {
        // Connect to Database
        await connectDB();

        const PORT = env.PORT || 4000;
        app.listen(PORT, () => {
            logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${PORT}`);
        });
    } catch (error) {
        logger.error('Failed to start server', error);
        process.exit(1);
    }
};

startServer();
