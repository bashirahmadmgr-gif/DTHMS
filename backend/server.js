// =====================================
// DTHMS BACKEND SERVER
// =====================================

const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
app.use(cors());

const PORT = 3000;



// Allow JSON
app.use(express.json());

// =====================================
// TEST SERVER
// =====================================

app.get("/", (req, res) => {

    res.json({

        message: "DARUL TAUHID HOSPITAL MANAGEMENT SYSTEM API RUNNING"

    });

});

// =====================================
// REGISTER PATIENT
// =====================================

app.post("/patients", (req, res) => {

    const patient = req.body;

    db.query(
        "SELECT id FROM patients ORDER BY id DESC LIMIT 1",
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Database Error"
                });
            }

            let nextID = 20;

            if (result.length > 0) {
                nextID = parseInt(result[0].id.replace("DTH-", "")) + 1;
            }

            const patientID =
                "DTH-" + String(nextID).padStart(8, "0");

            const sql = `
            INSERT INTO patients
            (id,name,gender,phone,address,occupation,nextKin,nextKinPhone,chiefComplaint,status,registrationDate)
            VALUES (?,?,?,?,?,?,?,?,?,?,?)
            `;

            db.query(sql, [

                patientID,
                patient.name,
                patient.gender,
                patient.phone,
                patient.address,
                patient.occupation,
                patient.nextKin,
                patient.nextKinPhone,
                patient.chiefComplaint,
                patient.status,
                patient.registrationDate

            ], (err) => {

                if (err) {
                    console.log(err);

                    return res.status(500).json({
                        message: "Database Error"
                    });
                }

                res.json({
                    message: "Patient Registered Successfully",
                    patientID: patientID
                });

            });

        }

    );

});

// Get all patients
app.get("/patients", (req,res)=>{

    const sql = "SELECT * FROM patients";

    db.query(sql,(err,result)=>{

        if(err){

            console.log(err);

            return res.status(500).json({

                message:"Database Error"

            });

        }

        res.json(result);

    });

});

// =====================================
// SEARCH PATIENT
// =====================================

app.get("/patients/:id", (req, res) => {

    db.query(

        "SELECT * FROM patients WHERE id=?",

        [req.params.id],

        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message: "Database Error"

                });

            }

            if (result.length === 0) {

                return res.status(404).json({

                    message: "Patient Not Found"

                });

            }

            res.json(result[0]);

        }

    );

});

// =====================================
// UPDATE PATIENT
// =====================================

app.put("/patients/:id", (req, res) => {

    const patient = req.body;

    const sql = `
    UPDATE patients
    SET
    name=?,
    gender=?,
    phone=?,
    address=?,
    occupation=?,
    nextKin=?,
    nextKinPhone=?,
    chiefComplaint=?
    WHERE id=?
    `;

    db.query(sql, [

        patient.name,
        patient.gender,
        patient.phone,
        patient.address,
        patient.occupation,
        patient.nextKin,
        patient.nextKinPhone,
        patient.chiefComplaint,
        req.params.id

    ], (err, result) => {

        if(err){

            console.log(err);

            return res.status(500).json({

                message:"Database Error"

            });

        }

        res.json({

            message:"Patient Updated Successfully"

        });

    });

});

// =====================================
// PATIENT STATISTICS
// =====================================

app.get("/statistics", (req, res) => {

    const sql = `
    SELECT
    COUNT(*) AS totalPatients,
    SUM(status='Waiting for Billing') AS waitingBilling,
    SUM(registrationDate = CURDATE()) AS todayPatients
    FROM patients
    `;

    db.query(sql, (err, result) => {

        if (err) {

            console.log(err);

            return res.status(500).json({
                message: "Database Error"
            });

        }

        console.log(result[0]);

res.json(result[0]);

    });

});

// =====================================
// SAVE BILL
// =====================================

app.post("/billing", (req, res) => {

    const bill = req.body;

    const sql = `
    INSERT INTO billing
    (invoiceNo, patientID, patientName, service, amount, paymentMethod, paymentStatus, paymentDate)
    VALUES (?,?,?,?,?,?,?,?)
    `;

    db.query(sql, [

        bill.invoiceNo,
        bill.patientID,
        bill.patientName,
        bill.service,
        bill.amount,
        bill.paymentMethod,
        bill.paymentStatus,
        bill.paymentDate

    ], (err, result) => {

        if (err) {

            console.log(err);

            return res.status(500).json({
                message: "Database Error"
            });

        }

        // Update patient status after payment
        db.query(

            "UPDATE patients SET status='Consultation Paid' WHERE id=?",

            [bill.patientID],

            (err2) => {

                if (err2) console.log(err2);

                res.json({
                    message: "Payment Successful"
                });

            }

        );

    });

});

