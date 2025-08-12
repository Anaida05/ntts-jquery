$(document).ready(function () {
  let token = JSON.parse(localStorage.getItem("jwtToken"));

  function hasPermission(permission) {
    // Dummy function — replace with your actual permission check
    return permission === "PayrollStatus";
  }

  function fetchEmployee(search = "") {
    $.ajax({
      url: `https://ntts-dev.nimapinfotech.com/api/user?pageNo=1&pageSize=25&search=${encodeURIComponent(search)}`,
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token
      },
      success: function (data) {
        console.log("API response:", data);
        let employees = data.data;
        let tbody = $("#employee-body");
        tbody.empty(); // clear old rows

        if (employees && employees.length > 0) {
          employees.forEach(emp => {
            let payrollSwitch = hasPermission("PayrollStatus")
              ? `
                <div class="payroll-switch">
                  <label class="switch">
                    <input type="checkbox" class="payroll-toggle" data-id="${emp.id}" ${emp.payRollStatus === "PAYROLL_COMPLETED" ? "checked" : ""}>
                    <span class="slider"></span>
                  </label>
                </div>
              `
              : `<span class="status">${emp.payRollStatus}</span>`;

            let row = `
              <tr>
                <td>${emp.name}</td>
                <td>${emp.phoneNumber}</td>
                <td>${emp.email}</td>
                <td>${new Date(emp.dateOfJoining).toLocaleDateString()}</td>
                <td>${emp.technologyName}</td>
                <td>${payrollSwitch}</td>
                <td><span class="status">${emp.status}</span></td>
              </tr>
            `;
            tbody.append(row);
          });

          // Handle switch toggle
          $(".payroll-toggle").on("change", function () {
            let id = $(this).data("id");
            let isChecked = $(this).is(":checked");
            let label = $(this).closest(".payroll-switch").find(".payroll-label");

            if (isChecked) {
              label.text("Submitted");
              console.log("Payroll Completed for ID:", id);
              // API call to update payroll status
              updatePayrollStatus(id, "PAYROLL_COMPLETED");
            } else {
              label.text("In Progress");
              console.log("Payroll In Progress for ID:", id);
              // API call to update payroll status
              updatePayrollStatus(id, "PAYROLL_IN_PROGRESS");
            }
          });

        } else {
          tbody.append(`<tr><td colspan="7">No results found</td></tr>`);
        }
      },
      error: function (xhr) {
        console.error("Error:", xhr.responseText);
        alert("Failed to fetch data");
      }
    });
  }

  function updatePayrollStatus(id, status) {
    $.ajax({
      url: `https://ntts-dev.nimapinfotech.com/api/user/${id}/payroll-status`,
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      data: JSON.stringify({ payRollStatus: status }),
      success: function () {
        console.log("Payroll status updated successfully");
      },
      error: function (xhr) {
        console.error("Error updating payroll:", xhr.responseText);
      }
    });
  }

  // Load default data
  fetchEmployee();

  // Search functionality with debounce
  let searchTimeout;
  $("#search").on("input", function () {
    clearTimeout(searchTimeout);
    let searchTerm = $(this).val().trim();

    if (searchTerm) {
      searchTimeout = setTimeout(() => {
        fetchEmployee(searchTerm);
      }, 500);
    } else {
      fetchEmployee();
    }
  });

   // Open modal
  $('#addEmployeeBtn').click(function() {
    $('#addEmployeeModal').css('display', 'flex');
  });

  // Close modal
  $('#closeModal, .modal-overlay').click(function(e) {
    if (e.target.id === 'addEmployeeModal' || e.target.id === 'closeModal') {
      $('#addEmployeeModal').hide();
    }
  });

  // Datepicker
  $('.datepicker').datepicker({
    dateFormat: 'dd-M-yy'
  });

  // Form submit
  $('#addEmployeeForm').submit(function(e) {
    e.preventDefault();
    alert('Form submitted successfully!');
    $('#addEmployeeModal').hide();
    this.reset();
  });
  //redirect to add employee
  // $("#addEmployeeBtn").on("click", function () {
  //       window.location.href = "../AddEmployee/add.html"; 
  //   });
  
  // Logout
  $(".logout").on("click", function () {
    alert("Logged out successfully!");
    localStorage.removeItem("userData");
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("accessToken");
    window.location.href = "../Login/login.html";
  });
});
