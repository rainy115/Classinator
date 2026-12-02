export function buildAiRequest(question, assignments) {
  // Validate the question
  if (typeof question !== "string" || !question.trim()) {
    throw new Error("A question is required");
  }

    // validates the assignment list
  if (!Array.isArray(assignments)) {
    throw new Error("Assignments must be an array");
  }

   // formats each assignment for the AI using map
  const formattedAssignments = assignments.map((assignment) => {
    if (!assignment || !assignment.title || (!assignment.dueDate && !assignment.dueAt)) {
      throw new Error("Invalid assignment data");
    }

    return {
      id: String(assignment.id ?? assignment._id ?? ""),
      title: assignment.title,
      course: assignment.courseName ?? assignment.course ?? "",
      dueDate: assignment.dueAt ?? assignment.dueDate,
      priority: assignment.priority ?? "Medium",
      difficulty: assignment.difficulty ?? 5,
      completed: assignment.completed ?? false,
      description: assignment.description ?? ""
    };
  }); 

  // returns the final complete request
  return {
    question: question.trim(),
    assignments: formattedAssignments
  };
}