// =====================================
// SAVE CONSULTATION
// =====================================

app.post("/consultations", (req,res)=>{

    const c = req.body;

    const sql = `
    INSERT INTO consultations
    (patientID, diagnosis, treatment, prescription, doctorNotes, investigations)
    VALUES (?,?,?,?,?,?)
    `;


    db.query(sql,[

        c.patientID,
        c.diagnosis,
        c.treatment,
        c.prescription,
        c.doctorNotes,
        c.investigations

    ],(err,result)=>{


        if(err){

            console.log(err);

            return res.status(500).json({

                message:"Database Error"

            });

        }


        res.json({

            message:"Consultation Saved Successfully"

        });


    });

});


// =====================================
// GET MEDICAL HISTORY
// =====================================

app.get("/consultations/:patientID",(req,res)=>{


    db.query(

    "SELECT * FROM consultations WHERE patientID=? ORDER BY consultationDate DESC",

    [req.params.patientID],

    (err,result)=>{


        if(err){

            console.log(err);

            return res.status(500).json({

                message:"Database Error"

            });

        }


        res.json(result);


    });


});

// =====================================
// UPDATE PATIENT STATUS
// =====================================

app.put("/patients/:id/status",(req,res)=>{

    const status = req.body.status;

    db.query(
        "UPDATE patients SET status=? WHERE id=?",
        [
            status,
            req.params.id
        ],
        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }

            res.json({
                message:"Status Updated"
            });

        }
    );

});

// =====================================
// GET LATEST INVESTIGATION REQUEST
// =====================================

app.get("/consultations/latest/:patientID",(req,res)=>{


    const sql = `

    SELECT investigations
    FROM consultations
    WHERE patientID=?
    ORDER BY consultationDate DESC
    LIMIT 1

    `;


    db.query(sql,[req.params.patientID],(err,result)=>{


        if(err){

            console.log(err);

            return res.status(500).json({

                message:"Database Error"

            });

        }


        if(result.length === 0){

            return res.json({

                investigations:[]

            });

        }


        let investigations=[];


        if(result[0].investigations){

            investigations =
            result[0].investigations.split(", ");

        }


        res.json({

            investigations:investigations

        });


    });


});

// Other APIs
// patients API
// billing API
// consultations API
// statistics API


// =====================================
// UPDATE PATIENT STATUS
// =====================================

app.put("/patients/:id/status",(req,res)=>{

    let status = req.body.status;

    db.query(
        "UPDATE patients SET status=? WHERE id=?",
        [
            status,
            req.params.id
        ],
        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }

            res.json({
                message:"Patient status updated"
            });

        }
    );

});

// =====================================
// GET PATIENT MEDICAL HISTORY
// =====================================

app.get("/medical-history/:patientID",(req,res)=>{


    const patientID = req.params.patientID;


    const patientSQL = `
    SELECT *
    FROM patients
    WHERE id=?
    `;


    db.query(patientSQL,[patientID],(err,patientResult)=>{


        if(err){

            console.log(err);

            return res.status(500).json({
                message:"Database Error"
            });

        }



        if(patientResult.length===0){

            return res.json(null);

        }



        const historySQL = `
        SELECT *
        FROM consultations
        WHERE patientID=?
        ORDER BY consultationDate DESC
        `;



        db.query(historySQL,[patientID],(err,historyResult)=>{


            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }



            res.json({

                patient: patientResult[0],

                history: historyResult

            });



        });



    });


});

// =====================================
// CHANGE USER PASSWORD
// =====================================

app.put("/change-password",(req,res)=>{


    const {
        role,
        currentPassword,
        newPassword
    } = req.body;



    db.query(

        "SELECT * FROM users WHERE role=?",

        [role],

        (err,result)=>{


            if(err){

                console.log(err);

                return res.status(500).json({

                    message:"Database Error"

                });

            }



            if(result.length === 0){

                return res.json({

                    message:"User not found"

                });

            }



            const user = result[0];



            if(user.password !== currentPassword){

                return res.json({

                    message:"Current password is incorrect"

                });

            }



            db.query(

                "UPDATE users SET password=? WHERE role=?",

                [
                    newPassword,
                    role
                ],

                (err)=>{


                    if(err){

                        console.log(err);

                        return res.status(500).json({

                            message:"Update failed"

                        });

                    }



                    res.json({

                        message:
                        role + " password changed successfully"

                    });


                }

            );


        }

    );


});

