// @ts-check

import { Call as $Call } from '@wailsio/runtime';

import { IsInstanceOf } from '../../function/IsInstanceOf.mjs';
import { TryAsync } from '../../function/TryAsync.mjs';
import { Console } from '../../class/Console.mjs';
import { ForOfSync } from '../../function/ForOfSync.mjs';

/**
 * Converts a form entry value according to a JS target type string,
 * falling back to a default value of the requested type.
 * @param {FormDataEntryValue} rawValue
 * @param {string | undefined} dataType
 * @param {Element | RadioNodeList | null} field
 * @returns {unknown}
 */
function convertFormValue(rawValue, dataType, field) {
	const normalizedType = (dataType ?? 'string').trim().toLowerCase();

	switch (normalizedType) {
		case 'number': {
			if (typeof rawValue !== 'string') {
				return typeof rawValue === 'number' && Number.isFinite(rawValue) ? rawValue : 0;
			}
			const trimmed = rawValue.trim();
			if (trimmed === '') {
				return 0;
			}
			const num = Number(trimmed);
			return Number.isFinite(num) ? num : 0;
		}

		case 'boolean': {
			if (field instanceof HTMLInputElement && field.type === 'checkbox') {
				return field.checked;
			}
			if (typeof rawValue === 'boolean') {
				return rawValue;
			}
			const normalized = String(rawValue).trim().toLowerCase();
			if (
				normalized === 'true' ||
				normalized === '1' ||
				normalized === 'on' ||
				normalized === 'yes'
			) {
				return true;
			}
			return false;
		}

		case 'array': {
			if (Array.isArray(rawValue)) {
				return rawValue;
			}
			if (typeof rawValue !== 'string') {
				return [];
			}
			const trimmed = rawValue.trim();
			if (trimmed === '') {
				return [];
			}
			try {
				const parsed = JSON.parse(trimmed);
				return Array.isArray(parsed) ? parsed : [];
			} catch {
				return [];
			}
		}

		case 'object':
		case 'json': {
			if (typeof rawValue === 'object' && rawValue !== null) {
				return rawValue;
			}
			if (typeof rawValue !== 'string') {
				return {};
			}
			const trimmed = rawValue.trim();
			if (trimmed === '') {
				return {};
			}
			try {
				const parsed = JSON.parse(trimmed);
				return typeof parsed === 'object' && parsed !== null ? parsed : {};
			} catch {
				return {};
			}
		}

		case 'null': {
			return null;
		}

		case 'string':
		default: {
			if (rawValue === null || rawValue === undefined) {
				return '';
			}
			return typeof rawValue === 'string' ? rawValue : String(rawValue);
		}
	}
}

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
export async function Wails3OnSubmit(e) {
	if (!IsInstanceOf(this, HTMLFormElement)) {
		Console.error('FormWails: no HTMLFormElement is binded to `this`;');
		return;
	}
	e.preventDefault();
	const wails3Ref = this.dataset.wails3;
	if (!wails3Ref) {
		Console.error({
			element: this,
			message: 'FormWails: Missing "data-wails3" attribute on form element;',
		});
		return;
	}

	const formData = new FormData(this);
	/**
	 * @type {Record<string, unknown>}
	 */
	const payload = {};

	ForOfSync(formData.entries(), ([key, value]) => {
		const field = this.elements.namedItem(key);
		const fieldDataType =
			field instanceof Element ? (field.getAttribute('data-type') ?? undefined) : undefined;

		payload[key] = convertFormValue(value, fieldDataType ?? 'string', field);
	});

	const [, errorCalling] = await TryAsync(async () => {
		await $Call.ByName(wails3Ref, payload);
	});
	if (!errorCalling) {
		return;
	}
	Console.error({
		message: errorCalling,
		ipcName: wails3Ref,
	});
}
