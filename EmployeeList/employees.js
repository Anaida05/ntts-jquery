$(document).ready(function () {
  const token = JSON.parse(localStorage.getItem("jwtToken"));
  const baseURL = "https://ntts-qa.nimapinfotech.com/api";

  function hasPermission(permission) {
    return permission === "PayrollStatus"; // Replace with actual logic
  }

  function fetchEmployee(search = "") {
    $.ajax({
      url: `${baseURL}/user?pageNo=1&pageSize=25&search=${encodeURIComponent(
        search
      )}`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (data) {
        const employees = data.data;
        const tbody = $("#employee-body");
        tbody.empty();

        if (employees && employees.length > 0) {
          employees.forEach((emp) => {
            const payrollSwitch = hasPermission("PayrollStatus")
              ? `
                <div class="payroll-switch">
                  <label class="switch">
                    <input type="checkbox" class="payroll-toggle" data-id="${
                      emp.id
                    }" ${
                  emp.payRollStatus === "PAYROLL_COMPLETED" ? "checked" : ""
                }>
                    <span class="slider"></span>
                  </label>
                </div>`
              : `<span class="status">${emp.payRollStatus}</span>`;

            const row = `
              <tr>
                <td>${emp.name}</td>
                <td>${emp.phoneNumber}</td>
                <td>${emp.email}</td>
                <td>${new Date(emp.dateOfJoining).toLocaleDateString()}</td>
                <td>${emp.technologyName}</td>
                <td>${payrollSwitch}</td>
                <td><span class="status">${emp.status}</span></td>
              </tr>`;
            tbody.append(row);
          });

          $(".payroll-toggle").on("change", function () {
            const id = $(this).data("id");
            const status = $(this).is(":checked")
              ? "PAYROLL_COMPLETED"
              : "PAYROLL_IN_PROGRESS";
            updatePayrollStatus(id, status);
          });
        } else {
          tbody.append(`<tr><td colspan="7">No results found</td></tr>`);
        }
      },
      error: function (xhr) {
        console.error("Error:", xhr.responseText);
        alert("Failed to fetch data");
      },
    });
  }

  function updatePayrollStatus(id, status) {
    $.ajax({
      url: `${baseURL}/user/${id}/payroll-status`,
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      data: JSON.stringify({ payRollStatus: status }),
      success: function () {
        console.log("Payroll status updated successfully");
      },
      error: function (xhr) {
        console.error("Error updating payroll:", xhr.responseText);
      },
    });
  }

  function loadCountries() {
    $.ajax({
      url: `${baseURL}/country`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        const $countrySelect = $("select[name='country']");
        $countrySelect.empty().append('<option value="">Select...</option>');
        response.data.forEach((country) => {
          $countrySelect.append(
            `<option value="${country.id}">${country.countryName}</option>`
          );
        });
      },
      error: function (xhr) {
        console.error("Error fetching countries", xhr.responseText);
      },
    });
  }

  $("select[name='country']").on("change", function () {
    const countryId = $(this).val();
    const $stateSelect = $("select[name='state']");
    const $citySelect = $("select[name='city']");
    $stateSelect.empty().append('<option value="">Select...</option>');
    $citySelect.empty().append('<option value="">Select...</option>');

    if (!countryId) return;

    $.ajax({
      url: `${baseURL}/state?countryId=${countryId}`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        response.data.forEach((state) => {
          $stateSelect.append(
            `<option value="${state.id}">${state.stateName}</option>`
          );
        });
      },
      error: function (xhr) {
        console.error("Error fetching states", xhr.responseText);
      },
    });
  });

  $("select[name='state']").on("change", function () {
    const stateId = $(this).val();
    const $citySelect = $("select[name='city']");
    $citySelect.empty().append('<option value="">Select...</option>');

    if (!stateId) return;

    $.ajax({
      url: `${baseURL}/city?stateId=${stateId}`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        response.data.forEach((city) => {
          $citySelect.append(
            `<option value="${city.id}">${city.cityName}</option>`
          );
        });
      },
      error: function (xhr) {
        console.error("Error fetching cities", xhr.responseText);
      },
    });
  });

  function populateYearOfPassing(startYear = 1990, endYear = 2025) {
    const $select = $("#yearOfPassing");
    $select.empty().append('<option value="">Select...</option>');
    for (let year = startYear; year <= endYear; year++) {
      $select.append(`<option value="${year}">${year}</option>`);
    }
  }
  function loadTechnologies() {
    $.ajax({
      url: `${baseURL}/technologies/all`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        const $techSelect = $("select[name='technology']");
        $techSelect.empty().append('<option value="">Select...</option>');

        if (response && response.data && Array.isArray(response.data)) {
          response.data.forEach((tech) => {
            $techSelect.append(
              `<option value="${tech.id}">${tech.technologyName}</option>`
            );
          });
        }
      },
      error: function (xhr) {
        console.error("Error fetching technologies", xhr.responseText);
      },
    });
  }

  function loadRoles() {
    $.ajax({
      url: `${baseURL}/roles/all`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        const $roleSelect = $("select[name='roles']");
        $roleSelect.empty().append('<option value="">Select...</option>');
        if (response && response.data && Array.isArray(response.data)) {
          response.data.forEach((role) => {
            $roleSelect.append(
              `<option value="${role.id}">${role.roleName}</option>`
            );
          });
        }
      },
      error: function (xhr) {
        console.error("Error fetching roles", xhr.responseText);
      },
    });
  }

  function loadBranches() {
    $.ajax({
      url: `${baseURL}/branch`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        const $branchSelect = $("select[name='branch']");
        console.log("branchSelect",$branchSelect)
        $branchSelect.empty().append('<option value="">Select...</option>');
        if (response && response.data && Array.isArray(response.data)) {
          response.data.forEach((branch) => {
            $branchSelect.append(
              `<option value="${branch.id}">${branch.location}</option>`
            );
          });
        }
      },
      error: function (xhr) {
        console.error("Error fetching branches", xhr.responseText);
      },
    });
  }

  function loadDesignations() {
    $.ajax({
      url: `${baseURL}/designation`,
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      success: function (response) {
        const $designationSelect = $("select[name='designation']");
        console.log("designationSelect", $designationSelect);
        $designationSelect
          .empty()
          .append('<option value="">Select...</option>');
        if (response && response.data && Array.isArray(response.data)) {
          response.data.forEach((designation) => {
            $designationSelect.append(
              `<option value="${designation.id}">${designation.designation}</option>`
            );
          });
        }
      },
      error: function (xhr) {
        console.error("Error fetching designations", xhr.responseText);
      },
    });
  }

  function loadGenderOptions() {
    const $genderSelect = $("select[name='gender']");
    $genderSelect.empty().append('<option value="">Select...</option>');
    ["Male", "Female"].forEach((g) => {
      $genderSelect.append(`<option value="${g.toUpperCase()}">${g}</option>`);
    });
  }

  $("#addEmployeeBtn").click(function () {
    $("#addEmployeeModal").css("display", "flex");
    loadCountries();
    populateYearOfPassing();
    loadTechnologies();
    loadRoles();
    loadBranches();
    loadDesignations();
    loadGenderOptions();
  });

  $("#closeModal, .modal-overlay").click(function (e) {
    if (e.target.id === "addEmployeeModal" || e.target.id === "closeModal") {
      $("#addEmployeeModal").hide();
    }
  });

  $("#addEmployeeForm").submit(function (e) {
    e.preventDefault();
    const formData = new FormData(this);
    for (let [key, value] of formData.entries()) {
      if (!value) {
        console.log(`${key} is empty or invalid`);
      } else {
        console.log(`${key}: ${value}`);
      }
    }

    const payload = {
      name: formData.get("employeeName"),
      gender: formData.get("gender").toUpperCase(),
      email: formData.get("email"),
      dateOfJoining: formData.get("doj"),
      benchDate: formData.get("benchDate"),
      employeeNumber: formData.get("employeeNumber"),
      addressLine1: formData.get("address1"),
      addressLine2: formData.get("address2") || "",
      phoneNumber: formData.get("mobileNumber"),
      countryId: Number(formData.get("country")),
      stateId: Number(formData.get("state")),
      cityId: Number(formData.get("city")),
      technologyId: [Number(formData.get("technology"))],
      roleId: formData.get("roles"),
      months: Number(formData.get("months")) || 0,
      years: Number(formData.get("years")) || 0,
      branch: Number(formData.get("branch")),
      designationId: Number(formData.get("designation")),
      yearOfPassing: Number(formData.get("yearOfPassing")),
      payrollDate: formData.get("payrollDate") || null,
    };

    $.ajax({
      url: `${baseURL}/user`,
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      data: JSON.stringify(payload),
      success: function () {
        alert("User added successfully!");
        $("#addEmployeeModal").hide();
        $("#addEmployeeForm")[0].reset();
        fetchEmployee();
      },
      error: function (xhr) {
        console.error("Error:", xhr.responseText);
        alert(
          "Failed to add employee: " +
            (xhr?.responseJSON?.message || "Unknown error")
        );
      },
    });
  });

  let searchTimeout;
  $("#search").on("input", function () {
    clearTimeout(searchTimeout);
    const searchTerm = $(this).val().trim();
    searchTimeout = setTimeout(() => {
      fetchEmployee(searchTerm);
    }, 500);
  });

  $(".logout").on("click", function () {
    alert("Logged out successfully!");
    localStorage.removeItem("userData");
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("accessToken");
    window.location.href = "../Login/login.html";
  });

  fetchEmployee();
});
