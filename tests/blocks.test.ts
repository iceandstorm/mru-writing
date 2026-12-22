import type { Editor } from "obsidian";
import { expect, test } from "vitest";
import { changeBlockType, Character, CHARACTERS, insertNextBlock, jumpToNextBlock, jumpToPreviousBlock, setBlockColors } from "../src/blocks";
import { FakeEditor } from "./fakeObsidian";

const run = (f: FakeEditor, action: (e: Editor) => void) => { action(f as unknown as Editor); return f; };

const span = (cls: string, text = cls) => `<span class="${cls}">${text}</span>`;

test("writing blocks work the same with colours on and off", () => {
	for (const off of ["", "_"]) {
		const editor = new FakeEditor(span(off + "Reflex", "ducks") + " and " + span(off + "Speech", "hey"));
		expect(run(editor, (e) => jumpToNextBlock(e, "human")).selected()).toBe("ducks");
		expect(run(editor, (e) => jumpToNextBlock(e, "human")).selected()).toBe("hey");
		expect(run(editor, (e) => changeBlockType(e, 1, "human")).text).toContain(span(off + "PhysicalAction", "hey"));
		expect(run(editor, jumpToPreviousBlock).selected()).toBe("ducks");
		expect(run(editor, (e) => insertNextBlock(e, "human")).text).toContain(span(off + "Reflex", "ducks") + span(off + "Emotion", "Emotion"));
		expect(editor.selected()).toBe("Emotion");
	}
});

test("switching colours never leaves a note half and half", () => {
	const editor = new FakeEditor(span("Reflex", "a") + span("_Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "toggle")).text).toBe(span("_Reflex", "a") + span("_Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "toggle")).text).toBe(span("Reflex", "a") + span("Speech", "b"));
	expect(run(editor, (e) => setBlockColors(e, "off")).text).toBe(span("_Reflex", "a") + span("_Speech", "b"));
});

test("each character only gets its own block types", () => {
	const chain = (character: Character, count: number) => {
		const editor = new FakeEditor("");
		const types = [];
		for (let i = 0; i < count; i++) types.push(run(editor, (e) => insertNextBlock(e, character)).selected());
		return types;
	};
	expect(chain("human", 10)).toEqual([...CHARACTERS.human, "Perception"]);
	expect(chain("robot", 5)).toEqual(["Input", "Chances", "Action", "Evaluation", "Input"]);
});

test("after switching, a block goes over to the types of the other character", () => {
	const inBlock = (type: string) => new FakeEditor(span(type, "x"), { line: 0, ch: `<span class="${type}">`.length });
	expect(run(inBlock("Emotion"), (e) => changeBlockType(e, 1, "robot")).text).toBe(span("Input", "x"));
	expect(run(inBlock("Emotion"), (e) => changeBlockType(e, -1, "robot")).text).toBe(span("Evaluation", "x"));
	expect(run(inBlock("Action"), (e) => changeBlockType(e, 1, "human")).text).toBe(span("Perception", "x"));
	expect(run(inBlock("Speech"), (e) => insertNextBlock(e, "robot")).text).toBe(span("Speech", "x") + span("Input"));
	expect(run(inBlock("Input"), (e) => changeBlockType(e, -1, "robot")).text).toBe(span("Evaluation", "x"));
});
