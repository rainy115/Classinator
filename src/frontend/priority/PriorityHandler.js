import PriorityList from "./PriorityList";

function cleanText(value = "") {
  return String(value)
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/^\s*[-*#>]+\s*/, "")
    .trim();
}

function normalize(value = "") {
  return cleanText(value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function assignmentTitle(assignment) {
  return assignment.title ?? assignment.name ?? "Untitled assignment";
}

function assignmentCourse(assignment) {
  return assignment.courseName ?? assignment.course?.name ?? assignment.course ?? "";
}

function matchAssignment(title, assignments) {
  const target = normalize(title);
  if (!target) return null;

  const exactTitle = assignments.find((assignment) => normalize(assignmentTitle(assignment)) === target);
  if (exactTitle) return exactTitle;

  const candidates = assignments.filter((assignment) => target.includes(normalize(assignmentTitle(assignment))));
  const courseMatch = candidates.find((assignment) =>
    assignmentCourse(assignment) && target.includes(normalize(assignmentCourse(assignment)))
  );
  return courseMatch
    ?? candidates.sort((first, second) => normalize(assignmentTitle(second)).length - normalize(assignmentTitle(first)).length)[0]
    ?? null;
}

function readAiRecommendations(answer, assignments) {
  const recommendations = [];
  let current = null;
  let listPosition = 0;

  for (const rawLine of String(answer ?? "").split(/\r?\n/)) {
    const line = cleanText(rawLine);
    const numbered = line.match(/^(\d+)[.)]\s*(.+)$/);

    if (numbered) {
      listPosition += 1;
      const titleText = cleanText(numbered[2].replace(/\s*[—–-]\s*(due|deadline):?.*$/i, ""));
      current = {
        assignment: matchAssignment(titleText, assignments),
        aiPosition: listPosition,
        reason: "",
      };
      if (current.assignment) recommendations.push(current);
      continue;
    }

    if (!current) continue;
    const reason = line.match(/^Reason:\s*(.+)$/i);
    if (reason) current.reason = reason[1].trim();
  }

  if (recommendations.length) return recommendations;

  const normalizedAnswer = normalize(answer);
  return assignments
    .map((assignment) => ({
      assignment,
      answerPosition: normalizedAnswer.indexOf(normalize(assignmentTitle(assignment))),
      reason: "",
    }))
    .filter((item) => item.answerPosition >= 0)
    .sort((first, second) => first.answerPosition - second.answerPosition)
    .map((item, index) => ({ ...item, aiPosition: index + 1 }));
}

export default class PriorityHandler {
  createList(assignments, aiAnswer) {
    const openAssignments = assignments.filter((assignment) => !assignment.completed);
    const recommendations = readAiRecommendations(aiAnswer, openAssignments);
    const recommendationById = new Map(
      recommendations.map((item) => [String(item.assignment.id ?? item.assignment._id), item]),
    );

    const ranked = openAssignments.map((assignment) => {
      const recommendation = recommendationById.get(String(assignment.id ?? assignment._id));
      return {
        assignmentId: String(assignment.id ?? assignment._id),
        title: assignmentTitle(assignment),
        course: assignmentCourse(assignment),
        dueDate: assignment.dueDate ?? assignment.dueAt ?? "",
        aiPosition: recommendation?.aiPosition ?? Number.MAX_SAFE_INTEGER,
        reason: recommendation?.reason || "Claudia did not include a reason for this ranking.",
      };
    }).sort((first, second) => first.aiPosition - second.aiPosition)
      .slice(0, 10)
      .map(({ aiPosition, ...item }, index) => ({ ...item, rank: index + 1 }));

    return new PriorityList({
      items: ranked,
      sourceAssignments: openAssignments.map((assignment) => ({
        id: String(assignment.id ?? assignment._id),
        updatedAt: assignment.updatedAt ? new Date(assignment.updatedAt).toISOString() : "",
      })),
    });
  }
}
