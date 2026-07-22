// =====================================
// DTHMS DOCTOR.JS V2
// PART 1
// =====================================

let currentDoctorPatient = null;


// =====================================
// SEARCH DOCTOR PATIENT
// =====================================

function searchDoctorPatient(){

    let id = document.getElementById("doctorSearchID").value.trim();


    if(id === ""){

        alert("Enter Patient ID");

        return;

    }


    fetch("http://localhost:3000/patients/" + id)

    .then(response=>{

        if(!response.ok){

            throw new Error("Patient not found");

        }

        return response.json();

    })


    .then(patient=>{


        currentDoctorPatient = patient;


        document.getElementById("doctorPatientInfo").innerHTML = `


        <h3>Patient Information</h3>


        <p>
        <strong>Patient ID:</strong>
        ${patient.id}
        </p>


        <p>
        <strong>Name:</strong>
        ${patient.name}
        </p>


        <p>
        <strong>Gender:</strong>
        ${patient.gender}
        </p>


        <p>
        <strong>Phone:</strong>
        ${patient.phone}
        </p>


        <p>
        <strong>Status:</strong>
        ${patient.status}
        </p>


        `;



        if(patient.status !== "Consultation Paid"){

            alert(
            "Patient has not completed consultation payment."
            );

        }


        loadMedicalHistory(patient.id);



    })


    .catch(error=>{


        console.log(error);


        currentDoctorPatient = null;


        document.getElementById("doctorPatientInfo").innerHTML =
        "<p style='color:red;'>Patient Not Found</p>";


        document.getElementById("medicalHistory").innerHTML =
        "<p>No history available.</p>";


    });


}



// =====================================
// LOAD MEDICAL HISTORY
// =====================================

function loadMedicalHistory(patientID){


    fetch("http://localhost:3000/consultations/" + patientID)


    .then(response=>response.json())


    .then(history=>{


        let box =
        document.getElementById("medicalHistory");



        if(history.length === 0){


            box.innerHTML =
            "<p>No previous medical history.</p>";


            return;

        }



        let html="";



        history.forEach((record,index)=>{


            html += `


            <div class="history-card">


            <h4>
            Visit ${index + 1}
            </h4>


            <p>
            <strong>Date:</strong>
            ${record.consultationDate}
            </p>


            <p>
            <strong>Diagnosis:</strong>
            ${record.diagnosis || ""}
            </p>


            <p>
            <strong>Treatment:</strong>
            ${record.treatment || ""}
            </p>


            <p>
            <strong>Prescription:</strong>
            ${record.prescription || ""}
            </p>


            <p>
            <strong>Notes:</strong>
            ${record.doctorNotes || ""}
            </p>


            </div>


            <hr>


            `;


        });



        box.innerHTML = html;



    })


    .catch(error=>{

        console.log(error);

    });


}

// =====================================
// PART 2
// SAVE CONSULTATION
// =====================================


function saveConsultation(){


    if(!currentDoctorPatient){


        alert("Please search a patient first.");

        return;

    }



    let investigations = [];



    function addService(id,name){


        let item = document.getElementById(id);


        if(item && item.checked){

            investigations.push(name);

        }

    }



    // Laboratory

    addService("fbc","Full Blood Count (FBC)");
    addService("esr","ESR");
    addService("crp","CRP");
    addService("bloodSugar","Blood Sugar");
    addService("urea","Urea & Electrolytes");
    addService("bloodGroup","Blood Group");
    addService("urinalysis","Urinalysis");
    addService("otherLab","Other Laboratory Test");



    // Imaging

    addService("xray","X-Ray");
    addService("ctScan","CT Scan");
    addService("mri","MRI");
    addService("ultrasound","Ultrasound");
    addService("boneScan","Bone Scan");



    // Orthopedic

    addService("popApplication","POP Cast Application");
    addService("popRemoval","POP Cast Removal");
    addService("dressing","Wound Dressing");
    addService("suturing","Suturing");
    addService("jointAspiration","Joint Aspiration");
    addService("jointInjection","Joint Injection");
    addService("fractureReduction","Fracture Reduction");
    addService("traction","Traction");



    // Physiotherapy

    addService("physiotherapy","Physiotherapy");
    addService("walkingTraining","Walking Training");
    addService("crutches","Crutches");
    addService("wheelchair","Wheelchair");
    addService("brace","Orthopedic Brace");



    // Surgery

    addService("theatreBooking","Theatre Booking");
    addService("emergencySurgery","Emergency Surgery");
    addService("electiveSurgery","Elective Surgery");
    addService("preOp","Pre-operative Assessment");



    // Admission

    addService("admission","Admit Patient");
    addService("emergencyAdmission","Emergency Admission");
    addService("icuReferral","ICU Referral");



    let consultation = {


        patientID: currentDoctorPatient.id,


        diagnosis:
        document.getElementById("diagnosis").value,


        treatment:
        document.getElementById("treatment").value,


        prescription:
        document.getElementById("prescription").value,


        doctorNotes:
        document.getElementById("doctorNotes").value,


        investigations:
        investigations.join(", ")


    };




    fetch("http://localhost:3000/consultations",{


        method:"POST",


        headers:{


            "Content-Type":"application/json"


        },


        body:JSON.stringify(consultation)


    })


    .then(response=>response.json())


    .then(data=>{

    alert(data.message);


    fetch("http://localhost:3000/patients/" + currentDoctorPatient.id + "/status",{

        method:"PUT",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            status:
            investigations.length > 0
            ? "Awaiting Investigation"
            : "Consultation Completed"

        })

    })

    .then(()=>{

        loadWaitingPatients();

    });


})


    .catch(error=>{


        console.log(error);


        alert("Unable to save consultation.");


    });



}




// =====================================
// UPDATE PATIENT STATUS
// =====================================


function updatePatientAfterConsultation(){


    alert("Consultation completed successfully.");


}

// =====================================
// PART 3
// RESET + FINISH + PRINT
// =====================================


function resetDoctorForm(){


    currentDoctorPatient = null;


    document.getElementById("doctorSearchID").value = "";


    document.getElementById("doctorPatientInfo").innerHTML =
    "<p>No patient selected.</p>";



    document.getElementById("diagnosis").value = "";

    document.getElementById("treatment").value = "";

    document.getElementById("prescription").value = "";

    document.getElementById("doctorNotes").value = "";



    document.querySelectorAll(
    "input[type='checkbox']"
    ).forEach(box=>{

        box.checked = false;

    });


}



// =====================================
// LOAD WAITING PATIENTS
// =====================================


function loadWaitingPatients(){


    fetch("http://localhost:3000/patients")


    .then(response=>response.json())


    .then(patients=>{


        let box =
        document.getElementById("waitingPatients");



        let waiting =
        patients.filter(patient =>
        patient.status === "Consultation Paid"
        );



        if(waiting.length === 0){


            box.innerHTML =
            "<p>No patients waiting.</p>";

            return;

        }



        let html = "<ul>";



        waiting.forEach(patient=>{


            html += `

            <li>

            ${patient.id}
            -
            ${patient.name}


            <button onclick="selectWaitingPatient('${patient.id}')">

            Open

            </button>


            </li>

            `;


        });



        html += "</ul>";

        box.innerHTML = html;



    });


}




function selectWaitingPatient(id){


    document.getElementById("doctorSearchID").value = id;


    searchDoctorPatient();


}



// =====================================
// PRINT INVESTIGATION REQUEST
// =====================================


function printInvestigationRequest(){


    window.print();


}



// =====================================
// START DOCTOR DASHBOARD
// =====================================


window.onload=function(){


    loadWaitingPatients();


};


