//////////////////////////////////////////////
// below thanks to https://github.com/rokucommunity/vscode-brightscript-language
let Module = require('module');
import { vscodeMock } from './mockVscode.spec';
//override the "require" call to mock certain items
const { require: oldRequire } = Module.prototype;
Module.prototype.require = function hijacked(file) {
    if (file === 'vscode') {
        return vscodeMock;
    } else {
        return oldRequire.apply(this, arguments);
    }
};
//////////////////////////////////////////////

import * as assert from "assert";
import * as vm from "vm";
import PythonPanelPreview from '../src/pythonPanelPreview';

suite("python panel preview", () => {
    test("sorts variable keys alphabetically in the renderer", () => {
        const preview = new PythonPanelPreview({ asAbsolutePath: () => "" } as any, 0);
        preview.updateVars({ n: 1, f: 2, a: 3 });

        const script = (preview as any).jsonRendererCode as string;
        const calls: any[] = [];
        const renderer: any = () => { calls.push(["render"]); };
        renderer.set_icons = () => { calls.push(["icons"]); return renderer; };
        renderer.set_show_to_level = (level: any) => { calls.push(["level", level]); return renderer; };
        renderer.set_max_string_length = (length: any) => { calls.push(["max", length]); return renderer; };
        renderer.set_sort_objects = (sort: any) => { calls.push(["sort", sort]); return renderer; };

        const sandbox: any = {
            window: {},
            renderjson: renderer,
            document: { getElementById: () => ({ appendChild: () => { } }) },
        };
        vm.runInNewContext(script.replace(/^<script>/, "").replace(/<\/script>$/, ""), sandbox);
        sandbox.window.onload();

        assert.ok(
            calls.some(call => call[0] === "sort" && call[1] === true),
            `expected renderjson.set_sort_objects(true), calls: ${JSON.stringify(calls)}`
        );
    });
});