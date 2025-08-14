$(document).ready(function () {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // API endpoints
  const sendOtpAPI =
    "https://ntts-dev.nimapinfotech.com/api/auth/login-with-otp";
  const verifyOtpAPI =
    "https://ntts-dev.nimapinfotech.com/api/auth/login-with-otp/confirm";

  // Send OTP
  $("#sendOtpBtn").click(function () {
    let email = $("#loginEmail").val().trim();
    $("#emailError").text("");

    if (!emailRegex.test(email)) {
      $("#emailError").text("Please enter a valid email address");
      return;
    }

    $(this).prop("disabled", true).text("Sending...");

    $.ajax({
      url: sendOtpAPI,
      method: "POST",
      contentType: "application/json",
      headers: {
        "Content-Type": "application/json",
      },
      data: JSON.stringify({ email }),
      success: function (res) {
        alert("✅ OTP sent to your email");
        $("#otpSection").slideDown();
        $("#sendOtpBtn").text("Resend OTP").prop("disabled", false);
      },
      error: function (xhr) {
        alert(xhr.responseJSON?.message || "❌ Failed to send OTP");
        $("#sendOtpBtn").prop("disabled", false).text("Send OTP");
      },
    });
  });

  // Verify OTP
  $("#otpForm").submit(function (e) {
    e.preventDefault();

    let otp = $("#otpCode").val().trim();
    $("#otpError").text("");

    if (otp.length !== 6 || isNaN(otp)) {
      $("#otpError").text("Please enter a valid 6-digit OTP");
      return;
    }

    $("#verifyOtpBtn").prop("disabled", true).text("Verifying...");

    $.ajax({
      url: verifyOtpAPI,
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        email: $("#loginEmail").val().trim(),
        otp,
      }),
      success: function (res) {
        alert("✅ OTP verified successfully");

        // Save token/user data
        localStorage.setItem("accessToken", res.token);
        localStorage.setItem("userData", JSON.stringify(res.userData));

        // Redirect
        window.location.href = "../EmployeeList/employees.html";
      },
      error: function (xhr) {
        alert(xhr.responseJSON?.message || "❌ Invalid OTP");
        $("#verifyOtpBtn").prop("disabled", false).text("Verify OTP");
      },
    });
  });

  $("#sendOtpBtn").on("click", function () {
    $("#emailSection").hide();
    $("#otpSection").show();
  });
});
