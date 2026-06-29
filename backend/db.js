// ce ficheir gèrela connexion à la BD avec l'aide du module mysql2
const mysql = require('mysql2/promise');
const dbConnect = mysql.createPool({
    host : '127.0.0.1',
    user :'root',
    password : 'Zayn2023@',
    database : 'ecommerce'
});
module.exports = dbConnect;