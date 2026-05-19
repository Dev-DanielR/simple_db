import { readFileSync } from 'fs';
import { parse } from 'ini';

//==============================================================================
//CONFIG

function DBConfig_get(engine, name) {
    const config = parse(readFileSync('./.ini', 'utf-8'))[`DB_${name}`];
    if (!config) throw new Error(`Missing config for DB_${name}!`);

    const requiredKeys = ['HOST', 'PORT', 'DB', 'USER', 'PASS', 'ENGINE'];
    for (const key of requiredKeys) {
        if (!config[key]) throw new Error(`Missing required config key ${key} for DB_${name}!`);
    }
    if (config['ENGINE'] !== engine) {
        throw new Error(`Config for DB_${name} does not match specified engine type!`);
    }

    return config;
}

export const DBConfig = {
    get : DBConfig_get
};

//==============================================================================
//POOL MANAGEMENT

const registry = {};
const pending  = {};

function DBPool_all() {
    return Object.keys(registry);
}

function DBPool_in(name) {
    return name in registry;
}

function DBPool_get(name) {
    return registry[name];
}

function DBPool_set(name, pool, checkFn, disconnectFn) {
    pool.on('error', (error) => {
        console.error(`[${new Date().toISOString()}] Unexpected error in ${name}`, error);
    });
    registry[name] = { pool, checkFn, disconnectFn };
}

function DBPool_del(name) {
    delete registry[name];
}

async function DBPool_add(obj, name, connectFn) {
    if (DBPool_in(name)) return DBPool_get(name)?.pool;
    if (pending[name])   return pending[name];

    pending[name] = (async () => {
        const { pool, checkFn, disconnectFn } = await connectFn(DBConfig.get(obj.engine, name));

        try { await checkFn(); }
        catch (error) {
            console.error(`Error connecting ${name}:`, error);
            throw error;
        }

        DBPool_set(name, pool, checkFn, disconnectFn);
        return pool;
    })();

    try { return await pending[name]; }
    finally { delete pending[name]; }
}

async function DBPool_rem(name) {
    if (!DBPool_in(name)) return;
    const { disconnectFn } = DBPool_get(name);

    try { await disconnectFn(); }
    catch (error) {
        console.error(`Error disconnecting ${name}:`, error);
        throw error;
    } finally {
        DBPool_del(name);
    }
}

export const DBPool = {
    all : DBPool_all,
    in  : DBPool_in,
    get : DBPool_get,
    set : DBPool_set,
    del : DBPool_del,
    add : DBPool_add,
    rem : DBPool_rem,
};