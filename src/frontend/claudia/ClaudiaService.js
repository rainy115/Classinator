//Ricky - claudia business 
//Shiv - added prompts and skills

import { createAssignmentApi } from "../assignment/createAssignmentApi";
import createEventApi from "../event/createEventApi";
import GeminiClient from "./GeminiClient";
import { buildPrompt, SKILLS } from "@/claudiaPrompts";

function formatAssignment(assignment) {
  return `- ${assignment.course?.name}: ${assignment.title}, due ${assignment.dueDate}, priority ${assignment.priority}, difficulty ${assignment.difficulty}/10, notes: ${assignment.notes}`;
}

function formatEvent(event) {
  return `- ${event.title}, ${event.start} to ${event.end}`;
}

function numberStudyPlanItems(answer) {
  let rank = 0;
  return String(answer).split(/\r?\n/).map((line) => {
    const item = line.match(/^(\s*)\d+[.)](\s+)(.+)$/);
    if (!item) return line;

    rank += 1;
    return `${item[1]}${rank}.${item[2]}${item[3]}`;
  }).join("\n");
}

export default class ClaudiaService {
  constructor(aiClient = new GeminiClient()) {
    this.aiClient = aiClient;
  }

  async ask(question) {
    const assignments = await createAssignmentApi().list();
    const events = await createEventApi().getEvents();

    const openAssignments = assignments.filter((assignment) => !assignment.completed);

    const skillName = Object.keys(SKILLS).find(
      (key) => SKILLS[key].question.toLowerCase() === question.trim().toLowerCase()
    );

    let prompt;

    if (skillName) {
      prompt = buildPrompt(skillName, openAssignments, events);
    } else {
      prompt = `You are Claudia, a study assistant for George Mason University students. Answer in a few short sentences, plain text, be intuitive for students and helpful.
do not introduce yourself.
  Today is ${new Date().toDateString()}.

Assignments:
${openAssignments.map(formatAssignment).join("\n")}

Events:
${events.map(formatEvent).join("\n")}

Question: ${question}`;
    }


    const answer = await this.aiClient.ask(prompt);
    return skillName === "studyPlan" ? numberStudyPlanItems(answer) : answer;
  }
}
