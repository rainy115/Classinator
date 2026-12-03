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

    const events = [
    {
        id: "789",
        title: "Work Shift",
        start: "2026-12-04T14:00:00",
        end: "2026-12-04T20:00:00",
        description: "CVS shift"
    },
    {
        id: "101",
        title: "CS321 Study Session",
        start: "2026-12-03T10:00:00",
        end: "2026-12-03T12:00:00",
        description: "Prepare for final"
    }
    ];

    // Build the request
    const payload = buildAiRequest(question, assignments, events);

    // Display the JSON
    console.log(JSON.stringify(payload, null, 2));
    
    try {
        buildAiRequest("", assignments, events);
    } catch (error) {
        console.log("Test 1:", error.message);
    }

    try {
        buildAiRequest(question, "not an array", events);
    } catch (error) {
        console.log("Test 2:", error.message);
    }

    try {
        buildAiRequest(question, [{ title: "Homework" }], events);
    } catch (error) {
        console.log("Test 3:", error.message);
    }