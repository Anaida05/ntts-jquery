$(document).ready(function () {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

  $("#loginForm").submit(function (e) {
    e.preventDefault();

    let email = $("#loginEmail").val().trim();
    let password = $("#loginPassword").val().trim();
    let isValid = true;

    $("#emailError").text("");
    $("#passwordError").text("");

    if (!emailRegex.test(email)) {
      $("#emailError").text("Please enter a valid email address");
      isValid = false;
    }

    if (!passwordRegex.test(password)) {
      $("#passwordError").text(
        "Must contain 8 characters, one uppercase, one lowercase, one number, and one special character"
      );
      isValid = false;
    }

    if (!isValid) return;

    $("#loginBtn").prop("disabled", true).text("Signing in...");

    $.ajax({
      url: "https://ntts-dev.nimapinfotech.com/api/auth/login",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ email: email.toLowerCase(), password }),
      success: function (res) {
        alert("Login successful!");
        // Store tokens & redirect
        localStorage.setItem("userData", JSON.stringify(res.userData));
        localStorage.setItem("jwtToken", JSON.stringify(res.data.jwtToken));
        window.location.href = "../EmployeeList/employees.html";
        console.log("response", res);
      },
      error: function (err) {
        alert(err.responseJSON?.message || "Server error");
        $("#loginBtn").prop("disabled", false).text("Sign in");
      },
    });
  });
});
