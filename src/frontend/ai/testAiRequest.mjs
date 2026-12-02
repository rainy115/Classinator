import { buildAiRequest } from "./buildAiRequest.js";

// Sample question
const question = "What should I prioritize?";

// Sample assignments
const assignments = [
  {
    id: "123",
    title: "CS321 Final Project",
    courseName: "CS321",
    dueDate: "2026-12-05",
    priority: "High",
    difficulty: 8,
    completed: false
  },
  {
    id: "456",
    title: "Math Homework",
    courseName: "MATH213",
    dueDate: "2026-12-08",
    priority: "Medium",
    difficulty: 4,
    completed: false
  }
];

// Build the request
const payload = buildAiRequest(question, assignments);

// Display the JSON
console.log(JSON.stringify(payload, null, 2));
try {
  buildAiRequest("", assignments);
} catch (error) {
  console.log("Test 1:", error.message);
}

try {
  buildAiRequest(question, "not an array");
} catch (error) {
  console.log("Test 2:", error.message);
}

try {
  buildAiRequest(question, [{ title: "Homework" }]);
} catch (error) {
  console.log("Test 3:", error.message);
}