// =====================================
// LOGIN USER
// =====================================

app.post("/login",(req,res)=>{

    const { username,password } = req.body;

    console.log("LOGIN REQUEST:", username, password);

    db.query(

        "SELECT * FROM users WHERE username=? AND password=?",

        [username,password],

        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

              console.log("LOGIN RESULT:", result);

            }

            if(result.length===0){

                return res.json({
                    success:false,
                    message:"Invalid username or password"
                });

            }

            res.json({
                success:true,
                user:result[0]
            });

        }

    );

});

// =====================================
// GET ALL USERS
// =====================================

app.get("/users",(req,res)=>{

    db.query(

        "SELECT id,username,role FROM users ORDER BY id ASC",

        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }

            res.json(result);

        }

    );

});

// =====================================
// ADD USER
// =====================================

app.post("/users",(req,res)=>{

    const { username,password,role } = req.body;

    db.query(

        "SELECT * FROM users WHERE username=?",

        [username],

        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }

            if(result.length>0){

                return res.json({
                    message:"Username already exists"
                });

            }

            db.query(

                "INSERT INTO users(username,password,role) VALUES(?,?,?)",

                [username,password,role],

                (err)=>{

                    if(err){

                        console.log(err);

                        return res.status(500).json({
                            message:"Unable to add user"
                        });

                    }

                    res.json({
                        message:"User added successfully"
                    });

                }

            );

        }

    );

});

// =====================================
// DELETE USER
// =====================================

app.delete("/users/:id",(req,res)=>{

    db.query(

        "SELECT * FROM users WHERE id=?",

        [req.params.id],

        (err,result)=>{

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Database Error"
                });

            }

            if(result.length===0){

                return res.json({
                    message:"User not found"
                });

            }

            if(result[0].role==="Admin"){

                return res.json({
                    message:"Admin account cannot be deleted."
                });

            }

            db.query(

                "DELETE FROM users WHERE id=?",

                [req.params.id],

                (err)=>{

                    if(err){

                        console.log(err);

                        return res.status(500).json({
                            message:"Delete failed"
                        });

                    }

                    res.json({
                        message:"User deleted successfully."
                    });

                }

            );

        }

    );

});

// =====================================
// HOSPITAL REPORTS
// =====================================

app.get("/reports",(req,res)=>{

    const report = {};

    db.query("SELECT COUNT(*) AS totalPatients FROM patients",(err,result)=>{

        if(err) return res.status(500).json({message:"Database Error"});

        report.totalPatients = result[0].totalPatients;

        db.query(
            "SELECT COUNT(*) AS todayPatients FROM patients WHERE DATE(createdAt)=CURDATE()",
            (err,result)=>{

                report.todayPatients = result[0].todayPatients;

                db.query(
                    "SELECT COUNT(*) AS consultationCompleted FROM patients WHERE status='Consultation Completed'",
                    (err,result)=>{

                        report.consultationCompleted = result[0].consultationCompleted;

                        db.query(
                            "SELECT COUNT(*) AS admittedPatients FROM patients WHERE status='Admitted'",
                            (err,result)=>{

                                report.admittedPatients = result[0].admittedPatients;

                                db.query(
                                    "SELECT COUNT(*) AS awaitingInvestigation FROM patients WHERE status='Awaiting Investigation'",
                                    (err,result)=>{

                                        report.awaitingInvestigation = result[0].awaitingInvestigation;

                                        db.query(
                                            "SELECT IFNULL(SUM(amount),0) AS totalRevenue FROM billing",
                                            (err,result)=>{

                                                report.totalRevenue = result[0].totalRevenue;

                                                res.json(report);

                                            }

                                        );

                                    }

                                );

                            }

                        );

                    }

                );

            }

        );

    });

});


// =====================================
// START SERVER
// =====================================

app.listen(PORT, "0.0.0.0", () => {

    console.log("Connected to DTHMS Database Successfully.");

    console.log(`DTHMS Backend running on port ${PORT}`);

});

