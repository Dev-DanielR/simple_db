import { DBPool } from './index.js';
import pg from 'pg';

async function connect(name) {
    return DBPool.add(PG, name, config => {
        const pool = new pg.Pool({
            host     : config.HOST,
            port     : parseInt(config.PORT),
            database : config.DB,
            user     : config.USER,
            password : config.PASS
        });

        return {
            pool,
            checkFn      : async() => await _query(pool, 'SELECT 1'),
            disconnectFn : async() => await pool.end()
        }
    });
}

async function disconnect(name) {
    await DBPool.rem(name);
}

function _query(pool, sql, params = {}) {
    const keys   = Object.keys(params);
    const values = keys.map(k => params[k]);

    let parsed = sql;
    keys.forEach((k, i) => {
        const safeKey = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex   = new RegExp(`@${safeKey}\\b`, 'g');
        parsed = parsed.replace(regex, `$${i + 1}`);
    });
    return pool.query(parsed, values);
}

async function query(pool, sql, params = {}) {
    const result = await _query(pool, sql, params);
    return { total: result.rowCount, data: result.rows };
}

async function queryOne(pool, sql, params = {}) {
    const result = await _query(pool, sql, params);
    return result.rows[0] ?? null;
}

export const PG = {
    engine: 'PG',
    connect,
    disconnect,
    query,
    queryOne
};