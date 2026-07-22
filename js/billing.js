// =====================================
// DTHMS BILLING.JS V4
// PART 1
// =====================================

let currentPatient = null;

// =====================================
// SEARCH PATIENT
// =====================================

function searchPatient(){

    let id = document.getElementById("searchPatientID").value.trim();

    if(id === ""){

        alert("Enter Patient ID");

        return;

    }

    fetch("http://localhost:3000/patients/" + id)

    .then(response=>{

        if(!response.ok){

            throw new Error("Patient Not Found");

        }

        return response.json();

    })

    .then(patient=>{

        currentPatient = patient;

// Load latest doctor requested investigations

fetch("http://localhost:3000/consultations/latest/" + patient.id)

.then(response => response.json())

.then(data => {

    patient.investigations = data.investigations || [];

    let html = "";

    if(patient.investigations.length > 0){

        html = "<ul>";

        patient.investigations.forEach(service=>{

            html += `<li>✅ ${service}</li>`;

        });

        html += "</ul>";

    }else{

        html = "<p>No services requested.</p>";

    }


    document.getElementById("requestedServices").innerHTML = html;


})

.catch(error=>{

    console.log(error);

});

        document.getElementById("patientInfo").innerHTML = `

        <h3>Patient Information</h3>

        <p><strong>Patient ID:</strong> ${patient.id}</p>

        <p><strong>Name:</strong> ${patient.name}</p>

        <p><strong>Gender:</strong> ${patient.gender}</p>

        <p><strong>Phone:</strong> ${patient.phone}</p>

        <p><strong>Status:</strong> ${patient.status}</p>

        `;

        let html="";

        if(patient.investigations && patient.investigations.length>0){

            html="<ul>";

            patient.investigations.forEach(service=>{

                html += `<li>✅ ${service}</li>`;

            });

            html+="</ul>";

        }else{

            html="<p>No requested services.</p>";

        }

        document.getElementById("requestedServices").innerHTML = html;

    })

    .catch(error=>{

        console.log(error);

        currentPatient = null;

        document.getElementById("patientInfo").innerHTML =
        "<p style='color:red;'>Patient Not Found</p>";

        document.getElementById("requestedServices").innerHTML =
        "<p>No services requested.</p>";

    });

}

// =====================================
// PART 2
// RECEIVE PAYMENT
// =====================================

function makePayment(){

    if(!currentPatient){

        alert("Please search a patient first.");

        return;

    }

    let amount = document.getElementById("amount").value;

    if(amount==="" || Number(amount)<=0){

        alert("Enter a valid amount.");

        return;

    }

    let service = document.getElementById("service").value;

    let paymentMethod = document.getElementById("paymentMethod").value;

    let bill={

        receiptNo:"RCPT-"+Date.now(),

        invoiceNo:"INV-"+Date.now(),

        patientID:currentPatient.id,

        patientName:currentPatient.name,

        service:service,

        doctorRequestedServices:
        currentPatient.investigations || [],

        amount:amount,

        paymentMethod:paymentMethod,

        paymentStatus:"Paid",

        paymentDate:new Date().toISOString().split("T")[0],

        date:new Date().toLocaleString()

    };

    fetch("http://localhost:3000/billing",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify(bill)

    })

    .then(response=>response.json())

    .then(data=>{

        alert(data.message);

        generateReceipt(bill);

    })

    .catch(error=>{

        console.log(error);

        alert("Unable to connect to the server.");

    });

}

// =====================================
// PART 3
// GENERATE THERMAL RECEIPT
// =====================================

function generateReceipt(bill){

    let requestedServices = "";

    if(
        bill.doctorRequestedServices &&
        bill.doctorRequestedServices.length > 0
    ){

        requestedServices = "<ul>";

        bill.doctorRequestedServices.forEach(service=>{

            requestedServices += `<li>${service}</li>`;

        });

        requestedServices += "</ul>";

    }else{

        requestedServices =
        "<p>No requested services.</p>";

    }


    document.getElementById("receiptArea").style.display="block";


    document.getElementById("receiptArea").innerHTML = `

    <div class="thermal-receipt">

    <center>

    <img src="assets/logo.jpg" width="70">

    <h3>DARUL TAUHID HOSPITAL KANO</h3>

    <p>
    TOKARAWA ALONG HADEJIA ROAD<br>
    YANKABA, KANO
    </p>

    <hr>

    <h3>PAYMENT RECEIPT</h3>

    </center>


    <p><strong>Invoice No:</strong> ${bill.invoiceNo}</p>

    <p><strong>Receipt No:</strong> ${bill.receiptNo}</p>

    <p><strong>Patient ID:</strong> ${bill.patientID}</p>

    <p><strong>Name:</strong> ${bill.patientName}</p>

    <p><strong>Service:</strong> ${bill.service}</p>

    <p><strong>Amount:</strong> ₦${Number(bill.amount).toLocaleString()}</p>

    <p><strong>Payment Method:</strong> ${bill.paymentMethod}</p>

    <p><strong>Date:</strong> ${bill.date}</p>


    <hr>

    <h4>Doctor Requested Services</h4>

    ${requestedServices}


    <hr>

    <center>

    <h3>PAYMENT RECEIVED</h3>

    <p>Thank You</p>

    </center>


    <button onclick="printReceipt()">

    🖨 Print Receipt

    </button>


    </div>

    `;

}

// =====================================
// PART 4
// PRINT RECEIPT
// =====================================

function printReceipt(){

    window.print();


    setTimeout(()=>{

        currentPatient = null;


        document.getElementById("searchPatientID").value = "";


        document.getElementById("patientInfo").innerHTML =
        "<p>No patient selected.</p>";


        document.getElementById("requestedServices").innerHTML =
        "<p>No services requested.</p>";


        document.getElementById("amount").value = "";


        document.getElementById("receiptArea").style.display = "none";


    },1000);


}
