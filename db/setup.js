import { readFile } from 'node:fs/promises';
import pool from './pool.js';

async function setup() {
    let client;

    try {
        client = await pool.connect();

        const schema = await readFile(
            new URL('./schema.sql', import.meta.url),
            'utf8'
        );

        const seed = await readFile(
            new URL('./seed.sql', import.meta.url),
            'utf8'
        );

        await client.query(schema);
        console.log('Database schema created successfully!');

        await client.query(seed);
        console.log('Seed data inserted successfully!');

        console.log('Database setup completed!');
    } catch (error) {
        if (client) {
            await client.query('ROLLBACK').catch(() => {});
        }

        console.error('Database setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (client) client.release();
        await pool.end();
    }
}

setup();