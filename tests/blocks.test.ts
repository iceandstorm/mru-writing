import type { Editor } from "obsidian";
import { expect, test } from "vitest";
import { changeBlockType, insertNextBlock, jumpToNextBlock, jumpToPreviousBlock, setBlockColors } from "../src/blocks";
import { FakeEditor } from "./fakeObsidian";

const run = (f: FakeEditor, action: (e: Editor) => void) => { action(f as unknown as Editor); return f; };

const span = (cls: string, text = cls) => `<span class="${cls}">${text}</span>`;

test("writing blocks work the same with colours on and off", () => {
	for (const off of ["", "_"]) {
		const editor = new FakeEditor(span(off + "Reflex", "ducks") + " and " + span(off + "Speech", "hey"));
		expect(run(editor, jumpToNextBlock).selected()).toBe("ducks");
		expect(run(editor, jumpToNextBlock).selected()).toBe("hey");
		expect(run(editor, (e) => changeBlockType(e, 1)).text).toContain(span(off + "PhysicalAction", "hey"));
		expect(run(editor, jumpToPreviousBlock).selected()).toBe("ducks");
		expect(run(editor, insertNextBlock).text).toContain(span(off + "Reflex", "ducks") + span(off + "Emotion", "Emotion"));
		expect(editor.selected()).toBe("Emotion");
	}
});

test("switching colours never leaves a note half and half", () => {
	const editor = new FakeEditor(span("Reflex", "a") + span("_Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "toggle")).text).toBe(span("_Reflex", "a") + span("_Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "toggle")).text).toBe(span("Reflex", "a") + span("Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "off")).text).toBe(span("_Reflex", "a") + span("_Speech", "b"));
});
