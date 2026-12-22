import { Editor, Plugin } from "obsidian";
import { changeBlockType, insertNextBlock, jumpToNextBlock, jumpToPreviousBlock, setBlockColors } from "./blocks";

export default class MruWritingPlugin extends Plugin {
	onload() {
		const command = (id: string, name: string, icon: string, run: (editor: Editor) => void) =>
			this.addCommand({ id, name, icon, editorCallback: (editor) => run(editor) });

		command("next-block", "Go to the next block, or insert one", "arrow-right", jumpToNextBlock);
		command("previous-block", "Go to the previous block", "arrow-left", jumpToPreviousBlock);
		command("insert-block", "Insert the next block", "plus", insertNextBlock);
		command("next-type", "Change the block to the next type", "chevron-right", (e) => changeBlockType(e, 1));
		command("previous-type", "Change the block to the previous type", "chevron-left", (e) => changeBlockType(e, -1));
		command("toggle-colors", "Switch block colors on or off", "palette", (e) => setBlockColors(e, "toggle"));
		command("colors-off", "Switch all block colors off", "eraser", (e) => setBlockColors(e, "off"));
	}
}
