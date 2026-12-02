const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");
const bcrypt = require("bcryptjs");

const envPath = path.join(__dirname, "..", ".env");

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, answer => {
    rl.close();
    resolve(answer.trim());
  }));
}

function askHidden(question) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      ask(question + " (input will be visible in this terminal): ").then(resolve).catch(reject);
      return;
    }
    process.stdout.write(question);
    let value = "";
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();
    const onData = (chunk) => {
      const key = chunk.toString("utf8");
      if (key === "\u0003") {
        stdin.setRawMode(!!wasRaw);
        stdin.pause();
        process.stdout.write("\n");
        reject(new Error("Cancelled."));
      } else if (key === "\r" || key === "\n") {
        stdin.setRawMode(!!wasRaw);
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(value);
      } else if (key === "\u0008" || key === "\u007f") {
        value = value.slice(0, -1);
        process.stdout.write("\b \b");
      } else if (key >= " ") {
        value += key;
        process.stdout.write("*");
      }
    };
    stdin.on("data", onData);
  });
}

function updateEnv(content, key, value) {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  return pattern.test(content) ? content.replace(pattern, line) : `${content.trimEnd()}\n${line}\n`;
}

(async () => {
  try {
    let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
    const username = await ask("Choose admin username: ");
    if (!username || username.includes("=") || /[\r\n]/.test(username)) {
      throw new Error("Please enter a valid username.");
    }
    const password = await askHidden("Choose admin password (minimum 8 characters): ");
    if (password.length < 8) throw new Error("Password must contain at least 8 characters.");
    const confirmation = await askHidden("Confirm admin password: ");
    if (password !== confirmation) throw new Error("Passwords do not match.");

    const hash = await bcrypt.hash(password, 12);
    env = updateEnv(env, "ADMIN_USERNAME", username);
    env = updateEnv(env, "ADMIN_PASSWORD_HASH", hash);
    const hasSecret = /^JWT_SECRET=.+$/m.test(env);
    if (!hasSecret) env = updateEnv(env, "JWT_SECRET", crypto.randomBytes(48).toString("hex"));
    fs.writeFileSync(envPath, env, { mode: 0o600 });
    console.log("\nAdmin credentials saved securely in server/.env.");
    console.log("The password is stored as a bcrypt hash, not plain text.");
    console.log("Keep server/.env private and do not commit it to Git.");
  } catch (error) {
    console.error("\nAdmin setup failed:", error.message);
    process.exitCode = 1;
  }
})();
