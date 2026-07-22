const mysql = require("mysql2");

const connection = mysql.createConnection({

    host: "127.0.0.1",

    user: "root",

    password: "",

    database: "dthms"

});


connection.connect((err)=>{

    if(err){

        console.log("Database connection failed!");

        console.log(err);

        return;

    }

    console.log("Connected to DTHMS Database Successfully.");

});


module.exports = connection;
