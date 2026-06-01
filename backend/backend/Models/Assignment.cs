using backend.Enums;
using System;

namespace backend.Models
{
    public class Assignment
    {
        public string Id { get; private set; } = string.Empty;

        public string EmployeeId { get; private set; } = string.Empty;

        public string AssetId { get; private set; } = string.Empty;

        public DateOnly CheckoutDate { get; private set; }

        public DateOnly? ReturnDate { get; private set; } = null;

        public string? Notes { get; private set; } = null;

        public AssignmentCondition Condition { get; private set; }

        public string? HandledBy { get; private set; } = null; // Technician who handled the asset for repair 

        public Employee? Employee { get; private set; }
        public Asset? Asset { get; private set; }
        protected Assignment() { }

        public Assignment(string employeeId, string assetId, DateOnly checkoutDate)
        {
            Id = Guid.NewGuid().ToString();
            EmployeeId = employeeId ?? string.Empty;
            AssetId = assetId ?? string.Empty;
            CheckoutDate = checkoutDate;
            ReturnDate = null;
        }

        public void CompleteReturn(DateOnly returnDate, AssignmentCondition condition, string notes, string handledBy)
        {
            if (ReturnDate.HasValue)
            {
                throw new InvalidOperationException("This assignment has already been completed.");
            }

            ReturnDate = returnDate;
            Condition = condition;
            Notes = notes;
            HandledBy = handledBy;
        }
    }
}
