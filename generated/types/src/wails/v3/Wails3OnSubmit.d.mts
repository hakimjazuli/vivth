/**
 * @description
 * - function helper to be used as onsubmit event handler for wails ipc call for setter;
 * - `form[data-wails3]` value to target go wails ipc name;
 * > - value: `${package}.{Struct}.{Method}`;
 * - `form input[data-type]` value converts string form values into JS types before IPC send;
 * - `form input[name]` value will be used as named `arg0` struct on setter ipc;
 * - you can generate setter ipc by add comment before function `// FORM`, which then `Wails3Dev` generate callable ipc on `main_services.go`;
 * > - funtion need to return `*EmitterInstance` which to notify your getter declared via `Wails3Listener`;
 * > - function need to be located on `package backend` at `{projectRoot}/backend`;
 * > - use `??serviceMethod` snipet to generate the function skeleton;
 * > > - you might also prepare it with `??servicePrepare`;
 * - `[name]` should be unique for the `form`;
 * @this {HTMLFormElement}
 * @param {SubmitEvent} e
 * @returns {Promise<void>}
 */
export declare function Wails3OnSubmit(this: HTMLFormElement, e: SubmitEvent): Promise<void>;
