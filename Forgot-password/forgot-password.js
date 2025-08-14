$(document).ready(function () {
  // Step 1: Send OTP
  $("#email-form").on("submit", function (e) {
    e.preventDefault();
    let email = $("#email").val().trim();

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      $("#email-error").text("Please enter a valid email address");
      return;
    } else {
      $("#email-error").text("");
    }

    $("#send-otp-btn").prop("disabled", true).text("Sending...");

    $.ajax({
      url: "https://ntts-dev.nimapinfotech.com/api/auth/login-with-otp",
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify({ email: email }),
      success: function (response) {
        alert("OTP sent to your email!");
        $("#email-form").hide();
        $("#otp-form").show();
      },
      error: function (xhr) {
        let errorMsg = "Something went wrong. Please try again.";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMsg = xhr.responseJSON.message;
        }
        alert(errorMsg);
      },
      complete: function () {
        $("#send-otp-btn").prop("disabled", false).text("Send OTP");
      }
    });
  });

  // Step 2: Verify OTP
  $("#otp-form").on("submit", function (e) {
    e.preventDefault();
    let otp = $("#otp").val().trim();
    let email = $("#email").val().trim();

    if (otp.length !== 6) {
      $("#otp-error").text("Please enter a valid 6-digit OTP");
      return;
    } else {
      $("#otp-error").text("");
    }

    $("#verify-otp-btn").prop("disabled", true).text("Verifying...");

    $.ajax({
      url: "https://ntts-dev.nimapinfotech.com/api/auth/verify-otp",
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify({ email: email, otp: otp }),
      success: function (response) {
        alert("OTP verified successfully!");
        // TODO: Show password reset form here
      },
      error: function (xhr) {
        let errorMsg = "Invalid OTP";
        if (xhr.responseJSON && xhr.responseJSON.message) {
          errorMsg = xhr.responseJSON.message;
        }
        alert(errorMsg);
      },
      complete: function () {
        $("#verify-otp-btn").prop("disabled", false).text("Verify OTP");
      }
    });
  });
});
