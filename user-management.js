// =====================================
// USER MANAGEMENT
// MariaDB Version
// =====================================

function addUser(){

    let username =
    document.getElementById("username").value.trim();

    let password =
    document.getElementById("password").value.trim();

    let role =
    document.getElementById("role").value;


    if(username==="" || password===""){

        alert("Please fill all fields.");

        return;

    }


    fetch("http://localhost:3000/users",{

        method:"POST",

        headers:{

            "Content-Type":"application/json"

        },

        body:JSON.stringify({

            username:username,

            password:password,

            role:role

        })

    })

    .then(response=>response.json())

    .then(data=>{

        alert(data.message);

        document.getElementById("username").value="";
        document.getElementById("password").value="";

        loadUsers();

    })

    .catch(error=>{

        console.log(error);

        alert("Unable to connect to server.");

    });

}



// =====================================
// LOAD USERS
// =====================================

function loadUsers(){

    fetch("http://localhost:3000/users")

    .then(response=>response.json())

    .then(users=>{

        let list =
        document.getElementById("userList");

        list.innerHTML="";


        users.forEach(user=>{

            list.innerHTML += `

            <div class="user-card">

            <p><strong>Username:</strong> ${user.username}</p>

            <p><strong>Role:</strong> ${user.role}</p>

            ${user.role==="Admin"
? "<span style='color:red;font-weight:bold;'>Protected</span>"
: `<button onclick="deleteUser(${user.id})">
Delete
</button>`}

            </div>

            <hr>

            `;

        });

    })

    .catch(error=>{

        console.log(error);

    });

}



// =====================================
// DELETE USER
// =====================================

function deleteUser(id){

    if(!confirm("Delete this user?")){

        return;

    }


    fetch("http://localhost:3000/users/"+id,{

        method:"DELETE"

    })

    .then(response=>response.json())

    .then(data=>{

        alert(data.message);

        loadUsers();

    })

    .catch(error=>{

        console.log(error);

    });

}



// =====================================
// START
// =====================================

loadUsers();
