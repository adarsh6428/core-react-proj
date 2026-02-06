// Form utility functions for common form operations

export interface FormField {
    name: string
    value: string | boolean
    error?: string
}

export interface FormDataState {
    [key: string]: string | boolean
}

// Generic input change handler
export function handleInputChange(
    setFormData: React.Dispatch<React.SetStateAction<FormDataState>>,
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
}

// Generic checkbox change handler
export function handleCheckboxChange(
    setFormData: React.Dispatch<React.SetStateAction<FormDataState>>,
    name: string,
    checked: boolean
) {
    setFormData((prev) => ({ ...prev, [name]: checked }))
}

// Reset form to initial values
export function resetForm(
    setFormData: React.Dispatch<React.SetStateAction<FormDataState>>,
    initialData: FormDataState
) {
    setFormData(initialData)
}

// Validate required fields
export function validateRequiredFields(
    formData: FormDataState,
    requiredFields: string[]
): { isValid: boolean; errors: { [key: string]: string } } {
    const errors: { [key: string]: string } = {}
    
    requiredFields.forEach((field) => {
        if (!formData[field] || formData[field] === '') {
            errors[field] = `${field} is required`
        }
    })
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    }
}

// Email validation
export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// Phone validation (basic)
export function validatePhone(phone: string): boolean {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/
    return phoneRegex.test(phone) && phone.length >= 10
}
