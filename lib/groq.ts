import Groq from "groq-sdk";
 

const groq = new Groq();


function preparePatchString(data: { patch?: string }[]) {
  let patchString = ""
  for (let i = 0; i < data.length; i++) {
    patchString += data[i].patch ?? ""
  }
  return patchString
}

 function makePRUrl(prUrl:string){ 
  const changedURL = prUrl.split("/");
  
  const urlChanged = "https://api.github.com/repos/" + changedURL[3] + "/" + changedURL[4] + "/pulls/" + changedURL[6] + "/files";

  return urlChanged;
}



export async function reviewPR(prUrl:string) {
  const apiURL = makePRUrl(prUrl);
  const patch = await fetch(apiURL);
  let data = await patch.json();
  data = preparePatchString(data);
  data = data.slice(0,3000);

  return makeRequest("Here is the diff patch from a GitHub pull request. Summarize it:\n",data);

}


export const makeRequest = async (message: string,patch:string) =>{

   return groq.chat.completions.create({
    messages: [
      // Set an optional system message. This sets the behavior of the
      // assistant and can be used to provide specific instructions for
      // how it should behave throughout the conversation.
      {
        role: "system",
        content: "You are an expert code reviewer. You will be given a diff patch from a GitHub pull request.\
Your job is to provide a clear, concise summary that tells a developer exactly what this PR does without them having to read the code themselves.\
Structure your response as:\
1. **What this PR does** — 2-3 sentences describing the change at a high level\
2. **Key changes** — bullet points of the most important modifications\
3. **Potential concerns** — any bugs, edge cases, or things a reviewer should look closely at. If there are none, say so.\
Be direct and specific. Reference actual file names or functions where relevant. Do not pad the response with filler.",
      },
      // Set a user message for the assistant to respond to.
      {
        role: "user",
        content: message + "\n\n" + patch,
      },
    ],
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,
    top_p: 1,
    stop: ", 6",
    stream : true,
  });
}