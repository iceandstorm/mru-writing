# MRU Writing

Write scenes in Obsidian as a chain of blocks: Perception, CyberPerception, Reflex, Emotion, DirectThought, SelfReflection, CyberneticInteraction, Speech, PhysicalAction, Input, Chances, Action, Evaluation.

Commands insert the next block, jump between blocks, change the type of a block, and switch the colors on or off.

Each block is a `<span>` with its type as the class. The plugin colors each type and adds the quotation marks around speech and direct thoughts, so don't type those. With the colors off, thoughts keep their color and speech is in italics.

To change the looks, use a CSS snippet in your vault, for example `span.Speech { color: orange; }`.

## Development

You need [Node.js](https://nodejs.org) 22 or newer.

- `npm install` once.
- `npm test` runs the tests, `npm run build` makes `main.js`.
- `npm run dev` rebuilds on every change. Put the path of a **test vault** into a file named `.vault-path`, and it also copies the plugin there. With the Hot Reload plugin, Obsidian then reloads it by itself.
- To release, raise the version with `npm version patch`, then push the tag. GitHub builds the release, and [BRAT](https://github.com/TfTHacker/obsidian42-brat) can install it on PC and phone.
