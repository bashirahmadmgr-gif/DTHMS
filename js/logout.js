// =====================================
// LOGOUT
// =====================================

function logout(){

    if(confirm("Are you sure you want to logout?")){

        localStorage.removeItem("currentUser");

        window.location.replace("index.html");

    }

}
