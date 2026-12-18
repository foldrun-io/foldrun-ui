import { useState } from "react";
import { Button } from "../src/react/button";
import { CompletingInput } from "../src/react/completing-input";
import { MultiSelect } from "../src/react/multi-select";
import { usePrompt } from "../src/react/prompt";
import { Select } from "../src/react/select";

const choices = Array.from({ length: 65 }, (_, i) => ({ value: String(i), label: `Choice ${i}` }));
const Rich = () => <strong>Translated choice</strong>;
const Placeholder = () => <em>Translated placeholder</em>;

export function ChoicesDemo() {
  const [completion, setCompletion] = useState("second");
  const [submitted, setSubmitted] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [ask, dialog] = usePrompt();
  return (
    <main className="mx-auto max-w-xl space-y-4">
      <form aria-label="Searchable choices">
        <Select className="w-full" aria-label="Searchable choice" name="choice" defaultValue="0">
          {choices.map(choice => <option key={choice.value} value={choice.value}>{choice.value === "0" ? <Rich /> : choice.label}</option>)}
        </Select>
        <Button type="reset">Reset choices</Button>
      </form>
      <Select searchable aria-label="Optional choice" placeholder={<Placeholder />}>
        <option value="0"><Rich /></option>
      </Select>
      <form onSubmit={event => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("completion")));
      }}>
        <CompletingInput name="completion" aria-label="Complete a word" source={[{ label: "first" }, { label: "second" }]}
          value={completion} onChange={event => setCompletion(event.target.value)} />
        <Button type="submit">Submit word</Button>
        <output>{submitted}</output>
      </form>
      <MultiSelect label="Add chips" options={["first", "second"]} value={chips} onChange={setChips} max={1} removeLabel={value => `Remove ${value}`} />
      <Button onClick={() => void ask({
        title: "Pick a required choice",
        fields: [{ type: "select", name: "required", label: "Required choice", options: choices.slice(0, 8), required: true }],
        submit: "Save choice",
      })}>Open prompt</Button>
      {dialog}
    </main>
  );
}
