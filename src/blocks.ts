import { Editor, Notice } from "obsidian";

/** The block types of each kind of character, in the order in which they follow each other. */
export const CHARACTERS = {
	human: [
		"Perception", "CyberPerception", "Reflex", "Emotion", "DirectThought", "SelfReflection",
		"CyberneticInteraction", "Speech", "PhysicalAction",
	],
	robot: ["Input", "Chances", "Action", "Evaluation"],
};
export type Character = keyof typeof CHARACTERS;

const ALL_TYPES = [...CHARACTERS.human, ...CHARACTERS.robot];

interface Block {
	/** "_" while the colours are switched off, otherwise empty. */
	off: string;
	type: string;
	text: string;
	start: number;
	textStart: number;
	textEnd: number;
	end: number;
}

function findBlocks(note: string): Block[] {
	const regex = new RegExp(`<span class="(_?)(${ALL_TYPES.join("|")})">([\\s\\S]*?)</span>`, "g");
	return Array.from(note.matchAll(regex), (m) => {
		const start = m.index ?? 0;
		const end = start + m[0].length;
		const textEnd = end - "</span>".length;
		return { off: m[1], type: m[2], text: m[3], start, textStart: textEnd - m[3].length, textEnd, end };
	});
}

const cursorOffset = (editor: Editor) => editor.posToOffset(editor.getCursor());
const select = (editor: Editor, from: number, to: number) => editor.setSelection(editor.offsetToPos(from), editor.offsetToPos(to));
const blockAt = (blocks: Block[], offset: number) => blocks.find((b) => b.textStart <= offset && offset <= b.textEnd);

/** The type after or before this one. Coming from the other character, that is its first or last type. */
function neighbour(type: string, step: 1 | -1, character: Character): string {
	const types = CHARACTERS[character];
	const at = types.indexOf(type);
	if (at < 0) return step > 0 ? types[0] : types[types.length - 1];
	return types[(at + step + types.length) % types.length];
}

/** Replaces a range with a block, and selects the text in it. */
function putBlock(editor: Editor, from: number, to: number, cls: string, text: string) {
	const open = `<span class="${cls}">`;
	editor.replaceRange(`${open}${text}</span>`, editor.offsetToPos(from), editor.offsetToPos(to));
	select(editor, from + open.length, from + open.length + text.length);
}

export function insertNextBlock(editor: Editor, character: Character) {
	const blocks = findBlocks(editor.getValue());
	const offset = cursorOffset(editor);
	const block = blockAt(blocks, offset);
	const off = block ? block.off : blocks[0]?.off ?? "";
	const type = block ? neighbour(block.type, 1, character) : CHARACTERS[character][0];
	const at = block ? block.end : offset;
	putBlock(editor, at, at, off + type, type);
}

/** Stops at the blocks of both characters, and inserts one of the chosen character after the last. */
export function jumpToNextBlock(editor: Editor, character: Character) {
	const offset = cursorOffset(editor);
	const next = findBlocks(editor.getValue()).find((b) => b.start >= offset);
	if (next) select(editor, next.textStart, next.textEnd);
	else insertNextBlock(editor, character);
}

export function jumpToPreviousBlock(editor: Editor) {
	const offset = cursorOffset(editor);
	const before = findBlocks(editor.getValue()).filter((b) => b.end < offset);
	const previous = before[before.length - 1];
	if (previous) select(editor, previous.textStart, previous.textEnd);
}

export function changeBlockType(editor: Editor, step: 1 | -1, character: Character) {
	const block = blockAt(findBlocks(editor.getValue()), cursorOffset(editor));
	if (!block) {
		new Notice("Cursor is not inside any block.");
		return;
	}
	putBlock(editor, block.start, block.end, block.off + neighbour(block.type, step, character), block.text);
}

/** Switches the colours of all blocks together, so that a note can't end up half and half. */
export function setBlockColors(editor: Editor, mode: "toggle" | "off") {
	const blocks = findBlocks(editor.getValue());
	const off = mode === "off" || blocks.some((b) => !b.off) ? "_" : "";
	const changes = blocks
		.filter((b) => b.off !== off)
		.map((b) => {
			const at = b.start + '<span class="'.length;
			return { from: editor.offsetToPos(at), to: editor.offsetToPos(at + b.off.length), text: off };
		});
	if (changes.length) editor.transaction({ changes });
}
