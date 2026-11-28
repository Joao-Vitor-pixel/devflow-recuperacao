const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host:'localhost',
    port:3306,
    user:'root',
    password:'jonas2004',
    database:'devflow_db',
});

pool.getConnection()
.then(conn=>{
    console.log("Banco de dados conectado!"); 
    conn.release();
})
.catch(err=>{
    console.error("Erro ao conectar: ",err.message);
});

module.exports=pool;