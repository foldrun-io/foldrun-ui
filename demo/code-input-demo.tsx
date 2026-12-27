import { useState } from "react";
import { CodeInput } from "../src/react/code-input";
import labels from "./messages/en/code-input.json";

export function CodeInputDemo() {
  const [code, setCode] = useState("");
  const [done, setDone] = useState<string[]>([]);
  return (
    <>
      <CodeInput value={code} onChange={setCode} onComplete={(c) => setDone([...done, c])} label={labels.field} />
      <output>{done.join(",")}</output>
    </>
  );
}
