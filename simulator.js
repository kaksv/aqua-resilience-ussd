const readline = require("node:readline");
const { handleUssd } = require("./ussd");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let text = "";

function show() {
  const reply = handleUssd({ text, phoneNumber: "+256700000000" });
  const [state, ...message] = reply.split(" ");
  console.log(`\n${message.join(" ")}`);
  if (state === "END") {
    console.log("\n--- Session ended. Press Enter to start another session, or Ctrl+C to quit. ---");
    text = "";
    rl.question("> ", () => show());
    return;
  }
  rl.question("\nEnter choice: ", answer => {
    text = text ? `${text}*${answer.trim()}` : answer.trim();
    show();
  });
}

console.log("AquaResilience USSD local simulator");
show();
