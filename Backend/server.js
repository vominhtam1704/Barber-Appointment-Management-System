require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/config/database');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 7000;

async function startServer() {
    try {
        // Test database connection
        await sequelize.authenticate();
        logger.info('✓ Kết nối database thành công');

        // Sync models with database (don't drop tables in production)
        await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
        logger.info('✓ Đã sync models với database');

        // Start server
        app.listen(PORT, () => {
            logger.info(`
╔═══════════════════════════════════════════════╗
║   🚀 Server khởi động thành công!             ║
║   🌐 API: http://localhost:${PORT}            ║
║   📊 Database: ${process.env.DB_NAME}         ║
║   🔧 Environment: ${process.env.NODE_ENV}     ║
╚═══════════════════════════════════════════════╝
            `);
        });
    } catch (error) {
        logger.error('❌ Lỗi khởi động server:', {
            message: error.message,
            stack: error.stack
        });
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    logger.info('🛑 Nhận tín hiệu shutdown...');
    await sequelize.close();
    process.exit(0);
});

startServer();
