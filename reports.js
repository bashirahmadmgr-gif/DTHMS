// =====================================
// REPORTS.JS
// MariaDB Version
// =====================================

function loadReports(){

    fetch("http://localhost:3000/reports")

    .then(response=>response.json())

    .then(data=>{

        document.getElementById("totalPatients").innerHTML =
        data.totalPatients;

        document.getElementById("todayPatients").innerHTML =
        data.todayPatients;

        document.getElementById("consultationCompleted").innerHTML =
        data.consultationCompleted;

        document.getElementById("admittedPatients").innerHTML =
        data.admittedPatients;

        document.getElementById("awaitingInvestigation").innerHTML =
        data.awaitingInvestigation;

        document.getElementById("totalRevenue").innerHTML =
        "₦" + Number(data.totalRevenue).toLocaleString();

    })

    .catch(error=>{

        console.log(error);

        alert("Unable to load reports.");

    });

}

loadReports();
