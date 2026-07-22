// =====================================
// DTHMS MEDICAL HISTORY JS
// MariaDB Connected Version
// =====================================


function searchHistory(){


    let id =
    document.getElementById("historyPatientID").value.trim();



    if(id === ""){

        alert("Enter Patient ID");

        return;

    }



    fetch("http://localhost:3000/medical-history/" + id)



    .then(response => response.json())



    .then(data => {



        if(!data){


            document.getElementById("patientInfo").innerHTML =

            `<p style="color:red;">
            Patient not found.
            </p>`;


            document.getElementById("historyRecords").innerHTML =

            "<p>No records available.</p>";


            return;

        }





        let patient = data.patient;



        document.getElementById("patientInfo").innerHTML = `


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
        <strong>Registration Date:</strong>
        ${patient.registrationDate || "N/A"}
        </p>


        `;




        let history = data.history;



        if(history.length === 0){


            document.getElementById("historyRecords").innerHTML =

            "<p>No medical history available.</p>";


            return;

        }




        let html = "";




        history.forEach((record,index)=>{


            let investigations = record.investigations || "";



            html += `


            <div class="history-card">


            <h3>
            Visit ${index + 1}
            </h3>



            <p>
            <strong>Date:</strong>
            ${record.consultationDate}
            </p>



            <p>
            <strong>Diagnosis:</strong>
            ${record.diagnosis || "N/A"}
            </p>



            <p>
            <strong>Treatment:</strong>
            ${record.treatment || "N/A"}
            </p>



            <p>
            <strong>Prescription:</strong>
            ${record.prescription || "N/A"}
            </p>



            <p>
            <strong>Investigations:</strong>
            ${investigations}
            </p>



            <p>
            <strong>Doctor Notes:</strong>
            ${record.doctorNotes || "N/A"}
            </p>



            </div>



            <hr>


            `;


        });




        document.getElementById("historyRecords").innerHTML = html;



    })



    .catch(error=>{


        console.log(error);



        document.getElementById("historyRecords").innerHTML =

        `<p style="color:red;">
        Unable to load medical history.
        </p>`;


    });



}


