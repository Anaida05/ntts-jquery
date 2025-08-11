$(document).ready(function(){
    $("#logoutBtn").on("click",function(){
        localStorage.removeItem("userData")
        window.location.href("../Login/login.html")
    })
})