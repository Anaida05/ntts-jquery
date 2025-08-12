$(document).ready(function() {
  // Open modal
  $('#openAddEmployee').click(function() {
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
});
