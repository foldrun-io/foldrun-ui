import { useState } from "react";
import { TimezonePicker } from "../src/react/timezone-picker";
import labels from "./messages/en/timezone.json";

export function TimezoneDemo() {
  const [zone, setZone] = useState("");
  return <form><TimezonePicker required name="timezone" aria-label={labels.field} value={zone} onChange={setZone} suggested={Intl.DateTimeFormat().resolvedOptions().timeZone} labels={labels} /></form>;
}
