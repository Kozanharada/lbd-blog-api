import { ZodError, z } from 'zod'
import { ErrorMapCtx, IssueData } from 'zod/v3'

export const cleanZodErrorMessage = (error: any) => {
	if (error instanceof ZodError) {
		const messages = error.issues.map((err) => {
			if (err.path.length === 0) {
				return err.message
			}
			const path = err.path.join('.')
			if (err.message.includes(path)) {
				return err.message
			}
			return err.message
		})
		return messages.join(', ')
	}
	return error.message
}

export const zodErrorMap = (issue?: any, ctx?: any): { message: string } => {
	const label = issue?.path?.join('.') || 'Field'

	switch (issue?.code) {
		case 'invalid_type':
			if (issue.received === 'undefined' || issue?.received === 'null') {
				return { message: `${label} must not be empty.` }
			}
			if (issue.expected === 'string') {
				return { message: `${label} must be a string.` }
			}
			if (issue.expected === 'number') {
				return { message: `${label} must be a number.` }
			}
			if (issue.expected === 'boolean') {
				return { message: `${label} must be a boolean.` }
			}
			if (issue.expected === 'date') {
				return { message: `Format date on ${label} is invalid.` }
			}
			if (issue.expected === 'array') {
				return { message: `${label} must be an array.` }
			}
			if (issue.expected === 'object') {
				return { message: `${label} must be an object.` }
			}
			return { message: `${label} must have a valid type.` }

		case 'too_small':
			if (issue.type === 'string') {
				if (issue.minimum === 1) {
					return { message: `${label} must not be empty.` }
				}
				return {
					message: `${label} must have a minimum length of ${issue.minimum}.`,
				}
			}
			if (issue.type === 'number') {
				if (issue.exact) {
					return { message: `${label} must be equal to ${issue.minimum}.` }
				}
				if (issue.inclusive) {
					return {
						message: `${label} must have a minimum of ${issue.minimum}.`,
					}
				}
				return {
					message: `${label} must be greater than ${issue.minimum}.`,
				}
			}
			if (issue.type === 'array') {
				return {
					message: `${label} must have a minimum of ${issue.minimum} items.`,
				}
			}
			if (issue.type === 'date') {
				return {
					message: `${label} must be after ${new Date(
						issue.minimum as number,
					).toLocaleDateString('id-ID')}.`,
				}
			}
			return { message: `${label} is too small.` }

		case 'too_big':
			if (issue.type === 'string') {
				return {
					message: `${label} must have a maximum of ${issue.maximum} characters.`,
				}
			}
			if (issue.type === 'number') {
				if (issue.exact) {
					return { message: `${label} must be equal to ${issue.maximum}.` }
				}
				if (issue.inclusive) {
					return {
						message: `${label} must have a maximum of ${issue.maximum}.`,
					}
				}
				return {
					message: `${label} must be less than ${issue.maximum}.`,
				}
			}
			if (issue.type === 'array') {
				return {
					message: `${label} must have a maximum of ${issue.maximum} items.`,
				}
			}
			if (issue.type === 'date') {
				return {
					message: `${label} must be before ${new Date(
						issue.maximum as number,
					).toLocaleDateString('id-ID')}.`,
				}
			}
			return { message: `${label} is too large.` }

		case 'invalid_string':
			if (issue.validation === 'email') {
				return { message: `Format email on ${label} is invalid.` }
			}
			if (issue.validation === 'url') {
				return { message: `Format URL on ${label} is invalid.` }
			}
			if (issue.validation === 'uuid') {
				return { message: `${label} must be a UUID.` }
			}
			if (issue.validation === 'cuid') {
				return { message: `${label} must be a CUID.` }
			}
			if (issue.validation === 'cuid2') {
				return { message: `${label} must be a CUID2.` }
			}
			if (issue.validation === 'ulid') {
				return { message: `${label} must be a ULID.` }
			}
			if (issue.validation === 'regex') {
				return { message: `${label} is invalid.` }
			}
			if (issue.validation === 'datetime') {
				return { message: `Format date on ${label} is invalid.` }
			}
			if (issue.validation === 'ip') {
				return { message: `Format IP on ${label} is invalid.` }
			}
			if (
				typeof issue.validation === 'object' &&
				('startsWith' in issue.validation ||
					'endsWith' in issue.validation ||
					'includes' in issue.validation)
			) {
				return { message: `${label} is invalid.` }
			}
			return { message: `${label} is invalid.` }

		case 'invalid_enum_value':
			return {
				message: `${label} must be one of: ${issue.options.join(', ')}.`,
			}

		case 'invalid_literal':
			return {
				message: `${label} must be ${JSON.stringify(issue.expected)}.`,
			}

		case 'unrecognized_keys':
			return {
				message: `Field is not recognized: ${issue.keys.join(', ')}.`,
			}

		case 'invalid_union':
			return { message: `${label} is invalid.` }

		case 'invalid_union_discriminator':
			return {
				message: `${label} must be one of: ${issue.options.join(', ')}.`,
			}

		case 'invalid_date':
			return { message: `Format date on ${label} is invalid.` }

		case 'invalid_return_type':
			return { message: `Return type is invalid.` }

		case 'invalid_arguments':
			return { message: `Arguments is invalid.` }

		case 'custom':
			return { message: issue.message || `${label} is invalid.` }

		case 'invalid_intersection_types':
			return { message: `${label} must be a valid intersection type.` }

		case 'not_multiple_of':
			return {
				message: `${label} must be a multiple of ${issue.multipleOf}.`,
			}

		case 'not_finite':
			return { message: `${label} must be a finite number.` }

		default:
			return { message: ctx?.defaultError || `${label} is invalid.` }
	}
}

export const createZodMessage = (fieldName: string) => ({
	required_error: `${fieldName} is required.`,
	invalid_type_error: `${fieldName} is invalid.`,
})
