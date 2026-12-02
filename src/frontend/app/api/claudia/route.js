//Ricky - claudia api route

import ClaudiaService from "../../../claudia/ClaudiaService";

export async function POST(request) {
  try{
    const { question } = await request.json();
    const answer = await new ClaudiaService().ask(question);

    return Response.json({ answer });
  } catch (error) {
    console.error("Unable to ask Claudia:", error);
    return Response.json({ error: "Claudia encountered an error, please try again." }, { status: 500 });
  }
}
