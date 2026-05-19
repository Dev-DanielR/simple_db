import { DBPool } from './index.js';
import mssql from 'mssql';

async function connect(name) {
    return DBPool.add(MSSQL, name, async config => {
        const pool = new mssql.ConnectionPool({
            server   : config.HOST,
            port     : parseInt(config.PORT),
            database : config.DB,
            user     : config.USER,
            password : config.PASS,
            options  : {
                encrypt: true,
                trustServerCertificate: true
            }
        });

        return {
            pool,
            checkFn      : async() => await _query(pool, 'SELECT 1'),
            disconnectFn : async() => await pool.close()
        }
    });
}

async function disconnect(name) {
    await DBPool.rem(name);
}

async function _query(pool, sql, params = {}) {
    await pool.connect();
    const request = await pool.request();
    for (const [key, value] of Object.entries(params)) {
        request.input(key, value);
    }
    return await request.query(sql);
}

async function query(pool, sql, params = {}) {
    const result = await _query(pool, sql, params);
    return { total: result.rowsAffected[0], data: result.recordset };
}

async function queryOne(pool, sql, params = {}) {
    const result = await _query(pool, sql, params);
    return result.recordset[0] ?? null;
}

export const MSSQL = {
    engine: 'MSSQL',
    connect,
    disconnect,
    query,
    queryOne
};