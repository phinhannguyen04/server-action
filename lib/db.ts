import oracledb from 'oracledb'

const globalForDb = globalThis as unknown as { pool?: Promise<oracledb.Pool>}

function getPool() {
    globalForDb.pool ??= oracledb.createPool(
        {
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONNECT_STRING,
            poolMin: 1,
            poolMax: 10,
        }
    ).catch((err) => {
        globalForDb.pool = undefined
        throw err
    })
    return globalForDb.pool
}

export async function query<T>(sql: string, binds: oracledb.BindParameters = {}) {
    const connection = await (await getPool()).getConnection();

    try {
        return await connection.execute<T>(sql, binds, {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
            autoCommit: true,
        }) 
    } finally {
        await connection.close();
    }
}