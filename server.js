import 'dotenv/config';
import app from './app.js';
import pool from './db/pool.js';

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

function shutdown() {
    server.close(async () => {
        await pool.end();
        console.log('Database connection closed');
        process.exit(0);
    });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);