// =====================================
// DTHMS CHANGE PASSWORD JS
// MariaDB Version
// =====================================


function changePassword(){


    let role =
    document.getElementById("role").value;


    let currentPassword =
    document.getElementById("currentPassword").value.trim();


    let newPassword =
    document.getElementById("newPassword").value.trim();


    let confirmPassword =
    document.getElementById("confirmPassword").value.trim();



    if(currentPassword === "" ||
       newPassword === "" ||
       confirmPassword === ""){


        alert("Please fill all fields.");

        return;

    }



    if(newPassword !== confirmPassword){


        alert("Passwords do not match.");

        return;

    }



    fetch("http://localhost:3000/change-password",{


        method:"PUT",


        headers:{


            "Content-Type":"application/json"


        },


        body:JSON.stringify({


            role:role,


            currentPassword:currentPassword,


            newPassword:newPassword


        })


    })



    .then(response=>response.json())



    .then(data=>{


        alert(data.message);



        if(data.message.includes("successfully")){


            document.getElementById("currentPassword").value="";


            document.getElementById("newPassword").value="";


            document.getElementById("confirmPassword").value="";


        }



    })



    .catch(error=>{


        console.log(error);


        alert("Unable to connect to server.");


    });



}
