$(document).ready(function () {
  const token = JSON.parse(localStorage.getItem("jwtToken"));
  const baseURL = "https://ntts-dev.nimapinfotech.com/api";
  const addEmployeeAPI = `${baseURL}/user`; // <— POST to create user

  // ---------- helpers ----------
  const toInt = (v, def = null) => {
    const n = parseInt(v, 10);
    return Number.isNaN(n) ? def : n;
  };
  const nonEmpty = (v) => (v == null ? "" : String(v).trim());
  const isEmpty = (v) => nonEmpty(v) === "";
  const toArrayOfInts = (val) => {
    if (!val) return [];
    if (Array.isArray(val))
      return val.map((x) => toInt(x)).filter((x) => x != null);
    const n = toInt(val);
    return n != null ? [n] : [];
  };

  function hasPermission(permission) {
    return permission === "PayrollStatus"; // replace with real logic
  }

  // ---------- list + payroll toggle ----------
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
              : `<span class="status">${emp.payRollStatus || "-"}</span>`;

            const row = `
              <tr>
                <td>${emp.name || "-"}</td>
                <td>${emp.phoneNumber || "-"}</td>
                <td>${emp.email || "-"}</td>
                <td>${
                  emp.dateOfJoining
                    ? new Date(emp.dateOfJoining).toLocaleDateString()
                    : "-"
                }</td>
                <td>${emp.technologyName || "-"}</td>
                <td>${payrollSwitch}</td>
                <td><span class="status">${emp.status || "-"}</span></td>
              </tr>`;
            $("row").css({
              "font-size":"14px",
              "text-overflow": "ellipsis",
              overflow: "hidden",
              "white-space": "nowrap",
            });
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

  // ---------- dropdown data ----------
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

  // ---------- modal open/close ----------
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

  // ---------- ADD EMPLOYEE SUBMIT ----------
  $("#addEmployeeForm").submit(function (e) {
    e.preventDefault();

    // Collect form values using your actual field names
    const name = nonEmpty($("input[name='employeeName']").val());
    const gender = nonEmpty($("select[name='gender']").val()); // already MALE/FEMALE
    const email = nonEmpty($("input[name='email']").val());
    const dateOfJoining = nonEmpty($("input[name='doj']").val()); // yyyy-mm-dd
    const benchDate = nonEmpty($("input[name='benchDate']").val()); // optional
    const employeeNumber = nonEmpty($("input[name='employeeNumber']").val());
    const addressLine1 = nonEmpty($("input[name='address1']").val());
    const addressLine2 = nonEmpty($("input[name='address2']").val());
    const phoneNumber = nonEmpty($("input[name='mobileNumber']").val());

    const countryId = toInt($("select[name='country']").val());
    const stateId = toInt($("select[name='state']").val());
    const cityId = toInt($("select[name='city']").val());
    const technologyId = toArrayOfInts($("select[name='technology']").val()); // API expects array
    const roleId = toArrayOfInts($("select[name='roles']").val()); // API expects array

    const years = toInt($("input[name='years']").val(), 0) ?? 0;
    const months = toInt($("input[name='months']").val(), 0) ?? 0;

    const branch = toInt($("select[name='branch']").val());
    const designationId = toInt($("select[name='designation']").val());
    const yearOfPassing = toInt($("select[name='yearOfPassing']").val());
    const payrollDate = nonEmpty($("input[name='payrollDate']").val()); // optional

    // ---- basic validation ----
    const errors = [];
    if (isEmpty(name)) errors.push("Employee Name");
    if (isEmpty(gender)) errors.push("Gender");
    if (isEmpty(email)) errors.push("Email");
    if (isEmpty(employeeNumber)) errors.push("Employee Number");
    if (isEmpty(phoneNumber)) errors.push("Mobile Number");
    if (isEmpty(addressLine1)) errors.push("Address Line 1");
    if (isEmpty(dateOfJoining)) errors.push("Date Of Joining");

    if (countryId == null) errors.push("Country");
    if (stateId == null) errors.push("State");
    if (cityId == null) errors.push("City");
    if (branch == null) errors.push("Branch");
    if (designationId == null) errors.push("Designation");
    if (yearOfPassing == null) errors.push("Year Of Passing");

    if (technologyId.length === 0) errors.push("Technology");
    if (roleId.length === 0) errors.push("Roles");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!isEmpty(email) && !emailRegex.test(email)) errors.push("Valid Email");

    if (!/^\d{10}$/.test(phoneNumber))
      errors.push("Valid 10-digit Mobile Number");

    if (months < 0 || months > 11) errors.push("Months (0-11)");
    if (years < 0) errors.push("Years (>= 0)");

    if (
      !isEmpty(benchDate) &&
      !isEmpty(dateOfJoining) &&
      new Date(benchDate) < new Date(dateOfJoining)
    ) {
      errors.push("Bench Date must be >= Date Of Joining");
    }

    if (errors.length) {
      alert("Please enter valid information:\n - " + errors.join("\n - "));
      return;
    }

    // ---- payload (exact keys expected by API) ----
    const payload = {
      name,
      gender,
      email,
      dateOfJoining,
      benchDate: benchDate || null,
      employeeNumber,
      addressLine1,
      addressLine2,
      phoneNumber,
      countryId,
      stateId,
      cityId,
      technologyId, // array of numbers
      roleId, // array of numbers
      months,
      years,
      branch,
      designationId,
      yearOfPassing,
      payrollDate: payrollDate || null,
    };

    // submit
    const $submitBtn = $("#addEmployeeForm .btn.primary").prop(
      "disabled",
      true
    );
    $.ajax({
      url: addEmployeeAPI,
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      data: JSON.stringify(payload),
      success: function (response) {
        alert(response?.message || "Employee added successfully!");
        $("#addEmployeeForm")[0].reset();
        $("#addEmployeeModal").hide();
        fetchEmployee();
      },
      error: function (xhr) {
        console.error("Add employee error:", xhr.responseText);
        const msg =
          xhr?.responseJSON?.message || "Please enter valid information";
        alert(msg);
      },
      complete: function () {
        $submitBtn.prop("disabled", false);
      },
    });
  });

  // ---------- search ----------
  let searchTimeout;
  $("#search").on("input", function () {
    clearTimeout(searchTimeout);
    const searchTerm = nonEmpty($(this).val());
    searchTimeout = setTimeout(() => {
      fetchEmployee(searchTerm);
    }, 500);
  });

  // ---------- logout ----------
  $(".logout").on("click", function () {
    alert("Logged out successfully!");
    localStorage.removeItem("userData");
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("accessToken");
    window.location.href = "../Login/login.html";
  });

  // initial load
  fetchEmployee();
});
