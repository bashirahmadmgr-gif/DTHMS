// =====================================
// DTHMS AUTH.JS
// MariaDB Login Version
// =====================================

function login(){

    let username =
    document.getElementById("username").value.trim();

    let password =
    document.getElementById("password").value.trim();


    if(username === "" || password === ""){

        alert("Enter username and password.");

        return;

    }


    fetch("http://localhost:3000/login",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            username:username,

            password:password

        })

    })

    .then(response=>response.json())

    .then(data=>{

        if(!data.success){

            alert(data.message);

            return;

        }


        localStorage.setItem(

            "currentUser",

            JSON.stringify(data.user)

        );


        if(data.user.role === "Admin"){

            window.location.href = "dashboard.html";

        }

        else if(data.user.role === "Reception"){

            window.location.href = "reception.html";

        }

        else if(data.user.role === "Doctor"){

            window.location.href = "doctor.html";

        }

        else if(data.user.role === "Billing"){

            window.location.href = "billing.html";

        }

    })

    .catch(error=>{

        console.log(error);

        alert("Unable to connect to server.");

    });

}
