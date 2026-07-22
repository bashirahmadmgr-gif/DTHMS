let editMode = false;
let editingID = null;

// Generate Patient ID
function openModal(){

editMode = false;
editingID = null;

document.getElementById("patientForm").reset();

document.getElementById("patientModal").style.display="block";


}

function closeModal(){

document.getElementById("patientModal").style.display="none";

}


// Save Patient
function savePatient() {

let patients = JSON.parse(localStorage.getItem("patients")) || [];

if(editMode){

const updatedPatient = {

name: document.getElementById("fullName").value,

gender: document.getElementById("gender").value,

phone: document.getElementById("phone").value,

address: document.getElementById("address").value,

occupation: document.getElementById("occupation").value,

nextKin: document.getElementById("nextKin").value,

nextKinPhone: document.getElementById("nextKinPhone").value,

chiefComplaint: document.getElementById("chiefComplaint").value

};

fetch("http://localhost:3000/patients/" + editingID, {

method: "PUT",

headers: {

"Content-Type": "application/json"

},

body: JSON.stringify(updatedPatient)

})

.then(response => response.json())

.then(data => {

alert(data.message);

editMode = false;

editingID = null;

document.getElementById("patientID").readOnly = false;

document.getElementById("patientForm").reset();

loadPatients();

closeModal();

})

.catch(error => {

console.log(error);

alert("Unable to update patient.");

});

return;

}

const patient = {

id: document.getElementById("patientID").value,

name: document.getElementById("fullName").value,

gender: document.getElementById("gender").value,

phone: document.getElementById("phone").value,

address: document.getElementById("address").value,

occupation: document.getElementById("occupation").value,

nextKin: document.getElementById("nextKin").value,

nextKinPhone: document.getElementById("nextKinPhone").value,

chiefComplaint: document.getElementById("chiefComplaint").value,

status:"Waiting for Billing",

medicalHistory: [],

registrationDate:new Date().toISOString().split("T")[0],

};

fetch("http://localhost:3000/patients", {

    method: "POST",

    headers: {
        "Content-Type": "application/json"
    },

    body: JSON.stringify(patient)

})

.then(response => response.json())

.then(data => {

    alert(data.message);

    document.getElementById("patientForm").reset();



    closeModal();

})

.catch(error => {

    console.log(error);

    alert("Unable to connect to the server.");

});

}


// Load Patients From Database

function loadPatients(){

fetch("http://localhost:3000/patients")

.then(response => response.json())

.then(patients => {

let table = document.getElementById("patientTable");

table.innerHTML = "";

patients.forEach(patient=>{

table.innerHTML += `

<tr>

<td>${patient.id}</td>

<td>${patient.name}</td>

<td>${patient.gender}</td>

<td>${patient.phone}</td>

<td>${patient.status}</td>

<td>

<button onclick="viewPatient('${patient.id}')">
View
</button>

<button onclick="editPatient('${patient.id}')">
Edit
</button>

</td>

</tr>

`;

});

})

.catch(error=>{

console.log(error);

});

window.onload = function(){
    loadPatients();
};

}

loadPatients();

function viewPatient(id){

fetch("http://localhost:3000/patients/" + id)

.then(response => response.json())

.then(patient => {

if(patient){

document.getElementById("profileDetails").innerHTML = `

<p><strong>Patient ID:</strong> ${patient.id}</p>

<p><strong>Name:</strong> ${patient.name}</p>

<p><strong>Gender:</strong> ${patient.gender}</p>

<p><strong>Phone:</strong> ${patient.phone}</p>

<p><strong>Address:</strong> ${patient.address}</p>

<p><strong>Occupation:</strong> ${patient.occupation}</p>

<p><strong>Next of Kin:</strong> ${patient.nextKin}</p>

<p><strong>Next Kin Phone:</strong> ${patient.nextKinPhone}</p>

<p><strong>Chief Complaint:</strong> ${patient.chiefComplaint}</p>

<p><strong>Status:</strong> ${patient.status || "Waiting for Billing"}</p>

`;

document.getElementById("profileModal").style.display="block";

}

})

.catch(error=>{

console.log(error);

alert("Unable to load patient.");

});

}


function closeProfile(){

document.getElementById("profileModal").style.display="none";

}



function editPatient(id){

fetch("http://localhost:3000/patients/" + id)

.then(response => response.json())

.then(patient => {

editMode = true;

editingID = id;

document.getElementById("patientID").value = patient.id;

document.getElementById("fullName").value = patient.name;

document.getElementById("gender").value = patient.gender;

document.getElementById("phone").value = patient.phone;

document.getElementById("address").value = patient.address;

document.getElementById("occupation").value = patient.occupation;

document.getElementById("nextKin").value = patient.nextKin;

document.getElementById("nextKinPhone").value = patient.nextKinPhone;

document.getElementById("chiefComplaint").value = patient.chiefComplaint;

document.getElementById("patientID").readOnly = true;

document.getElementById("patientModal").style.display = "block";

})

.catch(error => {

console.log(error);

alert("Unable to load patient for editing.");

});

}

function loadStatistics(){

fetch("http://localhost:3000/statistics")

.then(response => response.json())

.then(data => {

document.getElementById("totalPatients").innerText =
data.totalPatients || 0;

document.getElementById("waitingBilling").innerText =
data.waitingBilling || 0;

document.getElementById("todayPatients").innerText =
data.todayPatients || 0;

})

.catch(error => {

console.log(error);

});

}


// Run after page loads

window.onload = function(){

loadPatients();

loadStatistics();

};

// ================================
// Check Follow-up Appointment
// ================================
function checkAppointment(){

    let id = document.getElementById("appointmentPatientID").value.trim();

    let patients = JSON.parse(localStorage.getItem("patients")) || [];

    let patient = patients.find(p => p.id === id);

    if(!patient){

        alert("Patient not found.");

        return;

    }

    let today = new Date().toISOString().split("T")[0];

    if(
        patient.followUp &&
        patient.followUpDate === today
    ){

        document.getElementById("appointmentResult").innerHTML = `

        <h3>Appointment Confirmed</h3>

        <p><strong>ID:</strong> ${patient.id}</p>

        <p><strong>Name:</strong> ${patient.name}</p>

        <p><strong>Appointment:</strong> ${patient.followUpDate}</p>

        <p><strong>Reason:</strong> ${patient.followUpReason}</p>

        <button onclick="confirmArrival('${patient.id}')">

            Confirm Arrival

        </button>

        `;

    }else{

        document.getElementById("appointmentResult").innerHTML = `

        <p style="color:red;">

        No appointment for today.

        </p>

        `;

    }

}


// ================================
// Confirm Patient Arrival
// ================================
function confirmArrival(id){

    let patients = JSON.parse(localStorage.getItem("patients")) || [];

    let index = patients.findIndex(p => p.id === id);

    if(index === -1) return;

    patients[index].status = "Consultation Paid";

    localStorage.setItem(
        "patients",
        JSON.stringify(patients)
    );

    document.getElementById("appointmentResult").innerHTML = `

        <h3 style="color:green;">

        Patient sent to Doctor Queue.

        </h3>

    `;

    alert("Patient is now waiting for consultation.");

}


