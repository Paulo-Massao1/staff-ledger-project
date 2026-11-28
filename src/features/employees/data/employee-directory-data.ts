export type EmployeeStatus = "Active" | "Inactive";

export type DirectoryEmployee = {
  id: string;
  employeeNumber: string;
  fullName: string;
  email: string;
  title: string;
  department: string;
  location: string;
  status: EmployeeStatus;
  initials: string;
};

type EmployeeSeed = Omit<DirectoryEmployee, "id" | "initials">;

const employeeSeeds: EmployeeSeed[] = [
  { employeeNumber: "EMP-1001", fullName: "Maya Chen", email: "maya.chen@staffledger.demo", title: "Senior Product Designer", department: "Product", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1002", fullName: "Noah Williams", email: "noah.williams@staffledger.demo", title: "Account Executive", department: "Sales", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1003", fullName: "Priya Shah", email: "priya.shah@staffledger.demo", title: "Software Engineer", department: "Engineering", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1004", fullName: "Daniel Martin", email: "daniel.martin@staffledger.demo", title: "Customer Success Manager", department: "Customer Success", location: "Edmonton", status: "Active" },
  { employeeNumber: "EMP-1005", fullName: "Sofia Rodriguez", email: "sofia.rodriguez@staffledger.demo", title: "People Operations Partner", department: "Human Resources", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1006", fullName: "Ethan Brown", email: "ethan.brown@staffledger.demo", title: "Financial Analyst", department: "Finance", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1007", fullName: "Amara Okafor", email: "amara.okafor@staffledger.demo", title: "Operations Coordinator", department: "Operations", location: "Edmonton", status: "Active" },
  { employeeNumber: "EMP-1008", fullName: "Lucas Tremblay", email: "lucas.tremblay@staffledger.demo", title: "Marketing Specialist", department: "Marketing", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1009", fullName: "Ava Thompson", email: "ava.thompson@staffledger.demo", title: "Product Manager", department: "Product", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1010", fullName: "Liam Wilson", email: "liam.wilson@staffledger.demo", title: "Sales Development Representative", department: "Sales", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1011", fullName: "Fatima Hassan", email: "fatima.hassan@staffledger.demo", title: "Quality Assurance Engineer", department: "Engineering", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1012", fullName: "Oliver Smith", email: "oliver.smith@staffledger.demo", title: "Support Specialist", department: "Customer Success", location: "Edmonton", status: "Active" },
  { employeeNumber: "EMP-1013", fullName: "Harper Nguyen", email: "harper.nguyen@staffledger.demo", title: "Talent Acquisition Specialist", department: "Human Resources", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1014", fullName: "Benjamin Lee", email: "benjamin.lee@staffledger.demo", title: "Senior Accountant", department: "Finance", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1015", fullName: "Zara Ahmed", email: "zara.ahmed@staffledger.demo", title: "Business Operations Analyst", department: "Operations", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1016", fullName: "Henry Davis", email: "henry.davis@staffledger.demo", title: "Content Strategist", department: "Marketing", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1017", fullName: "Chloe Anderson", email: "chloe.anderson@staffledger.demo", title: "UX Researcher", department: "Product", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1018", fullName: "Mateo Garcia", email: "mateo.garcia@staffledger.demo", title: "Regional Sales Manager", department: "Sales", location: "Edmonton", status: "Active" },
  { employeeNumber: "EMP-1019", fullName: "Grace Kim", email: "grace.kim@staffledger.demo", title: "Front-End Engineer", department: "Engineering", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1020", fullName: "Jack Taylor", email: "jack.taylor@staffledger.demo", title: "Implementation Specialist", department: "Customer Success", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1021", fullName: "Nadia Patel", email: "nadia.patel@staffledger.demo", title: "HR Coordinator", department: "Human Resources", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1022", fullName: "Samuel Johnson", email: "samuel.johnson@staffledger.demo", title: "Payroll Analyst", department: "Finance", location: "Edmonton", status: "Active" },
  { employeeNumber: "EMP-1023", fullName: "Ella Campbell", email: "ella.campbell@staffledger.demo", title: "Office Manager", department: "Operations", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1024", fullName: "Leo Murphy", email: "leo.murphy@staffledger.demo", title: "Demand Generation Manager", department: "Marketing", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1025", fullName: "Isabella Moore", email: "isabella.moore@staffledger.demo", title: "Product Analyst", department: "Product", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1026", fullName: "Owen Walker", email: "owen.walker@staffledger.demo", title: "Account Executive", department: "Sales", location: "Calgary", status: "Inactive" },
  { employeeNumber: "EMP-1027", fullName: "Layla Ali", email: "layla.ali@staffledger.demo", title: "Back-End Engineer", department: "Engineering", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1028", fullName: "Nathan King", email: "nathan.king@staffledger.demo", title: "Customer Success Manager", department: "Customer Success", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1029", fullName: "Mia Robinson", email: "mia.robinson@staffledger.demo", title: "People Operations Partner", department: "Human Resources", location: "Edmonton", status: "Inactive" },
  { employeeNumber: "EMP-1030", fullName: "Adam Clarke", email: "adam.clarke@staffledger.demo", title: "Financial Analyst", department: "Finance", location: "Remote", status: "Active" },
  { employeeNumber: "EMP-1031", fullName: "Ruby Evans", email: "ruby.evans@staffledger.demo", title: "Operations Coordinator", department: "Operations", location: "Calgary", status: "Active" },
  { employeeNumber: "EMP-1032", fullName: "Theo Baker", email: "theo.baker@staffledger.demo", title: "Marketing Specialist", department: "Marketing", location: "Edmonton", status: "Inactive" },
];

function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const employeeDirectory: DirectoryEmployee[] = employeeSeeds.map((employee) => ({
  ...employee,
  id: employee.employeeNumber.toLowerCase(),
  initials: getInitials(employee.fullName),
}));
