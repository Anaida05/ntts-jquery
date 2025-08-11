$(document).ready(function () {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  $("#sendOtpBtn").click(function () {
    let email = $("#loginEmail").val().trim();
    $("#emailError").text("");

    if (!emailRegex.test(email)) {
      $("#emailError").text("Please enter a valid email address");
      return;
    }

    $(this).prop("disabled", true).text("Sending...");

    $.ajax({
      url: "https://your-api.com/send-otp",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ email }),
      success: function () {
        alert("OTP sent to your email");
        $("#otpSection").slideDown();
        $("#sendOtpBtn").text("Resend OTP").prop("disabled", false);
      },
      error: function () {
        alert("Failed to send OTP");
        $("#sendOtpBtn").prop("disabled", false).text("Send OTP");
      }
    });
  });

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
      url: "https://your-api.com/verify-otp",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        email: $("#loginEmail").val().trim(),
        otp
      }),
      success: function (res) {
        alert("OTP verified successfully");
        localStorage.setItem("userData", JSON.stringify(res.userData));
        window.location.href = "/dashboard.html";
      },
      error: function () {
        alert("Invalid OTP");
        $("#verifyOtpBtn").prop("disabled", false).text("Verify OTP");
      }
    });
  });
});
