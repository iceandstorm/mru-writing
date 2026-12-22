import { Editor, Notice } from "obsidian";

/** The block types, in the order in which they follow each other. */
export const BLOCK_TYPES = [
	"Perception", "CyberPerception", "Reflex", "Emotion", "DirectThought", "SelfReflection",
	"CyberneticInteraction", "Speech", "PhysicalAction", "Input", "Chances", "Action", "Evaluation",
];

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
	const regex = new RegExp(`<span class="(_?)(${BLOCK_TYPES.join("|")})">([\\s\\S]*?)</span>`, "g");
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
const neighbour = (type: string, step: number) =>
	BLOCK_TYPES[(BLOCK_TYPES.indexOf(type) + step + BLOCK_TYPES.length) % BLOCK_TYPES.length];

/** Replaces a range with a block, and selects the text in it. */
function putBlock(editor: Editor, from: number, to: number, cls: string, text: string) {
	const open = `<span class="${cls}">`;
	editor.replaceRange(`${open}${text}</span>`, editor.offsetToPos(from), editor.offsetToPos(to));
	select(editor, from + open.length, from + open.length + text.length);
}

export function insertNextBlock(editor: Editor) {
	const blocks = findBlocks(editor.getValue());
	const offset = cursorOffset(editor);
	const block = blockAt(blocks, offset);
	const off = block ? block.off : blocks[0]?.off ?? "";
	const type = block ? neighbour(block.type, 1) : BLOCK_TYPES[0];
	const at = block ? block.end : offset;
	putBlock(editor, at, at, off + type, type);
}

export function jumpToNextBlock(editor: Editor) {
	const offset = cursorOffset(editor);
	const next = findBlocks(editor.getValue()).find((b) => b.start >= offset);
	if (next) select(editor, next.textStart, next.textEnd);
	else insertNextBlock(editor);
}

export function jumpToPreviousBlock(editor: Editor) {
	const offset = cursorOffset(editor);
	const before = findBlocks(editor.getValue()).filter((b) => b.end < offset);
	const previous = before[before.length - 1];
	if (previous) select(editor, previous.textStart, previous.textEnd);
}

export function changeBlockType(editor: Editor, step: 1 | -1) {
	const block = blockAt(findBlocks(editor.getValue()), cursorOffset(editor));
	if (!block) {
		new Notice("Cursor is not inside any block.");
		return;
	}
	putBlock(editor, block.start, block.end, block.off + neighbour(block.type, step), block.text);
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
