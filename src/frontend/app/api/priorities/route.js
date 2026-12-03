import PriorityService from "../../../priority/PriorityService";

export async function GET() {
  try {
    const priorityList = await new PriorityService().getLatest();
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

    const priorityList = await new PriorityService().generate(answer);
    return Response.json({ priorityList: priorityList.toJSON() });
  } catch (error) {
    console.error("Unable to generate priority list:", error);
    return Response.json({ error: "Unable to generate the priority list." }, { status: 500 });
  }
}
