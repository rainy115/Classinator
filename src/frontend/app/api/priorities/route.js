import { createAssignmentApi } from "../../../assignment/createAssignmentApi";
import MongoPriorityListStore from "../../../priority/MongoPriorityListStore";
import PriorityHandler from "../../../priority/PriorityHandler";

export async function GET() {
  try {
    const priorityList = await new MongoPriorityListStore().getLatest();
    return Response.json({ priorityList: priorityList?.toJSON() ?? null });
  } catch (error) {
    console.error("Unable to load priority list:", error);
    return Response.json({ error: "Unable to load the priority list." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { answer } = await request.json();
    if (typeof answer !== "string" || !answer.trim()) {
      return Response.json({ error: "Claudia's study plan is empty." }, { status: 400 });
    }

    const assignments = await createAssignmentApi().list();
    const priorityList = new PriorityHandler().createList(assignments, answer);
    await new MongoPriorityListStore().save(priorityList);
    return Response.json({ priorityList: priorityList.toJSON() });
  } catch (error) {
    console.error("Unable to generate priority list:", error);
    return Response.json({ error: "Unable to generate the priority list." }, { status: 500 });
  }
}
