import { Editor, Notice, Platform, Plugin } from "obsidian";
import { changeBlockType, Character, CHARACTERS, insertNextBlock, jumpToNextBlock, jumpToPreviousBlock, setBlockColors } from "./blocks";

export default class MruWritingPlugin extends Plugin {
	private character: Character = "human";
	private statusBar: HTMLElement | null = null;

	async onload() {
		if ((await this.loadData())?.character === "robot") this.character = "robot";
		if (!Platform.isMobile) this.statusBar = this.addStatusBarItem();
		this.showCharacter();

		const command = (id: string, name: string, icon: string, run: (editor: Editor) => void) =>
			this.addCommand({ id, name, icon, editorCallback: (editor) => run(editor) });

		this.addCommand({
			id: "toggle-character",
			name: "Switch between human and robot character",
			icon: "bot",
			callback: () => this.toggleCharacter(),
		});
		command("next-block", "Go to the next block, or insert one", "arrow-right", (e) => jumpToNextBlock(e, this.character));
		command("previous-block", "Go to the previous block", "arrow-left", jumpToPreviousBlock);
		command("insert-block", "Insert the next block", "plus", (e) => insertNextBlock(e, this.character));
		command("next-type", "Change the block to the next type", "chevron-right", (e) => changeBlockType(e, 1, this.character));
		command("previous-type", "Change the block to the previous type", "chevron-left", (e) => changeBlockType(e, -1, this.character));
		command("toggle-colors", "Switch block colors on or off", "palette", (e) => setBlockColors(e, "toggle"));
		command("colors-off", "Switch all block colors off", "eraser", (e) => setBlockColors(e, "off"));
	}

	private async toggleCharacter() {
		this.character = this.character === "human" ? "robot" : "human";
		this.showCharacter();
		new Notice(`${this.character === "human" ? "Human" : "Robot"} character: ${CHARACTERS[this.character].join(", ")}`);
		await this.saveData({ character: this.character });
	}

	private showCharacter() {
		this.statusBar?.setText(this.character === "human" ? "Human" : "Robot");
	}
}
