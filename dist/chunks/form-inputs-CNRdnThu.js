// src/form-inputs.ts
function formInputs(h, parts) {
	const values = parts.state.multiple ? parts.api.internal.serialized() : [];
	return [parts.formInput(h.textarea), ...values.map((key) => parts.valueInput(h.input.key(key), {
		id: key,
		value: key
	}))];
}
export { formInputs as t };
