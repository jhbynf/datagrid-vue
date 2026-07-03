import { h } from "vue";
import { createColumnHelper, type CellContext } from "@tanstack/vue-table";
import type { Employee } from "../types/Employee";
import EditableCell from "../components/EditableCell.vue";

const columnHelper = createColumnHelper<Employee>();

// Render an editable cell for a given cell context.
const editable = (info: CellContext<Employee, unknown>) =>
  h(EditableCell, { info });

// Column definitions for the table
export function useTableColumns() {
  return [
    columnHelper.accessor("id", {
      id: "id",
      header: "ID",
      cell: (info) => info.getValue(),
      size: 80,
      enableResizing: true,
    }),
    columnHelper.accessor("firstName", {
      id: "firstName",
      header: "First Name",
      cell: editable,
      size: 120,
      enableResizing: true,
    }),
    columnHelper.accessor("lastName", {
      id: "lastName",
      header: "Last Name",
      cell: editable,
      size: 120,
      enableResizing: true,
    }),
    columnHelper.accessor("email", {
      id: "email",
      header: "Email",
      cell: editable,
      size: 200,
      enableResizing: true,
    }),
    columnHelper.accessor("department", {
      id: "department",
      header: "Department",
      cell: editable,
      size: 120,
      enableResizing: true,
    }),
    columnHelper.accessor("position", {
      id: "position",
      header: "Position",
      cell: editable,
      size: 150,
      enableResizing: true,
    }),
    columnHelper.accessor("salary", {
      id: "salary",
      header: "Salary",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("joinDate", {
      id: "joinDate",
      header: "Join Date",
      cell: editable,
      size: 110,
    }),
    columnHelper.accessor("status", {
      id: "status",
      header: "Status",
      cell: editable,
      size: 80,
    }),
    columnHelper.accessor("phone", {
      id: "phone",
      header: "Phone",
      cell: editable,
      size: 120,
    }),
    columnHelper.accessor("address", {
      id: "address",
      header: "Address",
      cell: editable,
      size: 150,
    }),
    columnHelper.accessor("city", {
      id: "city",
      header: "City",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("state", {
      id: "state",
      header: "State",
      cell: editable,
      size: 60,
    }),
    columnHelper.accessor("zipCode", {
      id: "zipCode",
      header: "Zip Code",
      cell: editable,
      size: 80,
    }),
    columnHelper.accessor("birthDate", {
      id: "birthDate",
      header: "Birth Date",
      cell: editable,
      size: 110,
    }),
    columnHelper.accessor("emergencyContact", {
      id: "emergencyContact",
      header: "Emergency Contact",
      cell: editable,
      size: 150,
    }),
    columnHelper.accessor("manager", {
      id: "manager",
      header: "Manager",
      cell: editable,
      size: 120,
    }),
    columnHelper.accessor("startDate", {
      id: "startDate",
      header: "Start Date",
      cell: editable,
      size: 110,
    }),
    columnHelper.accessor("performanceRating", {
      id: "performanceRating",
      header: "Performance Rating",
      cell: (info) => `${info.getValue()}/5`,
      size: 140,
    }),
    columnHelper.accessor("bonus", {
      id: "bonus",
      header: "Bonus",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("vacationDays", {
      id: "vacationDays",
      header: "Vacation Days",
      cell: editable,
      size: 120,
    }),
    columnHelper.accessor("sickDays", {
      id: "sickDays",
      header: "Sick Days",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("project", {
      id: "project",
      header: "Project",
      cell: editable,
      size: 120,
    }),
    columnHelper.accessor("skills", {
      id: "skills",
      header: "Skills",
      cell: editable,
      size: 200,
    }),
    columnHelper.accessor("education", {
      id: "education",
      header: "Education",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("experience", {
      id: "experience",
      header: "Experience (Years)",
      cell: (info) => `${info.getValue()} years`,
      size: 130,
    }),
    columnHelper.accessor("certification", {
      id: "certification",
      header: "Certification",
      cell: editable,
      size: 120,
    }),
    columnHelper.accessor("teamSize", {
      id: "teamSize",
      header: "Team Size",
      cell: editable,
      size: 100,
    }),
    columnHelper.accessor("lastReview", {
      id: "lastReview",
      header: "Last Review",
      cell: (info) => new Date(info.getValue() as string).toLocaleDateString(),
      size: 110,
    }),
    columnHelper.accessor("nextReview", {
      id: "nextReview",
      header: "Next Review",
      cell: (info) => new Date(info.getValue() as string).toLocaleDateString(),
      size: 110,
    }),
    columnHelper.accessor("notes", {
      id: "notes",
      header: "Notes",
      cell: editable,
      size: 200,
    }),
  ];
}
