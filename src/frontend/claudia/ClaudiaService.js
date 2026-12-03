//Ricky - claudia business logic

import { createAssignmentApi } from "../assignment/createAssignmentApi";
import createEventApi from "../event/createEventApi";
import GeminiClient from "./GeminiClient";

function formatAssignment(assignment) {
  return `- ${assignment.course?.name}: ${assignment.title}, due ${assignment.dueDate}, priority ${assignment.priority}, difficulty ${assignment.difficulty}/10, notes: ${assignment.notes}`;
}

function formatEvent(event) {
  return `- ${event.title}, ${event.start} to ${event.end}`;
}

export default class ClaudiaService {
  constructor(aiClient = new GeminiClient()) {
    this.aiClient = aiClient;
  }

  async ask(question) {
    const assignments = await createAssignmentApi().list();
    const events = await createEventApi().getEvents();

    const openAssignments = assignments.filter((assignment) => !assignment.completed);

    const prompt = `You are Claudia, a study assistant for George Mason University students. Answer in a few short sentences, plain text, be intuitive for students and helpful.
do not introduce yourself.
Today is ${new Date().toDateString()}.

Assignments:
${openAssignments.map(formatAssignment).join("\n")}

Events:
${events.map(formatEvent).join("\n")}

Question: ${question}`;

    return this.aiClient.ask(prompt);
  }
}
